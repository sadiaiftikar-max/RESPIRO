"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

// Lee el plan elegido en la landing (?plan=anual|mensual) para no perder la elección.
export function Contenido() {
  const plan = useSearchParams().get("plan");
  const planElegido = plan === "anual" || plan === "mensual" ? plan : null;
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[var(--bg)] px-6 text-center text-[var(--text-primary)] [font-family:var(--font-body)]">
      <h1 className="text-3xl font-bold [font-family:var(--font-display)]">
        Estamos preparando tu <span className="text-[var(--accent)]">primer día</span>
      </h1>
      <p className="max-w-sm text-base text-[var(--text-secondary)]">Esta parte de RESPIRO aún no está lista. Vuelve pronto.</p>
      {planElegido && <p className="text-sm text-[var(--text-tertiary)]">Plan elegido: {planElegido}</p>}
      <Link href="/" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">
        Volver al inicio
      </Link>
    </main>
  );
}
