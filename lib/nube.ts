// Persistencia en la nube (Supabase) del estado de la app. No sabe nada de pantallas: solo traduce entre el estado de la app
// y las filas de la base, y las sincroniza con un diff (solo se envía lo que cambió).
//  - Cada persona lee y escribe SOLO sus filas: lo garantizan las reglas RLS de la base (supabase/migrations).
//  - Si falla la red, los cambios quedan en el dispositivo y se reintentan solos (con espera creciente y al volver la conexión).
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/lib/supabase/tipos";
import type { Energia, Momento } from "@/lib/funnel";
import type { DiaHistorial, EstadoApp, Paso, Tarea } from "@/lib/app-store";

type Cliente = SupabaseClient<Database>;
type FilaTarea = Database["public"]["Tables"]["tareas"]["Row"];

const ENERGIAS: Energia[] = ["baja", "media", "alta"];
const MOMENTOS: Momento[] = ["despertar", "trabajo", "mediodia"];
const esEnergia = (x: unknown): x is Energia => ENERGIAS.includes(x as Energia);
const esMomento = (x: unknown): x is Momento => MOMENTOS.includes(x as Momento);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/* ---------------- traducción fila ⇄ estado ---------------- */

function leerPasos(j: Json | null): Paso[] | null {
  if (!Array.isArray(j)) return null;
  const pasos = j
    .map((p) => (p && typeof p === "object" && !Array.isArray(p) && typeof p.t === "string" ? { t: p.t, hecho: p.hecho === true } : null))
    .filter((p): p is Paso => p !== null);
  return pasos.length ? pasos : null;
}

export function filaATarea(f: FilaTarea): Tarea {
  return {
    id: f.id,
    titulo: f.titulo,
    esfuerzo: esEnergia(f.esfuerzo) ? f.esfuerzo : "media",
    min: f.min,
    estado: f.estado === "espera" || f.estado === "hecha" ? f.estado : "hoy",
    guardada: f.guardada,
    hechaEn: f.hecha_en ?? undefined,
    pasos: leerPasos(f.pasos),
    origenPasos: f.origen_pasos === "ia" || f.origen_pasos === "plantilla" ? f.origen_pasos : undefined,
    variante: f.variante,
  };
}

function tareaAFila(uid: string, t: Tarea): Database["public"]["Tables"]["tareas"]["Insert"] {
  return {
    id: t.id,
    user_id: uid,
    titulo: t.titulo.slice(0, 200),
    esfuerzo: t.esfuerzo,
    min: Math.min(600, Math.max(1, Math.round(t.min))),
    estado: t.estado,
    guardada: t.guardada,
    hecha_en: t.hechaEn ?? null,
    pasos: t.pasos ? t.pasos.slice(0, 10).map((p) => ({ t: p.t, hecho: p.hecho })) : null,
    origen_pasos: t.origenPasos ?? null,
    variante: Math.min(100, t.variante),
  };
}

type FilaDia = Database["public"]["Tables"]["dias"]["Insert"];
type FilaPerfil = Database["public"]["Tables"]["profiles"]["Insert"];

function diaAFila(uid: string, fecha: string, energia: Energia | null, elegidas: string[], cerrado: boolean, hechas: number, pasos: number): FilaDia {
  return { user_id: uid, fecha, energia, elegidas: elegidas.filter((id) => UUID.test(id)).slice(0, 3), cerrado, hechas: Math.min(100, hechas), pasos: Math.min(300, pasos) };
}

function perfilAFila(uid: string, momento: Momento | null, diasRespiro: number, contado: string | null): FilaPerfil {
  return { user_id: uid, momento, dias_respiro: Math.min(99999, diasRespiro), contado };
}

/* ---------------- carga ---------------- */

export interface CargaNube {
  tareas: Tarea[];
  hist: DiaHistorial[]; // días anteriores a hoy
  diaHoy: { energia: Energia | null; elegidas: string[]; cerrado: boolean; hechas: number; pasos: number } | null;
  perfil: { momento: Momento | null; diasRespiro: number; contado: string | null };
  iaHoy: number;
  hayFilas: boolean; // false = cuenta recién creada (nada guardado todavía)
}

export async function cargarNube(sb: Cliente, uid: string, hoy: string, desde: string): Promise<CargaNube> {
  const [perfil, tareas, dias, uso] = await Promise.all([
    sb.from("profiles").select("momento,dias_respiro,contado").eq("user_id", uid).maybeSingle(),
    sb.from("tareas").select("*").order("creado_en", { ascending: true }),
    sb.from("dias").select("*").gte("fecha", desde).order("fecha", { ascending: true }),
    sb.from("uso_ia").select("llamadas").eq("dia", hoy).maybeSingle(),
  ]);
  for (const r of [perfil, tareas, dias, uso]) if (r.error) throw r.error;

  const filaHoy = (dias.data ?? []).find((d) => d.fecha === hoy) ?? null;
  return {
    tareas: (tareas.data ?? []).map(filaATarea),
    hist: (dias.data ?? [])
      .filter((d) => d.fecha < hoy)
      .map((d) => ({ fecha: d.fecha, energia: esEnergia(d.energia) ? d.energia : null, hechas: d.hechas, pasos: d.pasos })),
    diaHoy: filaHoy
      ? { energia: esEnergia(filaHoy.energia) ? filaHoy.energia : null, elegidas: filaHoy.elegidas, cerrado: filaHoy.cerrado, hechas: filaHoy.hechas, pasos: filaHoy.pasos }
      : null,
    perfil: {
      momento: esMomento(perfil.data?.momento) ? perfil.data.momento : null,
      diasRespiro: perfil.data?.dias_respiro ?? 0,
      contado: perfil.data?.contado ?? null,
    },
    iaHoy: uso.data?.llamadas ?? 0,
    hayFilas: (tareas.data?.length ?? 0) > 0 || (dias.data?.length ?? 0) > 0,
  };
}

/* ---------------- sincronización ---------------- */

export interface Instantanea {
  tareas: Map<string, { json: string; fila: Database["public"]["Tables"]["tareas"]["Insert"] }>;
  dia: { json: string; fila: FilaDia };
  perfil: { json: string; fila: FilaPerfil };
}

/** Lo que hay en la base ahora mismo, tal como se cargó (para saber qué falta enviar). */
export function remotoDesdeCarga(uid: string, c: CargaNube, hoy: string): { tareas: Map<string, string>; dia: string; perfil: string } {
  return {
    tareas: new Map(c.tareas.map((t) => [t.id, JSON.stringify(tareaAFila(uid, t))])),
    dia: c.diaHoy ? JSON.stringify(diaAFila(uid, hoy, c.diaHoy.energia, c.diaHoy.elegidas, c.diaHoy.cerrado, c.diaHoy.hechas, c.diaHoy.pasos)) : "",
    perfil: JSON.stringify(perfilAFila(uid, c.perfil.momento, c.perfil.diasRespiro, c.perfil.contado)),
  };
}

/** El estado de la app convertido en filas. `resumen` trae lo que hoy se calcula (tareas hechas y pasos de hoy). */
export function instantanea(uid: string, e: EstadoApp, resumen: { hechas: number; pasos: number }): Instantanea {
  const tareas = new Map<string, { json: string; fila: Database["public"]["Tables"]["tareas"]["Insert"] }>();
  for (const t of e.tareas) {
    const fila = tareaAFila(uid, t);
    tareas.set(t.id, { json: JSON.stringify(fila), fila });
  }
  const dia = diaAFila(uid, e.hoy, e.energiaHoy, e.elegidas, e.cerrado, resumen.hechas, resumen.pasos);
  const perfil = perfilAFila(uid, e.momento, e.diasRespiro, e.contado);
  return { tareas, dia: { json: JSON.stringify(dia), fila: dia }, perfil: { json: JSON.stringify(perfil), fila: perfil } };
}

export type EstadoSync = "al-dia" | "enviando" | "reintentando";

export interface Sincronizador {
  /** Pide enviar los cambios pronto (agrupa varios cambios seguidos). */
  programar: (ms?: number) => void;
  /** Envía ya y espera el resultado (para cerrar sesión). */
  vaciar: () => Promise<boolean>;
  /** ¿Hay cambios sin enviar? */
  hayPendiente: () => boolean;
  parar: () => void;
}

export function crearSincronizador(opts: {
  sb: Cliente;
  remoto: { tareas: Map<string, string>; dia: string; perfil: string };
  obtener: () => Instantanea;
  alCambiarEstado: (s: EstadoSync) => void;
}): Sincronizador {
  const { sb, remoto, obtener, alCambiarEstado } = opts;
  let temporizador: ReturnType<typeof setTimeout> | null = null;
  let enCurso: Promise<boolean> | null = null;
  let fallos = 0;
  let parado = false;

  const hayPendiente = () => {
    const a = obtener();
    if (remoto.dia !== a.dia.json || remoto.perfil !== a.perfil.json) return true;
    for (const [id, v] of a.tareas) if (remoto.tareas.get(id) !== v.json) return true;
    for (const id of remoto.tareas.keys()) if (!a.tareas.has(id)) return true;
    return false;
  };

  async function enviarUnaVez() {
    const a = obtener();
    const subir = [...a.tareas].filter(([id, v]) => remoto.tareas.get(id) !== v.json);
    if (subir.length) {
      const { error } = await sb.from("tareas").upsert(
        subir.map(([, v]) => v.fila),
        { onConflict: "id" },
      );
      if (error) throw error;
      for (const [id, v] of subir) remoto.tareas.set(id, v.json);
    }
    const borrar = [...remoto.tareas.keys()].filter((id) => !a.tareas.has(id));
    if (borrar.length) {
      const { error } = await sb.from("tareas").delete().in("id", borrar);
      if (error) throw error;
      for (const id of borrar) remoto.tareas.delete(id);
    }
    if (remoto.dia !== a.dia.json) {
      const { error } = await sb.from("dias").upsert(a.dia.fila, { onConflict: "user_id,fecha" });
      if (error) throw error;
      remoto.dia = a.dia.json;
    }
    if (remoto.perfil !== a.perfil.json) {
      const { error } = await sb.from("profiles").upsert(a.perfil.fila, { onConflict: "user_id" });
      if (error) throw error;
      remoto.perfil = a.perfil.json;
    }
  }

  function vaciar(): Promise<boolean> {
    if (enCurso) return enCurso;
    if (temporizador) {
      clearTimeout(temporizador);
      temporizador = null;
    }
    enCurso = (async () => {
      alCambiarEstado("enviando");
      try {
        // se repite mientras lleguen cambios nuevos durante el envío
        for (let vuelta = 0; vuelta < 5 && hayPendiente(); vuelta++) await enviarUnaVez();
        fallos = 0;
        alCambiarEstado("al-dia");
        return !hayPendiente();
      } catch {
        fallos++;
        alCambiarEstado("reintentando");
        if (!parado) programar(Math.min(30_000, 2_000 * 2 ** Math.min(fallos, 4)));
        return false;
      } finally {
        enCurso = null;
      }
    })();
    return enCurso;
  }

  function programar(ms = 300) {
    if (parado) return;
    if (temporizador) clearTimeout(temporizador);
    temporizador = setTimeout(() => {
      temporizador = null;
      void vaciar();
    }, ms);
  }

  return {
    programar,
    vaciar,
    hayPendiente,
    parar: () => {
      parado = true;
      if (temporizador) clearTimeout(temporizador);
    },
  };
}
