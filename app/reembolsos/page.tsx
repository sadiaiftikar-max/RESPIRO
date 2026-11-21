import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { SITE, pendiente } from "@/lib/site";

export const metadata: Metadata = { title: "Política de Reembolsos — RESPIRO" };

export default function Reembolsos() {
  return (
    <LegalPage titulo="Política de Reembolsos" actualizado={SITE.ultimaActualizacion}>
      <p>Los pagos de RESPIRO se procesan con Hotmart, que aplica su propio derecho de reembolso. Esta política no puede ofrecer menos que lo que Hotmart garantiza.</p>
      <section>
        <h2>Prueba gratis</h2>
        <p>Tienes 7 días de prueba gratis. Si cancelas antes de que termine, no se te cobra. Te avisamos antes del primer cobro.</p>
      </section>
      <section>
        <h2>Garantía de 7 días</h2>
        <p>Cuentas con la garantía de 7 días de Hotmart. Dentro de ese plazo puedes pedir la devolución de tu pago.</p>
      </section>
      <section>
        <h2>Cómo pedir un reembolso</h2>
        <p>Escribe a {pendiente(SITE.emailLegal)} o solicítalo desde tu portal de comprador de Hotmart. El plazo y las condiciones exactas se confirman con la configuración final del producto en Hotmart: [pendiente de confirmar].</p>
      </section>
      <section>
        <h2>Cómo cancelar</h2>
        <p>Puedes cancelar cuando quieras desde tu cuenta en RESPIRO (Ajustes) o desde el portal de comprador de Hotmart. La cancelación detiene los cobros futuros.</p>
      </section>
    </LegalPage>
  );
}
