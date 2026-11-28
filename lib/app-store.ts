// Estado de la app interna (Hoy, Sala de espera, Semana, Perfil). Dos modos:
//  - "nube": persona con cuenta. Los datos viven en Supabase (con RLS por usuario) y este módulo es su caché instantánea:
//    la pantalla responde al momento y los cambios se envían a la base en segundo plano (lib/nube.ts).
//  - "demo": sin cuenta (?demo=1). Datos de ejemplo en este dispositivo; no se envía nada a ningún sitio.
// El modelo (tareas con estado hoy | espera | hecha, y un resumen por día) nunca borra lo que la persona trabajó.
//
// Reglas de producto que este módulo hace cumplir:
//  - Nunca rojo ni contadores de castigo: lo que no se hace pasa solo a la Sala de espera, sin marcas.
//  - La energía decide cuántas cosas caben hoy (baja 1 · media 2 · alta 3) y qué esfuerzo se ofrece.
//  - Los "días de respiro" solo suben: no hay racha que se rompa.

import { useSyncExternalStore } from "react";
import { AuthError } from "@supabase/supabase-js";
import { guardarRespuestas, leerRespuestas, type Energia, type Momento } from "@/lib/funnel";
import { pasosPara } from "@/lib/pasos";
import { registrar } from "@/lib/events";
import { supabaseNavegador } from "@/lib/supabase/cliente";
import { cargarNube, crearSincronizador, enviarPendiente, hayAlgo, instantanea, remotoDesdeCarga, type CargaNube, type EstadoSync, type Pendiente, type Sincronizador } from "@/lib/nube";

export interface Paso {
  t: string;
  hecho: boolean;
}

export interface Tarea {
  id: string;
  titulo: string;
  esfuerzo: Energia; // la energía mínima que pide
  min: number;
  estado: "hoy" | "espera" | "hecha";
  guardada: string; // fecha ISO (cuándo pasó a la Sala de espera, o cuándo se creó)
  hechaEn?: string;
  pasos: Paso[] | null;
  origenPasos?: "ia" | "plantilla"; // quién escribió los pasos (para decir la verdad en pantalla)
  variante: number; // cuántas veces se pidieron otros pasos
}

export interface DiaHistorial {
  fecha: string;
  energia: Energia | null;
  hechas: number;
  pasos: number;
}

export interface EstadoApp {
  v: 1;
  hoy: string; // fecha ISO del día que muestra la app
  energiaHoy: Energia | null;
  elegidas: string[]; // ids de las tareas que caben hoy (se fijan al hacer el check-in)
  cerrado: boolean;
  tareas: Tarea[];
  hist: DiaHistorial[];
  diasRespiro: number;
  iaHoy: number;
  momento: Momento | null;
  contado: string | null; // el día que ya sumó un día de respiro (reabrir y volver a cerrar no suma dos veces)
}

export const CUPO: Record<Energia, number> = { baja: 1, media: 2, alta: 3 };
export const LIMITE_IA_DIA = 10;
export const MAX_PENDIENTES = 500; // el mismo tope que hace cumplir la base
const ORDEN: Energia[] = ["baja", "media", "alta"];
const CLAVE = "respiro:app";

/* ---------------- fechas ---------------- */

export function iso(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${dia}`;
}
export function desdeIso(s: string): Date {
  const [a, m, d] = s.split("-").map(Number);
  return new Date(a, m - 1, d);
}
export function sumarDias(s: string, n: number): string {
  const d = desdeIso(s);
  d.setDate(d.getDate() + n);
  return iso(d);
}
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
export function fechaLarga(s: string): string {
  return cap(desdeIso(s).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" }));
}
export function diaSemana(s: string): string {
  return cap(desdeIso(s).toLocaleDateString("es", { weekday: "long" }));
}
/** Lunes de la semana de una fecha. */
export function lunesDe(s: string): string {
  const d = desdeIso(s);
  const w = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - w);
  return iso(d);
}
export function guardadaTexto(guardada: string, hoy: string): string {
  const dias = Math.round((desdeIso(hoy).getTime() - desdeIso(guardada).getTime()) / 86400000);
  if (dias <= 0) return "Guardada hoy";
  if (dias === 1) return "Guardada ayer";
  if (dias < 7) return `Guardada el ${desdeIso(guardada).toLocaleDateString("es", { weekday: "long" })}`;
  return `Guardada el ${desdeIso(guardada).toLocaleDateString("es", { day: "numeric", month: "long" })}`;
}

/* ---------------- semilla (la app nunca se enseña vacía) ---------------- */

const SEMILLA_ESPERA_SEMANA: [string, Energia, number, number][] = [
  ["Escribir el guion del reel", "media", 20, 1],
  ["Pagar la factura de internet", "baja", 5, 2],
  ["Grabar el reel de la semana", "alta", 45, 2],
  ["Revisar la factura de octubre", "baja", 10, 5],
  ["Actualizar mi portafolio", "media", 40, 6],
  ["Llamar al dentista", "baja", 5, 6],
  ["Contestar el correo del banco", "baja", 10, 3],
];
const SEMILLA_ESPERA_ANTES: [string, Energia, number, number][] = [
  ["Ordenar las fotos del viaje", "media", 30, 12],
  ["Renovar el seguro del coche", "media", 20, 15],
  ["Leer el informe de ventas", "alta", 45, 16],
  ["Escribir a la tía Marta", "baja", 10, 19],
  ["Revisar mis suscripciones", "baja", 15, 23],
];

// 27 días anteriores (de más antiguo a más reciente): [energía, hechas, pasos]. Con energía media se avanza más.
const SEMILLA_HIST: [Energia | null, number, number][] = [
  ["media", 2, 4], ["alta", 3, 6], ["baja", 1, 2], ["media", 2, 5], [null, 0, 0], ["baja", 1, 1], ["media", 2, 3],
  ["alta", 3, 7], ["media", 2, 4], ["baja", 1, 2], ["media", 3, 5], ["media", 2, 4], [null, 0, 0], ["baja", 1, 2],
  ["alta", 3, 6], ["media", 2, 5], ["baja", 1, 1], ["media", 2, 4], ["alta", 2, 5], ["media", 2, 3], ["baja", 1, 2],
  ["media", 2, 4], ["alta", 3, 7], ["media", 2, 4], ["baja", 1, 3], ["media", 3, 5], ["media", 2, 4],
];

function semilla(): EstadoApp {
  const hoy = iso(new Date());
  const r = leerRespuestas();
  const tareas: Tarea[] = [];
  let n = 1;
  const id = () => `t${n++}`;

  if (r.tarea.trim()) {
    tareas.push({
      id: id(),
      titulo: r.tarea.trim(),
      esfuerzo: "media",
      min: 30,
      estado: "hoy",
      guardada: hoy,
      pasos: (r.pasos && r.pasos.length === 3 ? r.pasos : pasosPara(r.tarea).pasos).map((t) => ({ t, hecho: false })),
      variante: 0,
      origenPasos: r.pasos && r.pasos.length === 3 ? (r.pasosOrigen ?? undefined) : undefined,
    });
  }
  const hoyBase: [string, Energia, number][] = [
    ["Responder a Valeria", "baja", 5],
    ["Enviar la propuesta a Marcos", "media", 30],
  ];
  for (const [titulo, esfuerzo, min] of hoyBase) tareas.push({ id: id(), titulo, esfuerzo, min, estado: "hoy", guardada: hoy, pasos: null, variante: 0 });
  for (const [titulo, esfuerzo, min, atras] of [...SEMILLA_ESPERA_SEMANA, ...SEMILLA_ESPERA_ANTES])
    tareas.push({ id: id(), titulo, esfuerzo, min, estado: "espera", guardada: sumarDias(hoy, -atras), pasos: null, variante: 0 });

  const hist: DiaHistorial[] = SEMILLA_HIST.map(([energia, hechas, pasos], i) => ({
    fecha: sumarDias(hoy, -(SEMILLA_HIST.length - i)),
    energia,
    hechas,
    pasos,
  }));

  const estado: EstadoApp = {
    v: 1,
    hoy,
    energiaHoy: r.energia,
    elegidas: [],
    cerrado: false,
    tareas,
    hist,
    diasRespiro: hist.filter((h) => h.energia).length,
    iaHoy: 3,
    momento: r.momento,
    contado: null,
  };
  if (estado.energiaHoy) estado.elegidas = elegirPara(estado, estado.energiaHoy, []);
  return estado;
}

/* ---------------- lógica pura ---------------- */

/** Las tareas que caben hoy con esa energía: hasta el cupo, de las que piden esa energía o menos. Mantiene las ya hechas. */
function elegirPara(e: EstadoApp, energia: Energia, mantener: string[]): string[] {
  const cupo = CUPO[energia];
  const nivel = ORDEN.indexOf(energia);
  const hechasHoy = e.tareas.filter((t) => t.estado === "hecha" && t.hechaEn === e.hoy).map((t) => t.id);
  const fijas = [...new Set([...hechasHoy, ...mantener.filter((id) => e.tareas.find((t) => t.id === id)?.estado === "hecha")])];
  const libres = e.tareas.filter((t) => t.estado === "hoy" && ORDEN.indexOf(t.esfuerzo) <= nivel);
  // las que piden justo esa energía van primero: es el día que ese nivel puede sostener
  libres.sort((a, b) => ORDEN.indexOf(b.esfuerzo) - ORDEN.indexOf(a.esfuerzo));
  const resto = Math.max(0, cupo - fijas.length);
  return [...fijas, ...libres.slice(0, resto).map((t) => t.id)];
}

/** Si cambió el día, lo pendiente pasa solo a la Sala de espera y el día nuevo empieza con la pizarra limpia. */
function normalizar(e: EstadoApp): EstadoApp {
  const hoy = iso(new Date());
  if (e.hoy === hoy) return e;
  const tareas = e.tareas.map((t) => (t.estado === "hoy" ? { ...t, estado: "espera" as const, guardada: e.hoy } : t));
  const hechasDia = e.tareas.filter((t) => t.estado === "hecha" && t.hechaEn === e.hoy);
  const ayer: DiaHistorial = {
    fecha: e.hoy,
    energia: e.energiaHoy,
    hechas: hechasDia.length,
    pasos: e.tareas.reduce((s, t) => s + (t.hechaEn === e.hoy || t.estado === "hoy" ? (t.pasos?.filter((p) => p.hecho).length ?? 0) : 0), 0),
  };
  const hist = [...e.hist.filter((h) => h.fecha !== e.hoy), ayer].slice(-60);
  return { ...e, hoy, energiaHoy: null, elegidas: [], cerrado: false, tareas, hist, iaHoy: 0 };
}

/* ---------------- almacén (useSyncExternalStore) ---------------- */

let crudoAnterior: string | null | undefined;
let cache: EstadoApp | null = null;
const oyentes = new Set<() => void>();
let modo: "demo" | "nube" | null = null;

/** Lo que ven las pantallas: null mientras no hay datos (sin sesión, cargando o error). */
function instantaneaApp(): EstadoApp | null {
  return modo === "demo" ? leerDemo() : modo === "nube" ? cache : null;
}

/** Para las acciones (solo se llaman con datos ya cargados). */
function leer(): EstadoApp {
  return instantaneaApp() as EstadoApp;
}

function leerDemo(): EstadoApp {
  let crudo: string | null = null;
  try {
    crudo = localStorage.getItem(CLAVE);
  } catch {
    crudo = null;
  }
  if (cache && crudo === crudoAnterior && cache.hoy === iso(new Date())) return cache;
  crudoAnterior = crudo;
  if (!crudo) {
    cache = cache ?? semilla();
    return cache;
  }
  try {
    const e = JSON.parse(crudo) as EstadoApp;
    cache = e.v === 1 ? normalizar({ ...e, contado: e.contado ?? null }) : semilla();
  } catch {
    cache = semilla();
  }
  return cache;
}

function escribir(nuevo: EstadoApp) {
  if (!modo) return;
  cache = nuevo;
  if (modo === "demo") {
    try {
      const crudo = JSON.stringify(nuevo);
      localStorage.setItem(CLAVE, crudo);
      crudoAnterior = crudo;
    } catch {
      // sin almacenamiento: la app sigue funcionando en memoria
    }
  } else {
    if (uidActual && sincro) guardarPendiente(uidActual, sincro.pendiente());
    sincro?.programar();
  }
  oyentes.forEach((f) => f());
}

function suscribir(f: () => void) {
  oyentes.add(f);
  const alCambiar = (ev: StorageEvent) => {
    if (ev.key === CLAVE) f();
  };
  window.addEventListener("storage", alCambiar);
  return () => {
    oyentes.delete(f);
    window.removeEventListener("storage", alCambiar);
  };
}

export function useApp(): EstadoApp | null {
  return useSyncExternalStore(suscribir, instantaneaApp, () => null);
}

/* ---------------- sesión: demo, cuenta en la nube, o fuera ---------------- */

export type Sesion = { fase: "cargando" } | { fase: "demo" } | { fase: "nube"; correo: string } | { fase: "fuera" } | { fase: "error" };

const CARGANDO: Sesion = { fase: "cargando" };
const CLAVE_DEMO = "respiro:demo";
let sesion: Sesion = CARGANDO;
let iniciando: Promise<void> | null = null;
let sincro: Sincronizador | null = null;
let uidActual: string | null = null;
let enganchado = false;

export function useSesion(): Sesion {
  return useSyncExternalStore(suscribir, () => sesion, () => CARGANDO);
}

const avisar = () => oyentes.forEach((f) => f());

function ponerSesion(s: Sesion) {
  sesion = s;
  avisar();
}

/** ¿Se abrió la app en modo demostración? (?demo=1 o ?qa=1; se recuerda mientras dure la pestaña) */
function esDemo(): boolean {
  try {
    const q = new URLSearchParams(window.location.search);
    if (q.get("demo") === "1" || q.get("qa") === "1") {
      sessionStorage.setItem(CLAVE_DEMO, "1");
      return true;
    }
    return sessionStorage.getItem(CLAVE_DEMO) === "1";
  } catch {
    return false;
  }
}

export function salirDeDemo() {
  try {
    sessionStorage.removeItem(CLAVE_DEMO);
  } catch {
    // nada que quitar
  }
}

/** Lo que aún no llegó a la base se guarda en el dispositivo (por si se cierra la pestaña sin conexión).
 *  Es SOLO la lista de cambios propios: al volver se envían y después se carga; lo hecho en otro dispositivo no se toca. */
const clavePendiente = (uid: string) => `respiro:pendiente:${uid}`;
function guardarPendiente(uid: string, p: Pendiente | null) {
  try {
    if (p && hayAlgo(p)) localStorage.setItem(clavePendiente(uid), JSON.stringify(p));
    else localStorage.removeItem(clavePendiente(uid));
  } catch {
    // sin almacenamiento: los cambios siguen yendo a la nube
  }
}
function leerPendiente(uid: string): Pendiente | null {
  try {
    localStorage.removeItem(`respiro:nube:${uid}`); // formato anterior (copia del estado completo): no es seguro, se descarta
    const crudo = localStorage.getItem(clavePendiente(uid));
    if (!crudo) return null;
    const p = JSON.parse(crudo) as Pendiente;
    return p.v === 2 && Array.isArray(p.tareas) && Array.isArray(p.borradas) ? p : null;
  } catch {
    return null;
  }
}

/* ---------------- estado del guardado (se muestra en pantalla) ---------------- */

export type Guardado = "ok" | "sin-conexion" | "reintentando" | "lleno";
let sync: EstadoSync = "al-dia";

function guardado(): Guardado {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return "sin-conexion";
  if (modo !== "nube") return "ok";
  return sync === "reintentando" ? "reintentando" : sync === "lleno" ? "lleno" : "ok";
}
function suscribirGuardado(f: () => void) {
  const quitar = suscribir(f);
  window.addEventListener("online", f);
  window.addEventListener("offline", f);
  return () => {
    quitar();
    window.removeEventListener("online", f);
    window.removeEventListener("offline", f);
  };
}
export function useGuardado(): Guardado {
  return useSyncExternalStore(suscribirGuardado, guardado, () => "ok" as const);
}
export const enModoNube = () => modo === "nube";

/** Una cuenta nueva empieza vacía, con la tarea que la persona escribió en el recorrido de inicio (nunca datos de ejemplo). */
function estadoNuevo(c: CargaNube, hoy: string): EstadoApp {
  const r = leerRespuestas();
  const tareas: Tarea[] = [];
  if (r.tarea.trim()) {
    const conPasos = r.pasos && r.pasos.length === 3;
    tareas.push({
      id: crypto.randomUUID(),
      titulo: r.tarea.trim().slice(0, 200),
      esfuerzo: "media",
      min: 30,
      estado: "hoy",
      guardada: hoy,
      pasos: (conPasos ? r.pasos! : pasosPara(r.tarea).pasos).map((t) => ({ t, hecho: false })),
      variante: 0,
      origenPasos: conPasos ? (r.pasosOrigen ?? undefined) : undefined,
    });
  }
  const e: EstadoApp = {
    v: 1,
    hoy,
    energiaHoy: r.energia,
    elegidas: [],
    cerrado: false,
    tareas,
    hist: [],
    diasRespiro: 0,
    iaHoy: c.iaHoy,
    momento: r.momento ?? c.perfil.momento,
    contado: null,
  };
  if (e.energiaHoy) e.elegidas = elegirPara(e, e.energiaHoy, []);
  // lo del recorrido ya pasó a la cuenta: no se vuelve a usar con otra cuenta en este navegador
  guardarRespuestas({ tarea: "", pasos: null, pasosOrigen: null });
  return e;
}

/** El estado que se muestra, a partir de lo guardado en la nube. Si empezó un día nuevo, lo pendiente pasa solo a la Sala de espera. */
function estadoDesdeNube(c: CargaNube, hoy: string): EstadoApp {
  if (!c.hayFilas) return estadoNuevo(c, hoy);
  const ultimo = c.hist.length ? c.hist[c.hist.length - 1].fecha : null;
  const dia = c.diaHoy;
  const tareas = dia ? c.tareas : c.tareas.map((t) => (t.estado === "hoy" ? { ...t, estado: "espera" as const, guardada: ultimo ?? t.guardada } : t));
  const elegidas = (dia?.elegidas ?? []).filter((id) => tareas.some((t) => t.id === id));
  return {
    v: 1,
    hoy,
    energiaHoy: dia?.energia ?? null,
    elegidas,
    cerrado: dia?.cerrado ?? false,
    tareas,
    hist: c.hist,
    diasRespiro: c.perfil.diasRespiro,
    iaHoy: c.iaHoy,
    momento: c.perfil.momento,
    contado: c.perfil.contado,
  };
}

let cargadoEn = 0;

async function cargarEnNube(uid: string, correo: string) {
  const sb = supabaseNavegador();
  // 1) primero se envía lo que quedó sin enviar en este dispositivo; 2) después se carga lo que hay en la base
  const previo = leerPendiente(uid);
  const sobrante = previo ? await enviarPendiente(sb, previo) : null;
  guardarPendiente(uid, sobrante);

  const hoy = iso(new Date());
  const c = await cargarNube(sb, uid, hoy, sumarDias(hoy, -60));
  const estado = estadoDesdeNube(c, hoy);

  sincro?.parar();
  uidActual = uid;
  cache = estado;
  modo = "nube";
  sync = sobrante ? "lleno" : "al-dia";
  cargadoEn = Date.now();
  sincro = crearSincronizador({
    sb,
    remoto: remotoDesdeCarga(uid, c, hoy),
    obtener: () => {
      const e = cache as EstadoApp;
      return instantanea(uid, e, { hechas: hechasHoy(e), pasos: pasosHoy(e) });
    },
    alCambiarEstado: (s) => {
      sync = s;
      if (sincro && uidActual === uid) guardarPendiente(uid, sincro.pendiente());
      avisar();
    },
  });
  if (!sobrante) guardarPendiente(uid, sincro.pendiente()); // cuenta nueva o día nuevo: queda a salvo hasta que se envíe
  sincro.programar(0);

  if (!enganchado) {
    enganchado = true;
    window.addEventListener("online", () => sincro?.programar(0));
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") sincro?.programar(0);
      else void ponerAlDia();
    });
    window.setInterval(() => {
      if (document.visibilityState === "visible" && modo === "nube" && cache && cache.hoy !== iso(new Date())) void ponerAlDia();
    }, 60_000);
    // Si la sesión se cierra en otra pestaña o caduca, esta vuelve a pedir el acceso.
    supabaseNavegador().auth.onAuthStateChange((evento) => {
      if (evento === "SIGNED_OUT" && modo === "nube") {
        limpiarSesion();
        ponerSesion({ fase: "fuera" });
      }
    });
  }
  ponerSesion({ fase: "nube", correo });
}

/** Al volver a la app (o al pasar la medianoche) se trae lo que cambió en otros dispositivos y se empieza el día nuevo. */
let poniendoAlDia = false;
async function ponerAlDia() {
  if (poniendoAlDia || modo !== "nube" || !uidActual || !sincro || !cache || sesion.fase !== "nube") return;
  const cambioDeDia = cache.hoy !== iso(new Date());
  if (!cambioDeDia && Date.now() - cargadoEn < 60_000) return;
  if (navigator.onLine === false) return;
  poniendoAlDia = true;
  const uid = uidActual;
  const correo = sesion.correo;
  try {
    const enviado = await sincro.vaciar();
    // con cambios sin enviar no se recarga: primero tienen que llegar a la base
    if (enviado && uidActual === uid) await cargarEnNube(uid, correo);
  } catch {
    // se sigue con lo que hay en pantalla; se volverá a intentar
  } finally {
    poniendoAlDia = false;
  }
}

function limpiarSesion() {
  sincro?.parar();
  sincro = null;
  modo = null;
  cache = null;
  uidActual = null;
  iniciando = null;
  sync = "al-dia";
}

/** Decide en qué modo está la app (demo / cuenta / fuera) y carga los datos. Se puede llamar muchas veces. */
export function iniciarSesion(): Promise<void> {
  iniciando ??= (async () => {
    if (esDemo()) {
      modo = "demo";
      ponerSesion({ fase: "demo" });
      return;
    }
    try {
      const sb = supabaseNavegador();
      const {
        data: { session },
      } = await sb.auth.getSession();
      if (!session) return ponerSesion({ fase: "fuera" });
      const { data, error } = await sb.auth.getUser();
      if (error) {
        const estado = error instanceof AuthError ? (error.status ?? 0) : 0;
        if (estado >= 400 && estado < 500) return ponerSesion({ fase: "fuera" });
        throw error;
      }
      await cargarEnNube(data.user.id, data.user.email ?? "");
    } catch {
      iniciando = null;
      ponerSesion({ fase: "error" });
    }
  })();
  return iniciando;
}

export function reintentarSesion() {
  iniciando = null;
  ponerSesion(CARGANDO);
  void iniciarSesion();
}

/** Cierra la sesión: primero envía lo que falte; si no se pudo, los cambios quedan guardados en este dispositivo. */
export async function cerrarSesion() {
  try {
    await sincro?.vaciar();
  } catch {
    // los cambios sin enviar se quedan en la copia del dispositivo
  }
  sincro?.parar();
  try {
    await supabaseNavegador().auth.signOut();
  } catch {
    // aunque falle la red, la sesión local se limpia abajo
  }
  salirDeDemo();
  limpiarSesion();
  ponerSesion({ fase: "fuera" });
}

/** Todo lo que la cuenta tiene guardado, para descargarlo (derecho de acceso). */
export async function exportarDatos(): Promise<string> {
  await sincro?.vaciar();
  const sb = supabaseNavegador();
  const [perfil, tareas, dias, uso] = await Promise.all([
    sb.from("profiles").select("*").maybeSingle(),
    sb.from("tareas").select("*").limit(5000),
    sb.from("dias").select("*").order("fecha", { ascending: true }).limit(5000),
    sb.from("uso_ia").select("*").order("dia", { ascending: true }).limit(5000),
  ]);
  for (const r of [perfil, tareas, dias, uso]) if (r.error) throw r.error;
  return JSON.stringify({ exportado: new Date().toISOString(), perfil: perfil.data, tareas: tareas.data, dias: dias.data, usoIA: uso.data }, null, 2);
}

/** Borra la cuenta y todo lo suyo en la base. No se puede deshacer. Lanza si falla (y entonces no se borra nada aquí). */
export async function borrarCuenta() {
  const sb = supabaseNavegador();
  const uid = uidActual;
  sincro?.parar(); // nada debe volver a escribirse mientras se borra
  const { error } = await sb.rpc("borrar_mi_cuenta");
  if (error) {
    const correo = sesion.fase === "nube" ? sesion.correo : "";
    if (uid) await cargarEnNube(uid, correo).catch(() => {});
    throw error;
  }
  try {
    if (uid) guardarPendiente(uid, null);
    for (const k of ["respiro:respuestas", "respiro:eventos", "respiro:sesion"]) localStorage.removeItem(k);
  } catch {
    // nada que limpiar
  }
  limpiarSesion();
  await sb.auth.signOut({ scope: "local" }).catch(() => {});
  ponerSesion({ fase: "fuera" });
}

/** Vuelve a leer cuántas partidas de IA lleva hoy (la cuenta la lleva la base de datos, no el navegador). */
export async function refrescarUsoIA() {
  if (modo !== "nube" || !cache) return;
  try {
    const { data } = await supabaseNavegador().from("uso_ia").select("llamadas").eq("dia", cache.hoy).maybeSingle();
    if (modo === "nube" && cache) {
      cache = { ...cache, iaHoy: data?.llamadas ?? 0 };
      avisar();
    }
  } catch {
    // se queda con el conteo local
  }
}

function cambiar(fn: (e: EstadoApp) => EstadoApp) {
  escribir(fn(leer()));
}

/* ---------------- selectores ---------------- */

export function tareasDeHoy(e: EstadoApp): Tarea[] {
  return e.elegidas.map((id) => e.tareas.find((t) => t.id === id)).filter((t): t is Tarea => !!t);
}
export function enEspera(e: EstadoApp): Tarea[] {
  return e.tareas.filter((t) => t.estado === "espera").sort((a, b) => (a.guardada < b.guardada ? 1 : -1));
}
export function esperaSemana(e: EstadoApp): Tarea[] {
  const limite = sumarDias(e.hoy, -7);
  return enEspera(e).filter((t) => t.guardada >= limite);
}
export function esperaAntes(e: EstadoApp): Tarea[] {
  const limite = sumarDias(e.hoy, -7);
  return enEspera(e).filter((t) => t.guardada < limite);
}
export function hechasHoy(e: EstadoApp): number {
  return tareasDeHoy(e).filter((t) => t.estado === "hecha").length;
}
export function pasosHoy(e: EstadoApp): number {
  return tareasDeHoy(e).reduce((s, t) => s + (t.pasos?.filter((p) => p.hecho).length ?? 0), 0);
}
/** El día de hoy como una fila más del historial (para la Semana). */
export function historialConHoy(e: EstadoApp): DiaHistorial[] {
  const hoyFila: DiaHistorial = { fecha: e.hoy, energia: e.energiaHoy, hechas: hechasHoy(e), pasos: pasosHoy(e) };
  return [...e.hist.filter((h) => h.fecha !== e.hoy), hoyFila];
}

/** Lo que RESPIRO notó: el promedio de tareas hechas según la energía (el insight del ritual diario). */
export function insightEnergia(e: EstadoApp): { mejor: Energia; promedio: number; otro: Energia; promedioOtro: number } | null {
  const grupos: Record<Energia, number[]> = { baja: [], media: [], alta: [] };
  for (const h of e.hist) if (h.energia) grupos[h.energia].push(h.hechas);
  const prom = (a: number[]) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
  const lista = (["baja", "media", "alta"] as Energia[]).filter((k) => grupos[k].length >= 3).map((k) => ({ k, p: prom(grupos[k]) }));
  if (lista.length < 2) return null;
  const orden = [...lista].sort((a, b) => b.p - a.p);
  const mejor = orden[0];
  const peor = orden[orden.length - 1];
  return { mejor: mejor.k, promedio: mejor.p, otro: peor.k, promedioOtro: peor.p };
}

/** El ritmo habitual con la energía de hoy (sin comparar con otras energías: no es un reproche). */
export function ritmoConEnergia(e: EstadoApp, energia: Energia): number | null {
  const v = e.hist.filter((h) => h.energia === energia).map((h) => h.hechas);
  return v.length >= 3 ? v.reduce((s, x) => s + x, 0) / v.length : null;
}

export const fmt = (n: number) => n.toFixed(1).replace(".", ",");

/* ---------------- celebración al completar una tarea ---------------- */

export interface MensajeCelebracion {
  titulo: string;
  sub: string;
}
const oyentesCelebracion = new Set<(m: MensajeCelebracion) => void>();

/** La app se suscribe aquí para mostrar la animación de "tarea hecha". */
export function alCelebrar(f: (m: MensajeCelebracion) => void) {
  oyentesCelebracion.add(f);
  return () => {
    oyentesCelebracion.delete(f);
  };
}

/** Se llama cuando una tarea pasa a hecha (nunca al deshacer). Voz serena: sin exclamaciones. */
function celebrar() {
  const e = leer();
  const lista = tareasDeHoy(e);
  const hechas = lista.filter((t) => t.estado === "hecha").length;
  const completo = lista.length > 0 && hechas === lista.length;
  const sub = completo ? "Hoy ya hiciste lo importante." : hechas === 1 ? "La primera del día. Así se empieza." : "Una menos. Respira.";
  oyentesCelebracion.forEach((f) => f({ titulo: "Tarea hecha", sub }));
}

/* ---------------- acciones ---------------- */

export const acciones = {
  /** Cambia la energía de hoy. Lo que ya no cabe pasa a la Sala de espera (sin culpa) y se devuelve para poder deshacer. */
  elegirEnergia(energia: Energia): { energia: Energia | null; elegidas: string[]; movidas: string[] } {
    const antes = leer();
    const previo = { energia: antes.energiaHoy, elegidas: [...antes.elegidas], movidas: [] as string[] };
    cambiar((e) => {
      const primera = !e.energiaHoy;
      const siguiente = { ...e, energiaHoy: energia };
      siguiente.elegidas = elegirPara(siguiente, energia, e.elegidas);
      const salen = e.elegidas.filter((id) => !siguiente.elegidas.includes(id) && e.tareas.find((t) => t.id === id)?.estado === "hoy");
      previo.movidas = salen;
      siguiente.tareas = e.tareas.map((t) => (salen.includes(t.id) ? { ...t, estado: "espera" as const, guardada: e.hoy } : t));
      registrar("app_checkin_hecho", { energia, primera });
      return siguiente;
    });
    return previo;
  },
  /** Deshace un cambio de energía: vuelve la energía, las tareas elegidas y las que pasaron a la Sala de espera. */
  restaurarEnergia(previo: { energia: Energia | null; elegidas: string[]; movidas: string[] }) {
    cambiar((e) => ({
      ...e,
      energiaHoy: previo.energia,
      elegidas: previo.elegidas,
      tareas: e.tareas.map((t) => (previo.movidas.includes(t.id) ? { ...t, estado: "hoy" as const } : t)),
    }));
  },
  /** Quita una tarea que se acaba de crear (deshacer de "Añadir una tarea"). */
  quitarCreada(id: string) {
    cambiar((e) => ({ ...e, elegidas: e.elegidas.filter((x) => x !== id), tareas: e.tareas.filter((t) => t.id !== id) }));
  },
  alternarTarea(id: string) {
    const eraHecha = leer().tareas.find((t) => t.id === id)?.estado === "hecha";
    cambiar((e) => {
      const tareas = e.tareas.map((t) => {
        if (t.id !== id) return t;
        if (t.estado === "hecha") return { ...t, estado: "hoy" as const, hechaEn: undefined };
        registrar("app_tarea_hecha", { esfuerzo: t.esfuerzo, con_pasos: !!t.pasos });
        return { ...t, estado: "hecha" as const, hechaEn: e.hoy }; // los pasos se conservan tal cual: desmarcar no pierde el avance
      });
      return { ...e, tareas };
    });
    if (!eraHecha) celebrar();
  },
  /** Marca o desmarca un paso; si quedan todos hechos, la tarea se completa. */
  alternarPaso(id: string, i: number) {
    const antes = leer().tareas.find((t) => t.id === id)?.estado === "hecha";
    cambiar((e) => {
      const tareas = e.tareas.map((t) => {
        if (t.id !== id || !t.pasos) return t;
        const pasos = t.pasos.map((p, k) => (k === i ? { ...p, hecho: !p.hecho } : p));
        const todos = pasos.every((p) => p.hecho);
        if (todos && t.estado !== "hecha") registrar("app_tarea_hecha", { esfuerzo: t.esfuerzo, con_pasos: true });
        return { ...t, pasos, estado: todos ? ("hecha" as const) : t.estado === "hecha" ? ("hoy" as const) : t.estado, hechaEn: todos ? e.hoy : undefined };
      });
      return { ...e, tareas };
    });
    if (!antes && leer().tareas.find((t) => t.id === id)?.estado === "hecha") celebrar();
  },
  /** ¿Quedan partidas de IA hoy? (el mismo tope de 10 que ve la persona en su perfil; el servidor lo vuelve a comprobar). */
  puedePartir(): boolean {
    return leer().iaHoy < LIMITE_IA_DIA;
  },
  /** Guarda los 3 pasos que devolvió la IA (o las plantillas de respaldo). Solo las partidas de IA real cuentan para el tope. */
  aplicarPasos(id: string, pasos: string[], otros: boolean, origen: "ia" | "plantilla") {
    cambiar((s) => ({
      ...s,
      iaHoy: origen === "ia" ? s.iaHoy + 1 : s.iaHoy,
      tareas: s.tareas.map((t) =>
        t.id !== id ? t : { ...t, variante: otros ? t.variante + 1 : t.variante, estado: t.estado === "hecha" ? ("hoy" as const) : t.estado, origenPasos: origen, pasos: pasos.map((x) => ({ t: x, hecho: false })) },
      ),
    }));
    registrar("app_desglose_pedido", { otros, origen });
    void refrescarUsoIA(); // la cuenta de hoy la lleva la base de datos: se vuelve a leer (también si el servidor dijo "límite")
  },
  /** Captura sin fricción: si cabe hoy con tu energía entra a Hoy; si no, queda guardada en la Sala de espera. */
  crear(titulo: string): { donde: "hoy" | "espera" | "lleno"; id: string } {
    const id = crypto.randomUUID();
    const e = leer();
    if (e.tareas.filter((t) => t.estado !== "hecha").length >= MAX_PENDIENTES) return { donde: "lleno", id };
    const cabe = !e.cerrado && !!e.energiaHoy && e.elegidas.length < CUPO[e.energiaHoy];
    cambiar((s) => ({
      ...s,
      elegidas: cabe ? [...s.elegidas, id] : s.elegidas,
      tareas: [...s.tareas, { id, titulo: titulo.trim(), esfuerzo: s.energiaHoy ?? "media", min: 15, estado: cabe ? "hoy" : "espera", guardada: s.hoy, pasos: null, variante: 0 }],
    }));
    return { donde: cabe ? "hoy" : "espera", id };
  },
  /** A la Sala de espera: sin rojo, sin aviso de castigo. Se puede deshacer. */
  aEspera(id: string) {
    cambiar((e) => ({
      ...e,
      elegidas: e.elegidas.filter((x) => x !== id),
      tareas: e.tareas.map((t) => (t.id === id ? { ...t, estado: "espera" as const, guardada: e.hoy } : t)),
    }));
  },
  /** De la Sala de espera a Hoy. Si el día ya está completo con la energía de hoy, queda lista para mañana. Devuelve dónde quedó. */
  traerAHoy(id: string): "hoy" | "manana" {
    const e = leer();
    const cupo = e.energiaHoy ? CUPO[e.energiaHoy] : 0;
    const cabe = !e.cerrado && !!e.energiaHoy && e.elegidas.length < cupo;
    cambiar((s) => ({
      ...s,
      elegidas: cabe ? [...s.elegidas, id] : s.elegidas,
      tareas: s.tareas.map((t) => (t.id === id ? { ...t, estado: "hoy" as const } : t)),
    }));
    registrar("app_traida_de_espera", { cabe });
    return cabe ? "hoy" : "manana";
  },
  deshacerTraer(id: string, eraDeHoy: boolean, guardada: string) {
    cambiar((e) => ({
      ...e,
      elegidas: e.elegidas.filter((x) => x !== id),
      tareas: e.tareas.map((t) => (t.id === id ? { ...t, estado: "espera" as const, guardada } : t)),
    }));
    void eraDeHoy;
  },
  cerrarDia() {
    cambiar((e) => {
      const hechas = hechasHoy(e);
      const tareas = e.tareas.map((t) => (t.estado === "hoy" ? { ...t, estado: "espera" as const, guardada: e.hoy } : t));
      registrar("app_dia_cerrado", { hechas, energia: e.energiaHoy ?? "sin_dato" });
      return { ...e, tareas, elegidas: e.elegidas.filter((id) => tareas.find((t) => t.id === id)?.estado === "hecha"), cerrado: true, contado: e.hoy, diasRespiro: e.contado === e.hoy ? e.diasRespiro : e.diasRespiro + 1 };
    });
  },
  reabrirDia() {
    cambiar((e) => ({ ...e, cerrado: false })); // los días de respiro solo suben: reabrir no resta
  },
  elegirMomento(m: Momento | null) {
    cambiar((e) => ({ ...e, momento: m }));
  },
  reiniciarDemo() {
    if (modo !== "demo") return; // solo existe en la demostración: una cuenta real nunca se reinicia
    try {
      localStorage.removeItem(CLAVE);
    } catch {
      // nada que limpiar
    }
    crudoAnterior = undefined;
    cache = null;
    oyentes.forEach((f) => f());
  },
};
