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

const PAGINA = 1000; // la base entrega como mucho 1000 filas por consulta

/** Las tareas que la app necesita: todas las pendientes y las hechas recientes, leídas por páginas (nunca se corta la lista). */
async function traerTareas(sb: Cliente, desde: string): Promise<FilaTarea[]> {
  const filas: FilaTarea[] = [];
  for (let i = 0; ; i += PAGINA) {
    const { data, error } = await sb
      .from("tareas")
      .select("*")
      .or(`estado.neq.hecha,hecha_en.gte.${desde}`)
      .order("creado_en", { ascending: true })
      .order("id", { ascending: true })
      .range(i, i + PAGINA - 1);
    if (error) throw error;
    filas.push(...data);
    if (data.length < PAGINA) return filas;
  }
}

export async function cargarNube(sb: Cliente, uid: string, hoy: string, desde: string): Promise<CargaNube> {
  const [perfil, tareas, dias, uso] = await Promise.all([
    sb.from("profiles").select("momento,dias_respiro,contado").eq("user_id", uid).maybeSingle(),
    traerTareas(sb, desde),
    sb.from("dias").select("*").gte("fecha", desde).order("fecha", { ascending: true }),
    sb.from("uso_ia").select("llamadas").eq("dia", hoy).maybeSingle(),
  ]);
  for (const r of [perfil, dias, uso]) if (r.error) throw r.error;

  const filaHoy = (dias.data ?? []).find((d) => d.fecha === hoy) ?? null;
  return {
    tareas: tareas.map(filaATarea),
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
    // cuenta ya usada: tiene tareas, días o ya sumó algún día de respiro (así una pausa larga no la reinicia)
    hayFilas: tareas.length > 0 || (dias.data?.length ?? 0) > 0 || (perfil.data?.dias_respiro ?? 0) > 0,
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

export type EstadoSync = "al-dia" | "enviando" | "reintentando" | "lleno";

/* ---------------- cambios sin enviar ---------------- */

type FilaNueva = Database["public"]["Tables"]["tareas"]["Insert"];

/** SOLO lo que este dispositivo cambió y todavía no llegó a la base. Se guarda en el dispositivo hasta que se envía.
 *  Nunca describe "todo el estado": así lo creado en otro dispositivo jamás se pisa ni se borra. */
export interface Pendiente {
  v: 2;
  tareas: FilaNueva[];
  borradas: string[]; // solo tareas que la persona quitó aquí (deshacer de "Añadir una tarea")
  dia: FilaDia | null;
  perfil: FilaPerfil | null;
}

export const hayAlgo = (p: Pendiente) => p.tareas.length > 0 || p.borradas.length > 0 || p.dia !== null || p.perfil !== null;

const esLimite = (e: { message?: string } | null) => !!e?.message?.includes("limite_tareas");

/** Sube tareas. Si la base rechaza alguna por el tope, las demás se guardan igual (una a una). */
async function subirTareas(sb: Cliente, filas: FilaNueva[]): Promise<{ guardadas: string[]; error: { message: string } | null }> {
  const guardadas: string[] = [];
  let tope: { message: string } | null = null;
  for (let i = 0; i < filas.length; i += 200) {
    const lote = filas.slice(i, i + 200);
    const { error } = await sb.from("tareas").upsert(lote, { onConflict: "id" });
    if (!error) {
      guardadas.push(...lote.map((x) => x.id as string));
      continue;
    }
    if (!esLimite(error)) return { guardadas, error };
    for (const fila of lote) {
      const r = await sb.from("tareas").upsert(fila, { onConflict: "id" });
      if (!r.error) guardadas.push(fila.id as string);
      else if (esLimite(r.error)) tope = r.error;
      else return { guardadas, error: r.error };
    }
  }
  return { guardadas, error: tope };
}

/** Envía lo que quedó pendiente de una visita anterior, ANTES de cargar. Devuelve lo que no cupo (tope de tareas), o null.
 *  Lanza si falla la red: quien llama conserva el pendiente y lo reintenta. */
export async function enviarPendiente(sb: Cliente, p: Pendiente): Promise<Pendiente | null> {
  const r = await subirTareas(sb, p.tareas);
  if (r.error && !esLimite(r.error)) throw r.error;
  if (p.borradas.length) {
    const { error } = await sb.from("tareas").delete().in("id", p.borradas);
    if (error) throw error;
  }
  if (p.dia) {
    const { error } = await sb.from("dias").upsert(p.dia, { onConflict: "user_id,fecha" });
    if (error) throw error;
  }
  if (p.perfil) {
    const { error } = await sb.from("profiles").upsert(p.perfil, { onConflict: "user_id" });
    if (error) throw error;
  }
  const resto = p.tareas.filter((t) => !r.guardadas.includes(t.id as string));
  return resto.length ? { v: 2, tareas: resto, borradas: [], dia: null, perfil: null } : null;
}

/* ---------------- sincronizador ---------------- */

export interface Sincronizador {
  /** Pide enviar los cambios pronto (agrupa varios cambios seguidos). */
  programar: (ms?: number) => void;
  /** Envía ya y espera el resultado (para cerrar sesión o antes de volver a cargar). */
  vaciar: () => Promise<boolean>;
  /** Los cambios sin enviar, para guardarlos en el dispositivo. */
  pendiente: () => Pendiente;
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

  const pendiente = (): Pendiente => {
    const a = obtener();
    return {
      v: 2,
      tareas: [...a.tareas].filter(([id, v]) => remoto.tareas.get(id) !== v.json).map(([, v]) => v.fila),
      borradas: [...remoto.tareas.keys()].filter((id) => !a.tareas.has(id)),
      dia: remoto.dia !== a.dia.json ? a.dia.fila : null,
      perfil: remoto.perfil !== a.perfil.json ? a.perfil.fila : null,
    };
  };

  /** Cada parte se intenta por separado: un fallo en una no impide guardar las demás. */
  async function enviarUnaVez() {
    const a = obtener();
    const errores: { message: string }[] = [];
    const subir = [...a.tareas].filter(([id, v]) => remoto.tareas.get(id) !== v.json);
    const r = await subirTareas(sb, subir.map(([, v]) => v.fila));
    for (const id of r.guardadas) remoto.tareas.set(id, a.tareas.get(id)!.json);
    if (r.error) errores.push(r.error);

    const borrar = [...remoto.tareas.keys()].filter((id) => !a.tareas.has(id));
    if (borrar.length) {
      const { error } = await sb.from("tareas").delete().in("id", borrar);
      if (error) errores.push(error);
      else for (const id of borrar) remoto.tareas.delete(id);
    }
    if (remoto.dia !== a.dia.json) {
      const { error } = await sb.from("dias").upsert(a.dia.fila, { onConflict: "user_id,fecha" });
      if (error) errores.push(error);
      else remoto.dia = a.dia.json;
    }
    if (remoto.perfil !== a.perfil.json) {
      const { error } = await sb.from("profiles").upsert(a.perfil.fila, { onConflict: "user_id" });
      if (error) errores.push(error);
      else remoto.perfil = a.perfil.json;
    }
    const grave = errores.find((e) => !esLimite(e)) ?? errores[0];
    if (grave) throw grave;
  }

  function vaciar(): Promise<boolean> {
    if (enCurso) return enCurso;
    if (temporizador) {
      clearTimeout(temporizador);
      temporizador = null;
    }
    enCurso = (async () => {
      const queda = () => {
        const p = pendiente();
        return hayAlgo(p);
      };
      try {
        // se repite mientras lleguen cambios nuevos durante el envío
        if (queda()) alCambiarEstado("enviando");
        for (let vuelta = 0; vuelta < 5 && queda(); vuelta++) await enviarUnaVez();
        fallos = 0;
        alCambiarEstado("al-dia");
        return !queda();
      } catch (e) {
        if (esLimite(e as { message?: string })) {
          alCambiarEstado("lleno"); // reintentar no sirve: se avisa y se probará de nuevo con el próximo cambio
          return false;
        }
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
    pendiente,
    parar: () => {
      parado = true;
      if (temporizador) clearTimeout(temporizador);
    },
  };
}
