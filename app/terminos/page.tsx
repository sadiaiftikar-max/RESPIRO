import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { SITE, pendiente } from "@/lib/site";

export const metadata: Metadata = { title: "Términos y Condiciones — RESPIRO" };

export default function Terminos() {
  return (
    <LegalPage titulo="Términos y Condiciones" actualizado={SITE.ultimaActualizacion}>
      <p>Al usar RESPIRO aceptas estos términos. Servicio ofrecido por {pendiente(SITE.responsable)} ({pendiente(SITE.pais)}).</p>
      <section>
        <h2>Qué es RESPIRO</h2>
        <p>Un planificador diario que te propone hasta 3 tareas según tu energía, parte tareas con IA y guarda lo pendiente en una Sala de espera. Es una herramienta de organización personal.</p>
      </section>
      <section>
        <h2>Lo que RESPIRO no es</h2>
        <p>RESPIRO no es un servicio médico, psicológico ni de salud mental, y no trata ansiedad, TDAH ni ninguna condición. Los pasos que sugiere la IA son orientación y pueden ser incorrectos o incompletos: tú decides qué hacer.</p>
      </section>
      <section>
        <h2>Cuenta, plan y pagos</h2>
        <ul>
          <li>El acceso se contrata como suscripción mensual o anual, con 7 días de prueba gratis, a través de Hotmart.</li>
          <li>La suscripción se renueva automáticamente. Puedes cancelar antes de cada cobro desde tu portal de comprador de Hotmart.</li>
          <li>Reembolsos: ver la Política de Reembolsos.</li>
        </ul>
      </section>
      <section>
        <h2>Uso aceptable</h2>
        <p>No uses RESPIRO para actividades ilegales ni para intentar vulnerar el servicio. Podemos suspender cuentas que incumplan estos términos. Debes ser mayor de 18 años.</p>
      </section>
      <section>
        <h2>Limitación de responsabilidad</h2>
        <p>RESPIRO se ofrece tal cual. No garantizamos resultados concretos de productividad. En la medida que permita la ley, no respondemos por pérdidas derivadas del uso de la app o de las sugerencias de la IA.</p>
      </section>
      <section>
        <h2>Ley aplicable</h2>
        <p>Estos términos se rigen por las leyes de {pendiente(SITE.pais)}. Contacto: {pendiente(SITE.emailLegal)}.</p>
      </section>
    </LegalPage>
  );
}
