import type { ReactNode } from "react";
import { SoloCliente } from "@/components/funnel/SoloCliente";
import { ShellApp } from "@/components/app/Shell";

// La app interna comparte un marco permanente (barra de navegación flotante) entre sus secciones.
export default function LayoutApp({ children }: { children: ReactNode }) {
  return (
    <SoloCliente>
      <ShellApp>{children}</ShellApp>
    </SoloCliente>
  );
}
