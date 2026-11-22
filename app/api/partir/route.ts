import { z } from "zod";
import { IA } from "@/lib/ia/configuracion";
import { limpiar, MENSAJE_CUIDADO, suenaACrisis } from "@/lib/ia/guardias";
import { consumirCuota, costeUSD, dentroDelPresupuesto, devolverCuota, registrarGasto } from "@/lib/ia/limites";
import { partirConIA } from "@/lib/ia/partir";
import { pasosPara } from "@/lib/pasos";

// POST /api/partir — el servidor (BFF) que parte una tarea en 3 pasos con IA real.
// La clave NUNCA sale de aquí. Pase lo que pase (sin clave, sin cupo, sin presupuesto, error del proveedor) la respuesta
// siempre trae 3 pasos: si la IA no puede, salen las plantillas de siempre y la app no se rompe.

const Entrada = z.object({
  tarea: z.string().min(3).max(200),
  variante: z.number().int().min(0).max(50).default(0),
  modo: z.enum(["onboarding", "app"]),
  sesion: z.string().regex(/^s_[a-z0-9_]{6,60}$/),
  anteriores: z.array(z.string().max(160)).max(3).default([]),
});

const CABECERAS = { "Cache-Control": "no-store" };
const HORA = 60 * 60 * 1000;
const DIA = 24 * HORA;

function ipDe(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
}

export async function POST(req: Request) {
  const cuerpo = await req.json().catch(() => null);
  const v = Entrada.safeParse(cuerpo);
  if (!v.success) return Response.json({ tipo: "error", error: "entrada_invalida" }, { status: 400, headers: CABECERAS });

  const { variante, modo, sesion } = v.data;
  const tarea = limpiar(v.data.tarea);
  if (tarea.length < 3) return Response.json({ tipo: "error", error: "entrada_invalida" }, { status: 400, headers: CABECERAS });

  // Cuidado antes que nada: si suena a daño personal no se parte como tarea.
  if (suenaACrisis(tarea)) return Response.json({ tipo: "cuidado", mensaje: MENSAJE_CUIDADO }, { headers: CABECERAS });

  const respaldo = (motivo: string) =>
    Response.json({ tipo: "pasos", pasos: pasosPara(tarea, variante).pasos, origen: "plantilla", motivo }, { headers: CABECERAS });

  if (!IA.tieneClave()) return respaldo("sin_clave");

  // Cuotas: se reservan ANTES de llamar. Anónimo (onboarding) = más estricto.
  const ip = ipDe(req);
  const clavesCuota =
    modo === "onboarding"
      ? [
          { k: `ob:s:${sesion}`, max: IA.cuotaOnboardingPorSesion, ventana: DIA },
          { k: `ob:ip:${ip}`, max: IA.cuotaOnboardingPorIpHora, ventana: HORA },
        ]
      : [
          { k: `app:s:${sesion}`, max: IA.cuotaAppPorSesionDia, ventana: DIA },
          { k: `app:ip:${ip}`, max: IA.cuotaAppPorIpDia, ventana: DIA },
        ];
  const reservadas: string[] = [];
  for (const c of clavesCuota) {
    if (!consumirCuota(c.k, c.max, c.ventana)) {
      reservadas.forEach(devolverCuota);
      return respaldo("limite");
    }
    reservadas.push(c.k);
  }

  // Freno de gasto (kill-switch): si el día o el mes llegaron al tope, no se llama a la IA.
  if (!dentroDelPresupuesto()) {
    reservadas.forEach(devolverCuota);
    return respaldo("presupuesto");
  }

  const t0 = Date.now();
  try {
    const r = await partirConIA(tarea, modo === "app" ? v.data.anteriores.map((p) => limpiar(p)) : []);
    const usd = costeUSD(r.tokensEntrada, r.tokensSalida);
    registrarGasto(usd);
    console.info(JSON.stringify({ evento: "ai_call", ok: true, modelo: IA.modelo, modo, tokensEntrada: r.tokensEntrada, tokensSalida: r.tokensSalida, usd: Number(usd.toFixed(6)), intentos: r.intentos, ms: Date.now() - t0 }));
    return Response.json({ tipo: "pasos", pasos: r.pasos, origen: "ia" }, { headers: CABECERAS });
  } catch (e) {
    // Nunca se devuelve el detalle del error al navegador; queda en el registro del servidor.
    console.error(JSON.stringify({ evento: "ai_call", ok: false, modelo: IA.modelo, modo, error: e instanceof Error ? e.message.slice(0, 200) : "desconocido", ms: Date.now() - t0 }));
    return respaldo("error");
  }
}
