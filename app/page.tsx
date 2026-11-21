"use client";

// Landing de RESPIRO — 10 secciones canónicas (19), copy de docs/copy/landing.md (marcado y trazado a FICHA-AVATAR.md).
// Modelo 2 (onboarding-first, 02C): todos los CTAs llevan a /onboarding con el mismo verbo.

import Image from "next/image";
import {
  Archive,
  BatteryLow,
  BatteryMedium,
  CircleCheck,
  CloudRain,
  CreditCard,
  Eraser,
  Footprints,
  Frown,
  Gift,
  Hourglass,
  Inbox,
  Leaf,
  ListChecks,
  ListPlus,
  Moon,
  NotebookPen,
  Repeat,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Timer,
} from "lucide-react";
import { Hero } from "@/components/landing/Hero";
import { Problema } from "@/components/landing/Problema";
import { Agitacion } from "@/components/landing/Agitacion";
import { Solucion } from "@/components/landing/Solucion";
import { AppPorDentro } from "@/components/landing/AppPorDentro";
import { Oferta } from "@/components/landing/Oferta";
import { Garantia } from "@/components/landing/Garantia";
import { Faq } from "@/components/landing/Faq";
import { CtaFinal } from "@/components/landing/CtaFinal";
import { FooterLegal } from "@/components/landing/FooterLegal";
import { StickyCtaMobile } from "@/components/landing/ui";
import { Amanecer, Atardecer } from "@/components/landing/Ilustraciones";
import { Resultados } from "@/components/landing/Resultados";
import { CtaBand } from "@/components/landing/CtaBand";

const CTA_HREF = "/onboarding";
const CTA_ANUAL = "/onboarding?plan=anual";
const CTA_MENSUAL = "/onboarding?plan=mensual";
const CTA_LABEL = "Crear mi primer día sin rojo";

function Confianza() {
  const items = [
    { icon: Gift, texto: "7 días gratis" },
    { icon: CircleCheck, texto: "Cancelas cuando quieras" },
    { icon: ShieldCheck, texto: "Garantía de 7 días" },
  ];
  return (
    <ul className="mt-1 flex flex-wrap justify-center gap-x-4 gap-y-2">
      {items.map(({ icon: Icono, texto }) => (
        <li key={texto} className="flex items-center gap-1.5 text-[13px] font-medium text-[var(--text-secondary)]">
          <Icono size={16} strokeWidth={2} color="var(--accent)" aria-hidden="true" />
          {texto}
        </li>
      ))}
    </ul>
  );
}

function Captura({ src, alt }: { src: string; alt: string }) {
  return <Image src={src} alt={alt} width={360} height={740} priority className="h-auto w-full max-w-xs" />;
}

export default function Landing() {
  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text-primary)] [font-family:var(--font-body)]">
      <Hero
        appName="RESPIRO"
        logo={<Leaf aria-hidden="true" size={24} strokeWidth={2} color="var(--accent)" />}
        h1Marked="Tu día en [acento]3 tareas[/acento] y cero rojo"
        subtitleMarked="Dinos tu energía: RESPIRO elige 3 tareas y la [b]Amnistía Diaria[/b] guarda el resto."
        ctaLabel={CTA_LABEL}
        ctaHref={CTA_HREF}
        socialProof={<Confianza />}
        visual={<Captura src="/app/hoy.png" alt="Pantalla Hoy de RESPIRO con el círculo de energía en Media y tres tareas para el día" />}
      />

      <Problema
        titulo="¿Te suena?"
        preguntas={[
          { icon: Inbox, textoMarked: "¿Abres tu lista y ves [b]decenas de pendientes en rojo[/b]?" },
          { icon: Smartphone, textoMarked: "¿Cierras la app y terminas [b]haciendo scroll[/b] para no pensar?" },
          { icon: Hourglass, textoMarked: "¿Te quedas una hora mirando una tarea [b]sin saber por dónde empezar[/b]?" },
          { icon: BatteryLow, textoMarked: "¿Terminas el día con la cabeza colapsada y [b]cargando culpa[/b]?" },
        ]}
      />

      <Agitacion
        iconos={[ListPlus, CloudRain, Repeat, Frown]}
        frases={[
          "Cada día que falla, la lista crece y [acento]el rojo también[/acento].",
          "Lo que no hiciste ayer se vuelve culpa hoy, y [b]la culpa paraliza[/b].",
          "Ya probaste otra lista, otro método, otra app y [b]los abandonaste[/b].",
          "No te falta fuerza de voluntad: [acento]te sobra castigo[/acento] en la pantalla.",
        ]}
      />

      <Solucion
        ilustracion={<Amanecer />}
        tituloMarked="Un día que cabe en tu [acento]energía real[/acento]"
        mecanismo="La Amnistía Diaria"
        bigIdeaMarked="No procrastinas por falta de ganas: te frena una lista que crece en rojo. La Amnistía Diaria [b]cierra cada día en paz[/b]."
        pasos={[
          { icon: BatteryMedium, titulo: "Dinos tu energía", detalle: "Baja, media o alta: un toque y listo." },
          { icon: ListChecks, titulo: "Haces solo tres cosas", detalle: "Si algo te bloquea, la IA lo parte en pasos de 2 minutos." },
          { icon: Moon, titulo: "Cierras sin culpa", detalle: "Lo pendiente descansa en tu Sala de espera. Nada se pierde." },
        ]}
        antesDespues={{
          labelAntes: "Antes",
          antes: "35 pendientes en rojo y una lista que nunca se acorta.",
          labelDespues: "Después",
          despues: "3 cosas que caben en tu energía y una pizarra limpia mañana.",
        }}
      />

      <Resultados
        tituloMarked="Esto es lo que vas a [acento]conseguir[/acento]"
        resultados={[
          { icon: Eraser, titulo: "Empezar cada día en limpio", detalleMarked: "Lo de ayer descansa: [b]nada en rojo[/b] te persigue." },
          { icon: BatteryMedium, titulo: "Saber qué hacer hoy", detalleMarked: "[b]Tres tareas[/b] que caben en tu energía, ni una más." },
          { icon: Footprints, titulo: "Avanzar en lo que te bloquea", detalleMarked: "La IA parte lo pesado en [b]pasos de 2 minutos[/b]." },
          { icon: Moon, titulo: "Cerrar el día en paz", detalleMarked: "Terminas sabiendo que hiciste [b]lo importante[/b], sin culpa." },
        ]}
      />

      <CtaBand href={CTA_HREF} label={CTA_LABEL} nota="7 días gratis · cancelas cuando quieras" />

      <AppPorDentro
        kicker="VISTA PREVIA DEL DISEÑO · BETA"
        tituloMarked="Mira cómo se siente [acento]un día sin rojo[/acento]"
        frames={[
          { src: "/app/onboarding.png", alt: "Pregunta inicial: cómo amaneciste hoy", label: "Eliges tu energía en un toque" },
          { src: "/app/desglose.png", alt: "Una tarea partida en tres pasos de dos minutos", label: "Lo que te bloquea, en pasos de 2 minutos" },
          { src: "/app/sala-de-espera.png", alt: "Sala de espera con tareas guardadas", label: "Lo pendiente descansa, no se pierde" },
          { src: "/app/cierre.png", alt: "Cierre del día con un atardecer", label: "Cierras el día en paz" },
        ]}
        ctaLabel={CTA_LABEL}
        ctaHref={CTA_HREF}
      />

      <Oferta
        tituloMarked="Elige tu plan y [acento]empieza gratis[/acento]"
        trialDias={7}
        anual={{
          nombre: "Anual",
          precioMes: "$39,99",
          sufijo: "/año",
          luego: "Luego $39,99 al año",
          totalAnual: "Un solo pago al año",
          ctaLabel: CTA_LABEL,
          ctaHref: CTA_ANUAL,
          features: [
            "Tus 3 tareas del día, según tu energía",
            "Desglose con IA de lo que te bloquea, cada día",
            "Sala de espera completa con revisión de los viernes",
            "La Amnistía Diaria al cerrar cada día",
          ],
        }}
        mensual={{
          nombre: "Mensual",
          precioMes: "$4,99",
          luego: "Luego $4,99 al mes",
          ctaLabel: CTA_LABEL,
          ctaHref: CTA_MENSUAL,
          features: [
            "Tus 3 tareas del día, según tu energía",
            "Desglose con IA de lo que te bloquea, cada día",
            "Sala de espera completa con revisión de los viernes",
            "La Amnistía Diaria al cerrar cada día",
          ],
        }}
      />

      <Garantia
        nombre="Prueba gratis y garantía"
        condicionMarked="Pruebas [b]7 días gratis[/b] y además cuentas con la [b]garantía de 7 días[/b] de Hotmart. Te avisamos antes del primer cobro y cancelas cuando quieras."
        pisoLegal="Respaldada por la garantía de 7 días de Hotmart"
      />

      <CtaBand href={CTA_HREF} label={CTA_LABEL} nota="Garantía de 7 días de Hotmart" elevacion="elevada" />

      <Faq
        items={[
          {
            icon: Repeat,
            pregunta: "¿Otra app que voy a desinstalar en una semana?",
            respuestaMarked: "Aquí no hay nada que mantener ni que se acumule: abres, eliges tu energía y haces tres cosas. [b]Sin rachas que castigan[/b].",
          },
          {
            icon: NotebookPen,
            pregunta: "¿Por qué pagar si una libreta o las notas del móvil me sirven?",
            respuestaMarked: "Una libreta no se adapta a tu energía, no parte lo que te bloquea ni guarda lo pendiente sin culpa. [b]Eso es lo que pagas[/b].",
          },
          {
            icon: Sparkles,
            pregunta: "¿La IA da pasos útiles o texto genérico?",
            respuestaMarked: "Parte tu tarea real. Ej.: «Ordenar mis finanzas» [b]→ abrir la app del banco, anotar lo gastado, anotar el alquiler[/b]. Si no sirve, pides otros.",
          },
          {
            icon: Archive,
            pregunta: "¿Y si archivas algo importante y se me olvida?",
            respuestaMarked: "Nada se borra. Todo descansa en la Sala de espera y [b]los viernes lo revisamos contigo[/b].",
          },
          {
            icon: CreditCard,
            pregunta: "¿Es seguro poner mi tarjeta?",
            respuestaMarked: "El cobro lo procesa Hotmart: RESPIRO [b]nunca ve tu tarjeta[/b]. Te avisamos antes del primer cobro y cancelas cuando quieras.",
          },
          {
            icon: Timer,
            pregunta: "¿Tengo que aprender un sistema nuevo?",
            respuestaMarked: "No. Son 3 toques para empezar. [b]No hay tutorial de dos horas[/b].",
          },
        ]}
      />

      <CtaFinal
        ilustracion={<Atardecer tono="oscuro" />}
        h2Marked="Imagina cerrar el día [acento]en paz[/acento]"
        futurePacingMarked="Mañana abres RESPIRO, dices cómo estás y haces tres cosas. Lo demás puede esperar."
        ctaLabel={CTA_LABEL}
        ctaHref={CTA_HREF}
        recap="7 días gratis · cancelas cuando quieras"
        psMarked="PS: RESPIRO te da tres tareas según tu energía y, con la Amnistía Diaria, guarda lo pendiente sin rojo ni culpa. Hoy empiezas con 7 días gratis."
      />

      <FooterLegal
        appName="RESPIRO"
        logo={<Leaf aria-hidden="true" size={24} strokeWidth={2} color="var(--accent)" />}
        anio={2026}
        enlaces={[
          { label: "Privacidad", href: "/privacidad" },
          { label: "Términos y Condiciones", href: "/terminos" },
          { label: "Reembolsos", href: "/reembolsos" },
          { label: "Aviso de IA", href: "/aviso-ia" },
        ]}
      />

      <StickyCtaMobile labelComercial={CTA_LABEL} href={CTA_HREF} />
    </div>
  );
}
