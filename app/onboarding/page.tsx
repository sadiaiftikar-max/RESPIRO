import { Suspense } from "react";
import { SoloCliente } from "@/components/funnel/SoloCliente";
import { Contenido } from "./contenido";

// Marcador de posición: el onboarding real se construye en la Sesión 4.
export default function Onboarding() {
  return (
    <Suspense fallback={null}>
      <SoloCliente>
        <Contenido />
      </SoloCliente>
    </Suspense>
  );
}
