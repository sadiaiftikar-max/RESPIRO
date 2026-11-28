import type { Metadata } from "next";
import Link from "next/link";
import { Nube } from "@/components/landing/Ilustraciones";

export const metadata: Metadata = { title: "No encontré esa página — RESPIRO" };

export default function NoEncontrada() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-4 px-6 text-center text-[var(--text-primary)] [font-family:var(--font-body)]">
      <Nube />
      <h1 className="text-balance text-3xl font-bold leading-tight [font-family:var(--font-display)]">No encontré esa página</h1>
      <p className="text-xl leading-snug text-[var(--text-secondary)]">Puede que el enlace esté incompleto. Tu día sigue donde lo dejaste.</p>
      <Link href="/app" className="mt-4 flex h-14 w-full items-center justify-center rounded-[var(--radius-pill)] bg-[var(--accent)] px-6 text-2xl font-semibold text-[var(--bg)] shadow-[var(--shadow-float),var(--brillo-boton)]">
        Ir a mi día
      </Link>
      <Link href="/" className="flex min-h-11 items-center text-lg text-[var(--text-secondary)] underline underline-offset-4">
        Volver al inicio
      </Link>
    </main>
  );
}
