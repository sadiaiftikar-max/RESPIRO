"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { MotionConfig } from "motion/react";

const sinSuscripcion = () => () => {};

function Esqueleto() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 pt-20" aria-busy="true" aria-label="Cargando">
      <div className="h-10 w-3/4 rounded-[var(--radius-button)] bg-[var(--surface-2)]" />
      <div className="h-5 w-1/2 rounded-[var(--radius-button)] bg-[var(--surface-2)]" />
      <div className="mt-4 h-16 rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
      <div className="h-16 rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
      <div className="h-16 rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
    </div>
  );
}

/** Renderiza a sus hijos solo en el navegador: el funnel lee localStorage y fechas de hoy,
 *  que no existen en el servidor (evita desajustes de hidratación sin setState en efectos).
 *  También respeta "reducir movimiento" del sistema en todas las animaciones del funnel. */
export function SoloCliente({ children }: { children: ReactNode }) {
  const enCliente = useSyncExternalStore(
    sinSuscripcion,
    () => true,
    () => false,
  );
  // Mientras llega el código, la forma de la pantalla (nunca un blanco).
  return enCliente ? <MotionConfig reducedMotion="user">{children}</MotionConfig> : <Esqueleto />;
}
