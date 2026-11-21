import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { SITE, pendiente } from "@/lib/site";

export const metadata: Metadata = { title: "Política de Privacidad — RESPIRO" };

export default function Privacidad() {
  return (
    <LegalPage titulo="Política de Privacidad" actualizado={SITE.ultimaActualizacion}>
      <p>
        RESPIRO es un planificador diario. Esta política explica qué datos tratamos, para qué y con quién los compartimos. Responsable: {pendiente(SITE.responsable)}, {pendiente(SITE.pais)}. Contacto: {pendiente(SITE.emailLegal)}.
      </p>
      <section>
        <h2>Qué datos recogemos</h2>
        <ul>
          <li><strong>Cuenta:</strong> tu correo y los datos básicos para iniciar sesión.</li>
          <li><strong>Lo que escribes en la app:</strong> tus tareas, el nivel de energía que marcas cada día y los pasos que completas.</li>
          <li><strong>Uso:</strong> datos técnicos y de uso para que la app funcione y mejorarla.</li>
          <li><strong>Pago:</strong> el cobro lo procesa Hotmart. RESPIRO no guarda los datos de tu tarjeta.</li>
        </ul>
      </section>
      <section>
        <h2>Para qué los usamos</h2>
        <p>Para darte tu plan del día, partir tareas con IA, guardar tu Sala de espera, avisarte antes de un cobro y atender tu soporte. No vendemos tus datos.</p>
      </section>
      <section>
        <h2>Con quién los compartimos</h2>
        <ul>
          <li><strong>Supabase:</strong> base de datos y acceso a tu cuenta.</li>
          <li><strong>Vercel:</strong> alojamiento de la web.</li>
          <li><strong>Proveedor de IA (por definir):</strong> recibe el texto de la tarea que decides partir en pasos. Puede procesarse fuera de tu país.</li>
          <li><strong>Resend:</strong> envío de correos (por ejemplo, el aviso antes del cobro).</li>
          <li><strong>Hotmart:</strong> pagos y suscripciones.</li>
        </ul>
        <p>Esta lista se actualiza cuando conectemos cada servicio.</p>
      </section>
      <section>
        <h2>Tus tareas y la IA</h2>
        <p>Solo enviamos a la IA la tarea que tú pides desglosar. Te recomendamos no escribir datos muy sensibles (salud, claves, documentos) en tus tareas.</p>
      </section>
      <section>
        <h2>Tus derechos</h2>
        <p>Puedes pedir acceso, corrección o eliminación de tus datos escribiendo a {pendiente(SITE.emailLegal)}. Al eliminar tu cuenta se borran tus tareas y tu historial.</p>
      </section>
      <section>
        <h2>Cambios</h2>
        <p>Si cambiamos esta política de forma importante, te avisaremos por correo. La fecha de arriba muestra la última versión.</p>
      </section>
    </LegalPage>
  );
}
