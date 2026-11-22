// Cliente de la IA para el navegador: llama a /api/partir y SIEMPRE devuelve 3 pasos (si la red o el servidor fallan,
// usa las plantillas locales). Nunca lanza error hacia la pantalla.

import { pasosPara } from "@/lib/pasos";
import { sesionAnonima } from "@/lib/events";

export type RespuestaPasos =
  | { tipo: "pasos"; pasos: string[]; origen: "ia" | "plantilla"; motivo?: string }
  | { tipo: "cuidado"; mensaje: string };

const ESPERA_MAX_MS = 15_000;

/** El día de hoy de la persona (en su zona horaria), para que el servidor cuente "hoy" como ella lo vive. */
function hoyLocal(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export async function pedirPasos({
  tarea,
  variante = 0,
  modo,
  anteriores = [],
}: {
  tarea: string;
  variante?: number;
  modo: "onboarding" | "app";
  anteriores?: string[];
}): Promise<RespuestaPasos> {
  const plantilla = (motivo: string): RespuestaPasos => ({ tipo: "pasos", pasos: pasosPara(tarea, variante).pasos, origen: "plantilla", motivo });
  const control = new AbortController();
  const corte = setTimeout(() => control.abort(), ESPERA_MAX_MS);
  try {
    const r = await fetch("/api/partir", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tarea, variante, modo, sesion: sesionAnonima(), anteriores: anteriores.slice(0, 3), dia: hoyLocal() }),
      signal: control.signal,
    });
    if (!r.ok) return plantilla("servidor");
    const d = (await r.json()) as Partial<{ tipo: string; pasos: unknown; origen: string; motivo: string; mensaje: string }>;
    if (d.tipo === "cuidado" && typeof d.mensaje === "string") return { tipo: "cuidado", mensaje: d.mensaje };
    if (d.tipo === "pasos" && Array.isArray(d.pasos) && d.pasos.length === 3 && d.pasos.every((p) => typeof p === "string" && p.length > 0)) {
      return { tipo: "pasos", pasos: d.pasos as string[], origen: d.origen === "ia" ? "ia" : "plantilla", motivo: d.motivo };
    }
    return plantilla("respuesta");
  } catch {
    return plantilla("red");
  } finally {
    clearTimeout(corte);
  }
}
