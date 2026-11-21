'use client';

// Banda de CTA repetido (19 / prompt de landing: "tras el mecanismo, tras el carrusel, tras la garantía").
// Mismo verbo y mismo destino que el héroe. Franja corta, sin texto largo.

import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { CtaButton, SectionShell, useReveal, VIEWPORT_ONCE } from './ui';

export function CtaBand({ href, label, nota, elevacion = 'base' }: { href: string; label: string; nota?: ReactNode; elevacion?: 'base' | 'elevada' }) {
  const { contenedor, item } = useReveal();
  return (
    <SectionShell elevacion={elevacion} compacta ariaLabel="Empieza ahora" className="!pt-8 !pb-8 md:!pt-10 md:!pb-10">
      <motion.div variants={contenedor} initial="hidden" whileInView="visible" viewport={VIEWPORT_ONCE} className="mx-auto flex max-w-[520px] flex-col items-center gap-3 text-center">
        <motion.div variants={item} className="w-full sm:w-auto">
          <CtaButton href={href}>{label}</CtaButton>
        </motion.div>
        {nota && (
          <motion.div variants={item} className="text-[13px] text-[var(--text-secondary)]">
            {nota}
          </motion.div>
        )}
      </motion.div>
    </SectionShell>
  );
}
