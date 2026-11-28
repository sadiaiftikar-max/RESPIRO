import type { ReactNode } from "react";
import { SoloCliente } from "@/components/funnel/SoloCliente";
import { ShellApp } from "@/components/app/Shell";

// La app se dibuja entera en el navegador (lee la cuenta y el día): no se valida navegación instantánea en el servidor.
export const instant = false;

// La app interna comparte un marco permanente (barra de navegación flotante) entre sus secciones.
export default function LayoutApp({ children }: { children: ReactNode }) {
  return (
    <SoloCliente>
      <ShellApp>{children}</ShellApp>
    </SoloCliente>
  );
}
