"use client";

// Piezas compartidas de la app interna: contenido de pantalla (con su botón principal flotante), cabecera, avisos con "Deshacer".
// El marco y la barra de navegación viven en Shell.tsx (layout permanente).

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { animate, motion, useReducedMotion } from "motion/react";
import { Isotipo } from "@/components/brand/Isotipo";
import { usePieSlot } from "@/components/app/Shell";

export type Seccion = "hoy" | "espera" | "semana" | "perfil";

/** Contenido de una pantalla de la app. El botón principal y los avisos flotan sobre la barra de navegación. */
export function AppMarco({ children, cta, aviso }: { activa?: Seccion; children: ReactNode; cta?: ReactNode; aviso?: ReactNode }) {
  const ranura = usePieSlot();
  return (
    <>
      <div className="flex flex-1 flex-col">{children}</div>
      {ranura && (aviso || cta) ? createPortal(<>{aviso}{cta}</>, ranura) : null}
    </>
  );
}

/** Cabecera: marca pequeña y un dato a la derecha; la fecha real va debajo, completa (nunca cortada). */
export function Cabecera({ fecha, dato, derecha }: { fecha: string; dato?: string; derecha?: ReactNode }) {
  return (
    <header className="pt-2">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-[var(--accent)]">
          <Isotipo alto={22} /> RESPIRO
        </p>
        {derecha}
      </div>
      <p className="text-base text-[var(--text-secondary)]">
        {fecha}
        {dato && <span className="block text-base">{dato}</span>}
      </p>
    </header>
  );
}

/** Número que cuenta desde cero al aparecer (y desde el anterior cuando cambia). */
export function Conteo({ valor }: { valor: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const anterior = useRef(0);
  const reducir = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reducir) {
      el.textContent = String(valor);
      return;
    }
    const control = animate(anterior.current, valor, { duration: 0.5, ease: "easeOut", onUpdate: (v) => (el.textContent = String(Math.round(v))) });
    anterior.current = valor;
    return () => control.stop();
  }, [valor, reducir]);
  return (
    <span ref={ref} className="tabular-nums">
      {valor}
    </span>
  );
}

/** Aviso breve sobre la navegación, con acción de deshacer (las acciones reversibles se pueden deshacer). */
export function AvisoDeshacer({ texto, onDeshacer }: { texto: string; onDeshacer?: () => void }) {
  return (
    <motion.div role="status" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="flex min-h-14 items-center justify-between gap-3 rounded-3xl bg-[var(--text-primary)] px-5 py-2 text-lg text-[var(--bg)] shadow-[var(--shadow-float)]">
      <span className="leading-snug">{texto}</span>
      {onDeshacer && (
        <button type="button" onClick={onDeshacer} className="min-h-11 shrink-0 px-2 text-lg font-semibold underline underline-offset-4 [touch-action:manipulation]">
          Deshacer
        </button>
      )}
    </motion.div>
  );
}

/** Esqueleto con la forma del contenido (nunca un spinner). */
export function EsqueletoApp() {
  return (
    <AppMarco>
      <div className="flex flex-col gap-4 pt-4" aria-busy="true" aria-label="Cargando tu día">
        <div className="h-14 w-2/3 rounded-[var(--radius-button)] bg-[var(--surface-2)]" />
        <div className="mx-auto size-48 rounded-full bg-[var(--surface-2)]" />
        <div className="h-16 rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
        <div className="h-16 rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
      </div>
    </AppMarco>
  );
}
