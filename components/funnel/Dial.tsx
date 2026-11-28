"use client";

// Ruleta de energía del funnel (dispositivo ownable de FICHA-ARTE.md). Misma geometría que el medidor de la landing:
// arco de 270° con marcas; `progreso` de 0 a 1. Con `duracion` > 0 el llenado se anima y arco, perilla y marcas
// salen del MISMO valor (pantalla "Armando tu primer día"): todo avanza sincronizado.

import { useEffect, useState, type MouseEvent } from "react";
import { motion, useReducedMotion } from "motion/react";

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

export function Dial({
  progreso,
  duracion = 0,
  etiqueta,
  className = "w-40",
  onNivel,
  dibujar,
}: {
  progreso: number;
  duracion?: number;
  etiqueta?: string;
  className?: string;
  /** Si se pasa, la ruleta se puede tocar: el toque elige 1 (bajo), 2 (medio) o 3 (alto) según el ángulo. */
  onNivel?: (nivel: 1 | 2 | 3) => void;
  /** El arco se dibuja desde cero al aparecer. */
  dibujar?: boolean;
}) {
  const reducir = useReducedMotion();
  const llenado = duracion > 0 && !reducir;
  const [animado, setAnimado] = useState(0);

  // Llenado animado: un solo valor (0 → progreso) que mueve arco, perilla y marcas a la vez.
  useEffect(() => {
    if (!llenado) return;
    const t0 = performance.now();
    let id = 0;
    const paso = (ahora: number) => {
      const k = Math.min(1, (ahora - t0) / (duracion * 1000));
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      setAnimado(progreso * e);
      if (k < 1) id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [llenado, duracion, progreso]);

  const p = llenado ? animado : progreso;
  const knob = punto(135 + 270 * p);
  const transicion = reducir || llenado ? { duration: 0 } : { type: "spring" as const, stiffness: 120, damping: 18 };

  function tocar(e: MouseEvent<SVGSVGElement>) {
    if (!onNivel) return;
    const r = e.currentTarget.getBoundingClientRect();
    // solo cuenta el toque sobre el anillo (ni el centro ni fuera): así un roce accidental no cambia tu día
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const radio = Math.hypot(dx, dy) / (r.width / 2);
    if (radio < 0.5 || radio > 1.15) return;
    const grados = (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
    const rel = (((grados - 135) % 360) + 360) % 360; // 0 a 270 sobre el arco; el hueco de abajo cuenta como el extremo más cercano
    const t = rel > 270 ? (rel > 315 ? 0 : 1) : rel / 270;
    onNivel(t < 1 / 3 ? 1 : t < 2 / 3 ? 2 : 3);
  }

  return (
    <svg
      viewBox="0 0 260 260"
      role="img"
      aria-label={etiqueta ?? "Medidor de energía"}
      onClick={tocar}
      className={`mx-auto h-auto overflow-visible ${onNivel ? "cursor-pointer [touch-action:manipulation]" : ""} ${className}`}
    >
      {MARCAS.map((t, i) => {
        const g = 135 + 270 * t;
        const a = punto(g, 122);
        const b = punto(g, i % 9 === 0 ? 136 : 130);
        const activa = t <= p + 0.001;
        // sin marcas pegadas a la perilla: así no parece una lupa
        if (Math.abs(t - p) < 0.045) return null;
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
      <path d={ARCO} fill="none" stroke="var(--surface-2)" strokeWidth="16" strokeLinecap="round" />
      <motion.path d={ARCO} fill="none" stroke="var(--accent)" strokeWidth="16" strokeLinecap="round" initial={dibujar && !reducir ? { pathLength: 0.001 } : false} animate={{ pathLength: Math.max(p, 0.001) }} transition={transicion} />
      <motion.circle r="20" fill="var(--accent)" fillOpacity="0.16" className="energia-dial" style={{ transformBox: "fill-box", transformOrigin: "center" }} initial={false} animate={{ cx: knob.x, cy: knob.y }} transition={transicion} />
      <motion.circle r="11" fill="var(--surface)" stroke="var(--accent)" strokeWidth="4" initial={false} animate={{ cx: knob.x, cy: knob.y }} transition={transicion} />
    </svg>
  );
}
