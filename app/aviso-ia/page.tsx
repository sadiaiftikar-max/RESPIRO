import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Aviso sobre la IA — RESPIRO" };

export default function AvisoIA() {
  return (
    <LegalPage titulo="Aviso sobre la IA" actualizado={SITE.ultimaActualizacion}>
      <p>RESPIRO usa inteligencia artificial para partir una tarea en pasos pequeños de unos 2 minutos.</p>
      <section>
        <h2>Es orientación, no consejo profesional</h2>
        <p>Los pasos que sugiere la IA son una ayuda para empezar. Pueden ser incorrectos o incompletos. No son consejo médico, legal, financiero ni psicológico. Revisa lo que te propone y decide tú.</p>
      </section>
      <section>
        <h2>Qué se envía a la IA</h2>
        <p>Solo el texto de la tarea que decides partir. Evita escribir datos muy sensibles en tus tareas. El procesamiento puede hacerse fuera de tu país.</p>
      </section>
      <section>
        <h2>Si no te sirve</h2>
        <p>Puedes pedir otros pasos con un toque o ignorar la sugerencia. Nada cambia en tu plan si no la usas.</p>
      </section>
    </LegalPage>
  );
}
