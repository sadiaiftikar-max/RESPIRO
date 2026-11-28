import "server-only";
import { createHash } from "node:crypto";
import { IA } from "@/lib/ia/configuracion";
import { supabaseAdmin } from "@/lib/supabase/admin";

// LÍMITES, FRENO DE GASTO Y REGISTRO DE COSTE.
// Con la clave secreta de Supabase puesta, todo vive en la base (vale para todas las copias del servidor).
// Sin ella (o si la base no responde) se usa un respaldo en memoria: protege una sola copia. El tope del proveedor
// en su consola es siempre la red final.

interface Cubo {
  n: number;
  expira: number;
}
const cubos = new Map<string, Cubo>();

function consumirEnMemoria(clave: string, max: number, ventanaMs: number): boolean {
  const ahora = Date.now();
  if (cubos.size > 5000) for (const [k, c] of cubos) if (c.expira < ahora) cubos.delete(k);
  const c = cubos.get(clave);
  if (!c || c.expira < ahora) {
    cubos.set(clave, { n: 1, expira: ahora + ventanaMs });
    return true;
  }
  if (c.n >= max) return false;
  c.n += 1;
  return true;
}

/** La IP no se guarda tal cual: se guarda su huella. */
export const huella = (texto: string) => createHash("sha256").update(`${process.env.SUPABASE_SECRET_KEY ?? "respiro"}:${texto}`).digest("hex").slice(0, 32);

/** Cuenta un uso en la ventana; devuelve false si ya se pasó del máximo. Se reserva ANTES de llamar (no después). */
export async function consumirCuota(clave: string, max: number, ventanaMs: number): Promise<boolean> {
  const db = supabaseAdmin();
  if (db) {
    const { data, error } = await db.rpc("consumir_cupo", { p_clave: clave, p_max: max, p_segundos: Math.round(ventanaMs / 1000) });
    if (!error) return data === true;
    console.error(JSON.stringify({ evento: "cupo_sin_base", error: error.message.slice(0, 120) }));
  }
  return consumirEnMemoria(clave, max, ventanaMs);
}

/* ---------- gasto (estimado con los tokens reales de cada respuesta) ---------- */

let dia = { fecha: "", usd: 0 };
let mes = { mes: "", usd: 0 };
const alertado = { dia: "", mes: "" };

function claves() {
  const f = new Date().toISOString().slice(0, 10);
  return { f, m: f.slice(0, 7) };
}
function alDia() {
  const { f, m } = claves();
  if (dia.fecha !== f) dia = { fecha: f, usd: 0 };
  if (mes.mes !== m) mes = { mes: m, usd: 0 };
  return { f, m };
}

export function costeUSD(tokensEntrada: number, tokensSalida: number): number {
  return (tokensEntrada * IA.precioEntradaPorM + tokensSalida * IA.precioSalidaPorM) / 1_000_000;
}

export interface Llamada {
  userId: string | null;
  modo: "onboarding" | "app";
  ok: boolean;
  tokensEntrada: number;
  tokensSalida: number;
  ms: number;
}

/** Apunta cada llamada y su coste (tabla ia_llamadas). Nunca rompe la respuesta si la base falla. */
export async function registrarLlamada(l: Llamada) {
  const usd = costeUSD(l.tokensEntrada, l.tokensSalida);
  alDia();
  dia.usd += usd;
  mes.usd += usd;
  const db = supabaseAdmin();
  if (!db) return;
  const { error } = await db.from("ia_llamadas").insert({
    user_id: l.userId,
    modo: l.modo,
    modelo: IA.modelo,
    ok: l.ok,
    tokens_entrada: l.tokensEntrada,
    tokens_salida: l.tokensSalida,
    usd: Number(usd.toFixed(6)),
    ms: l.ms,
  });
  if (error) console.error(JSON.stringify({ evento: "ia_sin_registro", error: error.message.slice(0, 120) }));
}

/** KILL-SWITCH: si el gasto del día o del mes llegó al tope, se deja de llamar a la IA (la app usa las plantillas). */
export async function dentroDelPresupuesto(): Promise<boolean> {
  const { f, m } = alDia();
  let gastoDia = dia.usd;
  let gastoMes = mes.usd;
  const db = supabaseAdmin();
  if (db) {
    const [d, me] = await Promise.all([db.rpc("gasto_ia", { p_desde: `${f}T00:00:00Z` }), db.rpc("gasto_ia", { p_desde: `${m}-01T00:00:00Z` })]);
    if (!d.error) gastoDia = Math.max(gastoDia, Number(d.data));
    if (!me.error) gastoMes = Math.max(gastoMes, Number(me.data));
  }
  const pasado = gastoDia >= IA.limiteDiarioUSD ? "diario" : gastoMes >= IA.limiteMensualUSD ? "mensual" : null;
  if (!pasado) return true;
  const marca = pasado === "diario" ? "dia" : "mes";
  if (alertado[marca] !== (marca === "dia" ? f : m)) {
    alertado[marca] = marca === "dia" ? f : m;
    console.error(JSON.stringify({ evento: "ai_kill_switch", ventana: pasado }));
  }
  return false;
}
