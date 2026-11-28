"use client";

// Medidor de energía interactivo del hero (reemplaza la captura estática borrosa).
// Demuestra el mecanismo real: tu energía cambia y caben 1, 2 o 3 tareas (el mismo cupo que la app).
// Dispositivo ownable de FICHA-ARTE.md (círculo de energía que "respira"). Los textos son ejemplos del avatar.

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BatteryFull, BatteryLow, BatteryMedium } from "lucide-react";

type Nivel = "baja" | "media" | "alta";

const NIVELES: { id: Nivel; etiqueta: string; progreso: number; icon: typeof BatteryLow; frase: string }[] = [
  { id: "baja", etiqueta: "Baja", progreso: 1 / 3, icon: BatteryLow, frase: "Hoy toca ir despacio" },
  { id: "media", etiqueta: "Media", progreso: 2 / 3, icon: BatteryMedium, frase: "Un día normal" },
  { id: "alta", etiqueta: "Alta", progreso: 1, icon: BatteryFull, frase: "Hoy hay ganas" },
];

const TAREAS: Record<Nivel, { titulo: string; dato: string }[]> = {
  baja: [
    { titulo: "Responder a Valeria", dato: "5 min" },
  ],
  media: [
    { titulo: "Enviar la propuesta a Marcos", dato: "30 min" },
    { titulo: "Ordenar mis finanzas del mes", dato: "Partir con IA" },
  ],
  alta: [
    { titulo: "Preparar la presentación del cliente", dato: "90 min" },
    { titulo: "Grabar el reel de la semana", dato: "45 min" },
    { titulo: "Plan de contenidos del mes", dato: "60 min" },
  ],
};

// Geometría del arco de 270° (de 135° a 405°), centro (130,130), radio 104.
const CX = 130;
const CY = 130;
const R = 104;
const punto = (grados: number, radio = R) => {
  const a = (grados * Math.PI) / 180;
  // redondeadas: el servidor y el navegador deben escribir exactamente el mismo número
  return { x: Math.round((CX + radio * Math.cos(a)) * 100) / 100, y: Math.round((CY + radio * Math.sin(a)) * 100) / 100 };
};
const INICIO = punto(135);
const FIN = punto(405);
const ARCO = `M${INICIO.x} ${INICIO.y} A${R} ${R} 0 1 1 ${FIN.x} ${FIN.y}`;
const MARCAS = Array.from({ length: 28 }, (_, i) => i / 27);

export function MedidorEnergia() {
  const [nivel, setNivel] = useState<Nivel>("media");
  const reducir = useReducedMotion();
  const actual = NIVELES.find((n) => n.id === nivel)!;
  const knob = punto(135 + 270 * actual.progreso);
  const transicion = reducir ? { duration: 0 } : { type: "spring" as const, stiffness: 120, damping: 18 };

  return (
    <div className="flex flex-col items-center gap-6 bg-[var(--surface)] px-4 py-8 sm:px-8">
      <div className="relative w-full max-w-xs">
        <svg viewBox="0 0 260 260" role="img" aria-label={`Medidor de energía en ${actual.etiqueta}`} className="h-auto w-full overflow-visible">
          {/* Marcas de la ruleta */}
          {MARCAS.map((t, i) => {
            const g = 135 + 270 * t;
            const a = punto(g, 122);
            const b = punto(g, i % 9 === 0 ? 136 : 130);
            const activa = t <= actual.progreso + 0.001;
            return (
              <line
                key={i}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={activa ? "var(--accent)" : "var(--text-tertiary)"}
                strokeOpacity={activa ? 0.9 : 0.35}
                strokeWidth={i % 9 === 0 ? 3 : 2}
                strokeLinecap="round"
              />
            );
          })}
          {/* Pista y progreso */}
          <path d={ARCO} fill="none" stroke="var(--surface-2)" strokeWidth="16" strokeLinecap="round" />
          <motion.path
            d={ARCO}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="16"
            strokeLinecap="round"
            initial={false}
            animate={{ pathLength: actual.progreso }}
            transition={transicion}
          />
          {/* Perilla que respira */}
          <motion.circle
            r="20"
            fill="var(--accent)"
            fillOpacity="0.16"
            className="energia-dial"
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
            initial={false}
            animate={{ cx: knob.x, cy: knob.y }}
            transition={transicion}
          />
          <motion.circle
            r="11"
            fill="var(--surface)"
            stroke="var(--accent)"
            strokeWidth="4"
            initial={false}
            animate={{ cx: knob.x, cy: knob.y }}
            transition={transicion}
          />
        </svg>
        {/* Centro */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-sm font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">Tu energía hoy</span>
          <AnimatePresence mode="wait">
            <motion.span
              key={nivel}
              initial={reducir ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducir ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: reducir ? 0 : 0.2 }}
              className="text-5xl font-bold leading-none text-[var(--text-primary)] [font-family:var(--font-display)]"
            >
              {actual.etiqueta}
            </motion.span>
          </AnimatePresence>
          <span className="mt-2 text-base text-[var(--text-secondary)]">{actual.frase}</span>
        </div>
      </div>

      {/* Selector: toca para probarlo */}
      <div role="radiogroup" aria-label="Elige tu energía de hoy" className="grid w-full max-w-sm grid-cols-3 gap-2 rounded-[var(--radius-card)] bg-[var(--chip-bg)] p-2">
        {NIVELES.map((n) => {
          const sel = n.id === nivel;
          const Icono = n.icon;
          return (
            <button
              key={n.id}
              type="button"
              role="radio"
              aria-checked={sel}
              onClick={() => setNivel(n.id)}
              className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-[var(--radius-button)] px-2 py-2 text-base font-semibold transition-colors duration-200 [touch-action:manipulation] ${
                sel ? "bg-[var(--surface)] text-[var(--accent)] shadow-[var(--shadow-1)]" : "text-[var(--text-secondary)] hover:bg-[var(--surface)]"
              }`}
            >
              <Icono size={20} strokeWidth={2} aria-hidden="true" />
              {n.etiqueta}
            </button>
          );
        })}
      </div>

      {/* Las 3 tareas del día cambian con la energía */}
      <div className="w-full max-w-sm">
        <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">{TAREAS[nivel].length === 1 ? "Tu tarea de hoy" : `Tus ${TAREAS[nivel].length} de hoy`}</p>
        <AnimatePresence mode="wait">
          <motion.ul
            key={nivel}
            aria-live="polite"
            initial={reducir ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducir ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: reducir ? 0 : 0.22 }}
            className="flex flex-col gap-2"
          >
            {TAREAS[nivel].map((t) => (
              <li key={t.titulo} className="flex items-center gap-3 rounded-[var(--radius-button)] border border-[var(--surface-2)] bg-[var(--bg)] px-4 py-3 text-left">
                <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-[var(--accent)]" />
                <span className="flex-1 text-base font-semibold leading-snug text-[var(--text-primary)]">{t.titulo}</span>
                <span className="shrink-0 text-sm text-[var(--text-secondary)]">{t.dato}</span>
              </li>
            ))}
          </motion.ul>
        </AnimatePresence>
        <p className="mt-3 text-center text-sm text-[var(--text-secondary)]">Toca una energía y mira cómo cambia tu día.</p>
      </div>
    </div>
  );
}
