import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/lib/supabase/tipos";

/** Cliente de Supabase para el SERVIDOR: actúa con la sesión de la persona (cookies), nunca con una clave maestra. */
export async function supabaseServidor() {
  const jar = await cookies();
  return createServerClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (lista) => {
        try {
          lista.forEach(({ name, value, options }) => jar.set(name, value, options));
        } catch {
          // desde un componente de servidor las cookies son de solo lectura: no pasa nada, la sesión se renueva en el navegador
        }
      },
    },
  });
}
