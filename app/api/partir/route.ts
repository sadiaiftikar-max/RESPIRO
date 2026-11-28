import { z } from "zod";
import { IA } from "@/lib/ia/configuracion";
import { limpiar, MENSAJE_CUIDADO, suenaACrisis } from "@/lib/ia/guardias";
import { consumirCuota, costeUSD, dentroDelPresupuesto, huella, registrarLlamada } from "@/lib/ia/limites";
import { ErrorIA, partirConIA } from "@/lib/ia/partir";
import { pasosPara } from "@/lib/pasos";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { supabaseServidor } from "@/lib/supabase/servidor";

// POST /api/partir — el servidor (BFF) que parte una tarea en 3 pasos con IA real.
// La clave NUNCA sale de aquí. Pase lo que pase (sin clave, sin cupo, sin presupuesto, error del proveedor) la respuesta
// siempre trae 3 pasos: si la IA no puede, salen las plantillas de siempre y la app no se rompe.
//  - Dentro de la app: solo con sesión iniciada; el tope diario por persona lo cuenta la base de datos (atómico).
//  - En el recorrido de inicio (sin cuenta): cuotas por sesión y por IP (en la base si está la clave secreta).

const Entrada = z.object({
  tarea: z.string().min(3).max(200),
  variante: z.number().int().min(0).max(50).default(0),
  modo: z.enum(["onboarding", "app"]),
  sesion: z.string().regex(/^s_[a-z0-9_]{6,60}$/),
  anteriores: z.array(z.string().max(160)).max(3).default([]),
  dia: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(), // el día de la persona (para contar "hoy" en su zona horaria)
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
  const cuidado = () => Response.json({ tipo: "cuidado", mensaje: MENSAJE_CUIDADO }, { headers: CABECERAS });
  if (suenaACrisis(tarea)) return cuidado();

  const respaldo = (motivo: string) =>
    Response.json({ tipo: "pasos", pasos: pasosPara(tarea, variante).pasos, origen: "plantilla", motivo }, { headers: CABECERAS });

  if (!IA.tieneClave()) return respaldo("sin_clave");

  // La llamada a la IA (la comparten los dos caminos). Nunca se devuelve el detalle del error al navegador: queda en el registro.
  const llamarIA = async (userId: string | null, siFalla?: () => PromiseLike<unknown>) => {
    const t0 = Date.now();
    try {
      const r = await partirConIA(tarea, modo === "app" ? v.data.anteriores.map((p) => limpiar(p)) : []);
      const ms = Date.now() - t0;
      await registrarLlamada({ userId, modo, ok: true, tokensEntrada: r.tokensEntrada, tokensSalida: r.tokensSalida, ms });
      console.info(JSON.stringify({ evento: "ai_call", ok: true, modelo: IA.modelo, modo, tokensEntrada: r.tokensEntrada, tokensSalida: r.tokensSalida, usd: Number(costeUSD(r.tokensEntrada, r.tokensSalida).toFixed(6)), intentos: r.intentos, ms }));
      if (r.cuidado) return cuidado();
      return Response.json({ tipo: "pasos", pasos: r.pasos, origen: "ia" }, { headers: CABECERAS });
    } catch (e) {
      const ms = Date.now() - t0;
      const gastado = e instanceof ErrorIA ? e : { tokensEntrada: 0, tokensSalida: 0 };
      await registrarLlamada({ userId, modo, ok: false, tokensEntrada: gastado.tokensEntrada, tokensSalida: gastado.tokensSalida, ms });
      if (siFalla) await siFalla();
      console.error(JSON.stringify({ evento: "ai_call", ok: false, modelo: IA.modelo, modo, error: e instanceof Error ? e.message.slice(0, 200) : "desconocido", ms }));
      return respaldo("error");
    }
  };

  // Dentro de la app: solo personas con cuenta. La partida se reserva en la base de datos (atómico, tope diario por persona).
  if (modo === "app") {
    const sb = await supabaseServidor();
    const { data: autenticado } = await sb.auth.getUser().catch(() => ({ data: { user: null } }));
    const persona = autenticado.user;
    if (!persona) return respaldo("sin_sesion");
    // Freno de gasto (kill-switch) antes de gastar la partida de la persona.
    if (!(await dentroDelPresupuesto())) return respaldo("presupuesto");
    const fecha = v.data.dia ?? new Date().toISOString().slice(0, 10);
    const { data: n, error } = await sb.rpc("reservar_ia", { p_dia: fecha });
    if (error) return respaldo("error");
    if (n === null || n < 0) return respaldo("limite");
    // si la IA falla, la partida se devuelve (solo el servidor puede hacerlo)
    return llamarIA(persona.id, async () => supabaseAdmin()?.rpc("devolver_ia", { p_user: persona.id, p_dia: fecha }));
  }

  // Recorrido de inicio (sin cuenta): cuotas por sesión e IP, reservadas ANTES de llamar.
  if (!(await dentroDelPresupuesto())) return respaldo("presupuesto");
  if (!(await consumirCuota(`ob:ip:${huella(ipDe(req))}`, IA.cuotaOnboardingPorIpHora, HORA))) return respaldo("limite");
  if (!(await consumirCuota(`ob:s:${sesion}`, IA.cuotaOnboardingPorSesion, DIA))) return respaldo("limite");
  return llamarIA(null);
}
