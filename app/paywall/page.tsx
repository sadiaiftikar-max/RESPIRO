import type { Metadata } from "next";
import { Suspense } from "react";
import { SoloCliente } from "@/components/funnel/SoloCliente";
import { Contenido } from "./contenido";

export const metadata: Metadata = { title: "Tu primer día — RESPIRO" };

export default function Paywall() {
  return (
    <Suspense fallback={null}>
      <SoloCliente>
        <Contenido />
      </SoloCliente>
    </Suspense>
  );
}
