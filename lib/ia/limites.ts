import "server-only";
import { IA } from "@/lib/ia/configuracion";

// LÍMITES Y FRENO DE GASTO. Versión en memoria: sirve para desarrollo y para una sola instancia.
// ⚠️ En producción (varias instancias) cada una tendría su propio contador: en la Sesión 6 esto pasa a Supabase con
// control atómico (por usuario y por IP) y la tabla ai_calls. El tope del proveedor en su consola es la red final.

interface Cubo {
  n: number;
  expira: number;
}
const cubos = new Map<string, Cubo>();

/** Cuenta un uso en la ventana; devuelve false si ya se pasó del máximo. Reserva ANTES de llamar (no después). */
export function consumirCuota(clave: string, max: number, ventanaMs: number): boolean {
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

/** Devuelve un uso reservado (cuando la llamada ni siquiera salió: p. ej. sin clave o por presupuesto). */
export function devolverCuota(clave: string) {
  const c = cubos.get(clave);
  if (c && c.n > 0) c.n -= 1;
}

/* ---------- gasto acumulado (estimado con los tokens reales de cada respuesta) ---------- */

let dia = { fecha: "", usd: 0 };
let mes = { mes: "", usd: 0 };
const alertado = { dia: "", mes: "" };

function claves() {
  const d = new Date();
  const f = d.toISOString().slice(0, 10);
  return { f, m: f.slice(0, 7) };
}

export function costeUSD(tokensEntrada: number, tokensSalida: number): number {
  return (tokensEntrada * IA.precioEntradaPorM + tokensSalida * IA.precioSalidaPorM) / 1_000_000;
}

export function registrarGasto(usd: number) {
  const { f, m } = claves();
  if (dia.fecha !== f) dia = { fecha: f, usd: 0 };
  if (mes.mes !== m) mes = { mes: m, usd: 0 };
  dia.usd += usd;
  mes.usd += usd;
}

/** KILL-SWITCH: si el gasto del día o del mes llegó al tope, se deja de llamar a la IA (la app usa las plantillas). */
export function dentroDelPresupuesto(): boolean {
  const { f, m } = claves();
  if (dia.fecha !== f) dia = { fecha: f, usd: 0 };
  if (mes.mes !== m) mes = { mes: m, usd: 0 };
  if (dia.usd >= IA.limiteDiarioUSD) {
    if (alertado.dia !== f) {
      alertado.dia = f;
      console.error(JSON.stringify({ evento: "ai_kill_switch", ventana: "diario", gastoUSD: Number(dia.usd.toFixed(4)), tope: IA.limiteDiarioUSD }));
    }
    return false;
  }
  if (mes.usd >= IA.limiteMensualUSD) {
    if (alertado.mes !== m) {
      alertado.mes = m;
      console.error(JSON.stringify({ evento: "ai_kill_switch", ventana: "mensual", gastoUSD: Number(mes.usd.toFixed(4)), tope: IA.limiteMensualUSD }));
    }
    return false;
  }
  return true;
}

export function gastoActual() {
  return { diaUSD: dia.usd, mesUSD: mes.usd };
}
