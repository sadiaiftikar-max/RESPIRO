"use client";

// Si una pantalla falla, la persona ve esto en vez de una pantalla rota (I12). No se muestra el detalle técnico.
import { useEffect } from "react";
import Link from "next/link";
import { Nube } from "@/components/landing/Ilustraciones";

export default function PantallaDeError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-4 px-6 text-center text-[var(--text-primary)] [font-family:var(--font-body)]">
      <Nube />
      <h1 className="text-balance text-3xl font-bold leading-tight [font-family:var(--font-display)]">Algo no salió bien</h1>
      <p role="alert" className="text-xl leading-snug text-[var(--text-secondary)]">No es culpa tuya. Vuelve a intentarlo; lo que guardaste sigue ahí.</p>
      <button type="button" onClick={() => retry()} className="mt-4 flex h-14 w-full items-center justify-center rounded-[var(--radius-pill)] bg-[var(--accent)] px-6 text-2xl font-semibold text-[var(--bg)] shadow-[var(--shadow-float),var(--brillo-boton)]">
        Volver a intentarlo
      </button>
      <Link href="/" className="flex min-h-11 items-center text-lg text-[var(--text-secondary)] underline underline-offset-4">
        Volver al inicio
      </Link>
    </main>
  );
}
