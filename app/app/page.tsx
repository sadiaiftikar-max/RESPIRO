import Link from "next/link";

// Marcador de posición: la app interna (Hoy, Sala de espera, Semana, Perfil) se construye en la Sesión 5.
export default function AppInterna() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center text-[var(--text-primary)] [font-family:var(--font-body)]">
      <h1 className="text-balance text-4xl font-bold [font-family:var(--font-display)]">
        Tu app llega en la <span className="text-[var(--accent)]">próxima etapa</span>
      </h1>
      <p className="max-w-sm text-lg text-[var(--text-secondary)]">Aquí vivirán tu día, tu Sala de espera y tu semana.</p>
      <Link href="/" className="inline-flex min-h-11 items-center text-lg underline underline-offset-4">
        Volver al inicio
      </Link>
    </main>
  );
}
