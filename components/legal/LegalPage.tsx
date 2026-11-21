import type { ReactNode } from "react";
import Link from "next/link";

export function LegalPage({ titulo, actualizado, children }: { titulo: string; actualizado: string; children: ReactNode }) {
  return (
    <main className="min-h-dvh bg-[var(--bg)] text-[var(--text-primary)] [font-family:var(--font-body)]">
      <div className="mx-auto max-w-2xl px-4 py-8 sm:py-16">
        <Link href="/" className="inline-flex min-h-11 items-center text-sm text-[var(--text-secondary)] underline-offset-4 hover:underline">
          ← Volver a RESPIRO
        </Link>
        <p className="mt-6 rounded-[var(--radius-button)] border border-[var(--accent)] bg-[var(--chip-bg)] px-4 py-3 text-sm leading-snug text-[var(--text-secondary)]">
          Borrador en revisión: este texto aún no es la versión final. Faltan los datos del responsable y la revisión legal.
        </p>
        <h1 className="mt-6 text-balance text-3xl font-bold leading-tight [font-family:var(--font-display)]">{titulo}</h1>
        <p className="mt-2 text-sm text-[var(--text-tertiary)]">Última actualización: {actualizado}</p>
        <div className="mt-8 flex flex-col gap-6 text-base leading-relaxed text-[var(--text-secondary)] [&_h2]:mt-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-[var(--text-primary)] [&_h2]:[font-family:var(--font-display)] [&_li]:ml-6 [&_li]:list-disc [&_strong]:text-[var(--text-primary)]">
          {children}
        </div>
      </div>
    </main>
  );
}
