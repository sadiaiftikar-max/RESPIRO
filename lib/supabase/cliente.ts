// Cliente de Supabase para el NAVEGADOR. Usa la clave "publishable", pensada para estar a la vista: lo que protege
// los datos son las reglas RLS de la base (cada persona solo ve lo suyo), no esconder esta clave.
import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/lib/supabase/tipos";

let cliente: ReturnType<typeof createBrowserClient<Database>> | null = null;

export function supabaseNavegador() {
  cliente ??= createBrowserClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
  return cliente;
}
