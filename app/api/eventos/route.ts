import { z } from "zod";
import { consumirCuota, huella } from "@/lib/ia/limites";
import { EVENTOS } from "@/lib/nombres-eventos";
import { supabaseAdmin } from "@/lib/supabase/admin";

// POST /api/eventos — guarda un paso del embudo (sin datos personales: sesión anónima y pocas etiquetas cortas).
// Responde siempre 204: la medición nunca afecta a la persona. Sin la clave secreta de la base, no guarda nada.
const Entrada = z.object({
  evento: z.enum(EVENTOS),
  sesion: z.string().regex(/^s_[a-z0-9_]{3,60}$/),
  datos: z.record(z.string().max(24), z.union([z.string().max(60), z.number(), z.boolean(), z.null()])).default({}),
  qa: z.boolean().default(false),
});
const HECHO = () => new Response(null, { status: 204 });

export async function POST(req: Request) {
  const db = supabaseAdmin();
  if (!db) return HECHO();
  const texto = await req.text().catch(() => "");
  if (!texto || texto.length > 2000) return HECHO();
  let cuerpo: unknown;
  try {
    cuerpo = JSON.parse(texto);
  } catch {
    return HECHO();
  }
  const v = Entrada.safeParse(cuerpo);
  if (!v.success || Object.keys(v.data.datos).length > 8) return HECHO();
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!(await consumirCuota(`ev:${huella(ip)}`, 300, 60 * 60 * 1000))) return HECHO();
  const { error } = await db.from("eventos").insert(v.data);
  if (error) console.error(JSON.stringify({ evento: "medicion_sin_guardar", error: error.message.slice(0, 120) }));
  return HECHO();
}
