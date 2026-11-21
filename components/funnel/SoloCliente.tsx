"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const sinSuscripcion = () => () => {};

/** Renderiza a sus hijos solo en el navegador: el funnel lee localStorage y fechas de hoy,
 *  que no existen en el servidor (evita desajustes de hidratación sin setState en efectos). */
export function SoloCliente({ children }: { children: ReactNode }) {
  const enCliente = useSyncExternalStore(
    sinSuscripcion,
    () => true,
    () => false,
  );
  return enCliente ? <>{children}</> : null;
}
