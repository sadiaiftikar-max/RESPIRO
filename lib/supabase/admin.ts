import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Cliente con la clave SECRETA (salta las reglas RLS): SOLO en el servidor, solo para límites, registro de gasto y medición.
// La clave la pone el dueño en las variables de entorno (SUPABASE_SECRET_KEY); nunca lleva el prefijo NEXT_PUBLIC_.
// Si todavía no está puesta, devuelve null y quien llama usa el respaldo en memoria.
let cliente: SupabaseClient | null = null;

export function supabaseAdmin(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clave = process.env.SUPABASE_SECRET_KEY;
  if (!url || !clave) return null;
  cliente ??= createClient(url, clave, { auth: { persistSession: false, autoRefreshToken: false } });
  return cliente;
}
