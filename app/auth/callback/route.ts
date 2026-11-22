import { NextResponse } from "next/server";
import { supabaseServidor } from "@/lib/supabase/servidor";

// Aquí aterriza el enlace del correo. Cambia el código de un solo uso por una sesión y lleva a la app.
// Si el enlace se abrió en otro navegador (donde no empezó el acceso) no se puede completar: se pide usar el código del correo.
export async function GET(req: Request) {
  const { searchParams, origin } = new URL(req.url);
  const code = searchParams.get("code");
  if (code) {
    const sb = await supabaseServidor();
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}/app`, { headers: { "Cache-Control": "no-store" } });
  }
  return NextResponse.redirect(`${origin}/entrar?error=enlace`, { headers: { "Cache-Control": "no-store" } });
}
