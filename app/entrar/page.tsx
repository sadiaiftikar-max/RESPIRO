import type { Metadata } from "next";
import { Suspense } from "react";
import { SoloCliente } from "@/components/funnel/SoloCliente";
import { Contenido } from "./contenido";

export const metadata: Metadata = { title: "Entra a tu primer día — RESPIRO" };

export default function Entrar() {
  return (
    <Suspense fallback={null}>
      <SoloCliente>
        <Contenido />
      </SoloCliente>
    </Suspense>
  );
}
