import { Suspense } from "react";
import { SoloCliente } from "@/components/funnel/SoloCliente";
import { Tarea } from "./tarea";

// DESGLOSE: una tarea partida en pasos de 2 minutos (el camino de piedras). Se llega desde Hoy: /app/tarea?id=…
export default function AppTarea() {
  return (
    <Suspense fallback={null}>
      <SoloCliente>
        <Tarea />
      </SoloCliente>
    </Suspense>
  );
}
