import { SoloCliente } from "@/components/funnel/SoloCliente";
import { Hoy } from "./hoy";

// HOY (M0 de 56): el ritual diario. Una misión: completar el día de hoy según tu energía.
export default function AppHoy() {
  return (
    <SoloCliente>
      <Hoy />
    </SoloCliente>
  );
}
