import { Suspense } from "react";
import { Contenido } from "./contenido";

// Marcador de posición: el onboarding real se construye en la Sesión 4.
export default function Onboarding() {
  return (
    <Suspense fallback={null}>
      <Contenido />
    </Suspense>
  );
}
