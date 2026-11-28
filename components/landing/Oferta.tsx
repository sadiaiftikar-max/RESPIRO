'use client';

// KIT DE LANDING — §6 OFERTA (blueprint: 55 §6 · mecánica: 02C · estructura: 19 §6)
// Reglas embebidas: el ANUAL va PRIMERO en el DOM (recomendado, mobile arriba) ·
// badge de trial en AMBAS cards SOLO si trialDias existe (02C decide N; sin
// esquema de trial NO se pinta — prohibido inventarlo) · total anual SIEMPRE
// visible ("Se cobra $X/año") · ahorro en MESES, no en % · hairline degradada en
// la card recomendada (el uso canónico de la técnica) · checkmarks custom.
// El destino de los CTAs sigue al MODELO de 02C (checkout vs /onboarding).

import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { Star } from 'lucide-react';
import { CheckCustom, CtaButton, Kicker, SectionShell, useReveal, VIEWPORT_ONCE } from './ui';
import { MarkedCopy, warnCopy, warnRango } from './MarkedCopy';

export interface PlanOferta {
  nombre: string;
  /** Solo la cifra $/mes ("$4.99") — display 36px tabular-nums. */
  precioMes: string;
  sufijo?: string;
  /** Descomposición por día ("menos de $0.17 al día") — 13px bajo el precio. */
  descomposicionDia?: string;
  /** Nota corta bajo el precio (misma altura en ambos planes). */
  nota?: string;
  ctaLabel: string;
  ctaHref: string;
  /** 4-6 features en lenguaje de RESULTADO, máx 12 palabras c/u. */
  features: string[];
}

export interface OfertaProps {
  kicker?: string;
  /** Ilustración opcional sobre el kicker (FICHA-ARTE: dispositivo ownable). */
  ilustracion?: ReactNode;
  /** Copy MARCADO del título (máx 8 palabras). */
  tituloMarked: string;
  /** N días de trial según 02C/ESTADO.md. undefined = esquema SIN trial → sin badge. */
  trialDias?: number;
  /** El plan ANUAL — recomendado, primero en el DOM. */
  anual: PlanOferta & {
    /** "Se cobra $X/año" — OBLIGATORIO: el total nunca se esconde (52 §2). */
    totalAnual: string;
    /** Ahorro en meses ("2 meses gratis") — el elemento más ruidoso tras el CTA. */
    ahorro?: string;
    badge?: string;
  };
  mensual: PlanOferta;
  /** Stack de valor Hormozi opcional — total TACHADO del stack, jamás precio falso. */
  stack?: {
    lineas: { resultado: string; valor: string }[];
    totalTachado: string;
    nota?: string;
  };
  /** default 'oferta' — lo observa StickyCtaMobile. */
  id?: string;
}

function TrialBadge({ dias }: { dias: number }) {
  return (
    <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[color-mix(in_oklab,var(--accent)_13%,transparent)] px-2.5 py-1 text-[12px] font-bold uppercase tracking-[0.06em] text-[var(--accent)]">
      <Star size={12} strokeWidth={2.5} aria-hidden="true" />
      {dias} días gratis
    </span>
  );
}

function Precio({ plan }: { plan: PlanOferta }) {
  return (
    <div>
      <p className="flex items-baseline gap-1">
        <span className="text-[31px] font-bold leading-none tabular-nums text-[var(--text-primary)] [font-family:var(--font-display)]">
          {plan.precioMes}
        </span>
        <span className="text-[14px] text-[var(--text-secondary)]">{plan.sufijo ?? '/mes'}</span>
      </p>
      {plan.descomposicionDia && (
        <p className="mt-1 text-[14px] text-[var(--text-secondary)]">{plan.descomposicionDia}</p>
      )}
    </div>
  );
}

function Features({ items, origen }: { items: string[]; origen: string }) {
  warnRango(`${origen} → features`, items.length, 4, 6);
  items.forEach((f, i) => warnCopy(`${origen} → feature ${i + 1}`, f, 12));
  return (
    <ul className="mt-5 flex flex-col gap-3">
      {items.map((f, i) => (
        <li key={i} className="flex items-start gap-3 text-[13px] leading-snug text-[var(--text-primary)]">
          <CheckCustom />
          <span>{f}</span>
        </li>
      ))}
    </ul>
  );
}

export function Oferta({
  kicker = 'PLANES',
  ilustracion,
  tituloMarked,
  trialDias,
  anual,
  mensual,
  stack,
  id = 'oferta',
}: OfertaProps) {
  warnCopy('Oferta → título', tituloMarked, 8);
  const { contenedor, item } = useReveal();

  return (
    <SectionShell id={id} elevacion="base" ariaLabel="Planes y precios">
      <motion.div variants={contenedor} initial="hidden" whileInView="visible" viewport={VIEWPORT_ONCE}>
        <motion.div variants={item} className="mx-auto max-w-[620px] text-center">
          {ilustracion && <div className="mb-4 flex justify-center">{ilustracion}</div>}
          <Kicker>{kicker}</Kicker>
          <h2 className="text-balance text-[26px] font-bold leading-[1.15] text-[var(--text-primary)] [font-family:var(--font-display)] md:text-[34px]">
            <MarkedCopy text={tituloMarked} />
          </h2>
        </motion.div>

        {/* Stack de valor Hormozi — ARRIBA de los planes; el tachado es del TOTAL
            del stack (nunca un precio mensual falso inflado — 50 C5) */}
        {stack && (
          <motion.div
            variants={item}
            className="mx-auto mt-8 max-w-[560px] rounded-[var(--radius-card)] border border-[color-mix(in_oklab,var(--text-tertiary)_25%,transparent)] bg-[var(--surface)] p-6"
          >
            <ul className="flex flex-col gap-3">
              {stack.lineas.map((l, i) => (
                <li key={i} className="flex items-start justify-between gap-4 text-[13px]">
                  <span className="flex items-start gap-3 text-[var(--text-primary)]">
                    <CheckCustom />
                    <span>{l.resultado}</span>
                  </span>
                  <span className="shrink-0 tabular-nums text-[var(--text-secondary)]">{l.valor}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 border-t border-[color-mix(in_oklab,var(--text-tertiary)_25%,transparent)] pt-4 text-right">
              <p className="text-[14px] text-[var(--text-secondary)]">
                Valor total: <span className="tabular-nums line-through">{stack.totalTachado}</span>
              </p>
              {stack.nota && (
                <p className="mt-1 text-[14px] font-semibold text-[var(--text-primary)]">{stack.nota}</p>
              )}
            </div>
          </motion.div>
        )}

        {/* Cards: MENSUAL primero y ANUAL después, con el MISMO peso visual (decisión del usuario 2026-11-21:
            sin plan destacado ni etiqueta de oferta). El total anual sigue visible (02C/52 §2). */}
        <motion.div variants={item} className="mx-auto mt-6 max-w-[420px]">
          <p className="text-center text-[15px] font-semibold text-[var(--text-primary)]">Los dos planes incluyen</p>
          <Features items={mensual.features} origen="Oferta → incluido" />
        </motion.div>

        <div className="mx-auto mt-8 grid max-w-[880px] grid-cols-1 items-stretch gap-6 md:grid-cols-2">
          {[
            { plan: mensual, total: mensual.nota as string | undefined, ahorro: undefined as string | undefined },
            { plan: anual, total: anual.totalAnual, ahorro: anual.ahorro },
          ].map(({ plan, total, ahorro }) => (
            <motion.div
              key={plan.nombre}
              variants={item}
              className="flex h-full flex-col rounded-[var(--radius-card)] border border-[color-mix(in_oklab,var(--text-tertiary)_28%,transparent)] bg-[var(--surface)] p-6 shadow-[var(--shadow-1)] md:p-7"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">{plan.nombre}</h3>
                {trialDias !== undefined && <TrialBadge dias={trialDias} />}
              </div>
              <div className="mt-4">
                <Precio plan={plan} />
                {total && <p className="mt-1 text-[14px] text-[var(--text-secondary)]">{total}</p>}
                {ahorro && <p className="mt-2 text-[13px] font-semibold text-[var(--accent)]">{ahorro}</p>}
              </div>
              <div className="mt-auto pt-6">
                <CtaButton href={plan.ctaHref} fullMobile>
                  {`Empezar ${plan.nombre.toLowerCase()}`}
                </CtaButton>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </SectionShell>
  );
}
