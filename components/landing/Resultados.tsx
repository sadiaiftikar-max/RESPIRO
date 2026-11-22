'use client';

// SECCIÓN "LO QUE VAS A CONSEGUIR" — añadida a petición del usuario (2026-11-21) como desviación
// documentada de la estructura canónica de 19 (ver ESTADO.md). Va entre Solución y La app por dentro.
// Cada resultado sale de un DESEO de FICHA-AVATAR.md y lo cubre una feature real de la app.

import { motion } from 'motion/react';
import type { LucideIcon } from 'lucide-react';
import { IconChip, Kicker, SectionShell, useReveal, VIEWPORT_ONCE } from './ui';
import { MarkedCopy, warnCopy, warnRango } from './MarkedCopy';

export interface ResultadoItem {
  icon: LucideIcon;
  /** Resultado en lenguaje del avatar — 16px/600, máx 6 palabras. */
  titulo: string;
  /** Una línea que lo sostiene con la feature real — máx 14 palabras. */
  detalleMarked: string;
}

export interface ResultadosProps {
  kicker?: string;
  tituloMarked: string;
  resultados: ResultadoItem[];
  id?: string;
}

export function Resultados({ kicker = 'LO QUE VAS A CONSEGUIR', tituloMarked, resultados, id = 'resultados' }: ResultadosProps) {
  warnCopy('Resultados → título', tituloMarked, 8);
  warnRango('Resultados → items', resultados.length, 3, 5);
  resultados.forEach((r, i) => warnCopy(`Resultados → detalle ${i + 1}`, r.detalleMarked, 14));
  const { contenedor, item } = useReveal();

  return (
    <SectionShell id={id} elevacion="elevada" ariaLabel="Lo que vas a conseguir">
      <motion.div variants={contenedor} initial="hidden" whileInView="visible" viewport={VIEWPORT_ONCE} className="mx-auto max-w-[880px]">
        <motion.div variants={item} className="text-center">
          <Kicker>{kicker}</Kicker>
          <h2 className="text-balance text-[26px] font-bold leading-[1.15] text-[var(--text-primary)] [font-family:var(--font-display)] md:text-[34px]">
            <MarkedCopy text={tituloMarked} />
          </h2>
        </motion.div>

        <ul className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
          {resultados.map((r, i) => (
            <motion.li
              key={i}
              variants={item}
              className="flex items-start gap-4 rounded-[var(--radius-card)] border border-[color-mix(in_oklab,var(--text-tertiary)_22%,transparent)] bg-[var(--bg)] p-5 shadow-[var(--shadow-1)]"
            >
              <IconChip icon={r.icon} />
              <div className="pt-0.5">
                <h3 className="text-[14px] font-semibold leading-snug text-[var(--text-primary)]">{r.titulo}</h3>
                <p className="mt-1 text-[13px] leading-snug text-[var(--text-secondary)]">
                  <MarkedCopy text={r.detalleMarked} />
                </p>
              </div>
            </motion.li>
          ))}
        </ul>
      </motion.div>
    </SectionShell>
  );
}
