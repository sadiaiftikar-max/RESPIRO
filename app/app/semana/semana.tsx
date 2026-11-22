"use client";

// SEMANA — el insight semanal, no una repetición de Hoy: cómo se movió tu energía y cuánto avanzaste con ella.
// Navegación entre semanas con fechas reales. Los días sin registro se ven neutros: nunca rojo, nunca "fallaste".

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { BatteryFull, BatteryLow, BatteryMedium, ChevronLeft, ChevronRight, Inbox, Sparkles } from "lucide-react";
import { AppMarco, EsqueletoApp } from "@/components/app/ui";
import { desdeIso, diaSemana, fmt, historialConHoy, insightEnergia, lunesDe, sumarDias, useApp, type DiaHistorial } from "@/lib/app-store";
import { ENERGIA_ETIQUETA, type Energia } from "@/lib/funnel";

const ICONO: Record<Energia, typeof BatteryLow> = { baja: BatteryLow, media: BatteryMedium, alta: BatteryFull };
const LETRAS = ["L", "M", "X", "J", "V", "S", "D"];
const ALTO_MAX = 96;

function rango(lunes: string): string {
  const a = desdeIso(lunes);
  const b = desdeIso(sumarDias(lunes, 6));
  const mes = (d: Date) => d.toLocaleDateString("es", { month: "long" });
  return a.getMonth() === b.getMonth() ? `${a.getDate()}–${b.getDate()} de ${mes(b)}` : `${a.getDate()} de ${mes(a)} – ${b.getDate()} de ${mes(b)}`;
}

export function Semana() {
  const e = useApp();
  const [atras, setAtras] = useState(0);
  if (!e) return <EsqueletoApp />;

  const hist = historialConHoy(e);
  const lunes = sumarDias(lunesDe(e.hoy), -7 * atras);
  const dias = Array.from({ length: 7 }, (_, i) => {
    const fecha = sumarDias(lunes, i);
    return { fecha, dato: hist.find((h) => h.fecha === fecha) as DiaHistorial | undefined, futuro: fecha > e.hoy, hoy: fecha === e.hoy };
  });
  const conDato = dias.filter((d) => d.dato && d.dato.energia);
  const hechas = conDato.reduce((s, d) => s + (d.dato?.hechas ?? 0), 0);
  const pasos = conDato.reduce((s, d) => s + (d.dato?.pasos ?? 0), 0);
  const mejor = [...conDato].sort((a, b) => (b.dato?.hechas ?? 0) - (a.dato?.hechas ?? 0))[0];
  const insight = insightEnergia(e);
  const hayAnterior = hist.some((h) => h.fecha < lunes);

  return (
    <AppMarco activa="semana">
      <header className="pt-4">
        <h1 className="text-3xl font-bold leading-tight tracking-tight [font-family:var(--font-display)]">Tu semana</h1>
        <div className="mt-2 flex items-center justify-between">
          <button
            type="button"
            aria-label="Semana anterior"
            disabled={!hayAnterior}
            onClick={() => setAtras((a) => a + 1)}
            className="-ml-2 flex size-11 items-center justify-center rounded-full text-[var(--text-secondary)] disabled:opacity-40 [touch-action:manipulation]"
          >
            <ChevronLeft size={24} aria-hidden="true" />
          </button>
          <p className="text-center text-xl font-semibold" aria-live="polite">
            {rango(lunes)}
            {atras === 0 && <span className="block text-base font-medium text-[var(--text-secondary)]">Esta semana</span>}
          </p>
          <button
            type="button"
            aria-label="Semana siguiente"
            disabled={atras === 0}
            onClick={() => setAtras((a) => Math.max(0, a - 1))}
            className="-mr-2 flex size-11 items-center justify-center rounded-full text-[var(--text-secondary)] disabled:opacity-40 [touch-action:manipulation]"
          >
            <ChevronRight size={24} aria-hidden="true" />
          </button>
        </div>
      </header>

      {insight && (
        <section aria-label="Lo que RESPIRO notó" className="mt-6 flex items-start gap-3 rounded-[var(--radius-card)] bg-[var(--chip-bg)] p-5">
          <Sparkles size={22} aria-hidden="true" className="mt-1 shrink-0 text-[var(--accent-strong)]" />
          <p className="text-xl leading-snug">
            <strong>Con energía {ENERGIA_ETIQUETA[insight.mejor].toLowerCase()} avanzas más:</strong> {fmt(insight.promedio)} tareas por día, frente a {fmt(insight.promedioOtro)} con energía {ENERGIA_ETIQUETA[insight.otro].toLowerCase()}. No es
            un fallo cuando baja: es información para planear mejor.
          </p>
        </section>
      )}

      <section aria-label="Tu energía y tu avance, día a día" className="mt-6 rounded-[var(--radius-card)] border-2 border-[var(--surface-2)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)]">
        <h2 className="text-base font-semibold uppercase tracking-widest text-[var(--text-secondary)]">Tu energía y lo que avanzaste</h2>
        <ul key={lunes} className="mt-6 grid grid-cols-7 gap-1">
          {dias.map((d, i) => {
            const energia = d.dato?.energia ?? null;
            const Icono = energia ? ICONO[energia] : null;
            const alto = d.dato && energia ? Math.max(8, (d.dato.hechas / 3) * ALTO_MAX) : 8;
            return (
              <li key={d.fecha} className={`flex flex-col items-center gap-2 rounded-[var(--radius-button)] py-2 ${d.hoy ? "bg-[var(--chip-bg)]" : ""}`} aria-label={`${diaSemana(d.fecha)}: ${energia ? `energía ${ENERGIA_ETIQUETA[energia].toLowerCase()}, ${d.dato?.hechas} hechas` : d.futuro ? "por venir" : "sin registro"}`}>
                <span className="text-base font-semibold tabular-nums text-[var(--text-secondary)]">{d.dato && energia ? d.dato.hechas : ""}</span>
                <div className="flex items-end" style={{ height: ALTO_MAX }}>
                  <motion.span
                    aria-hidden="true"
                    className={`block w-4 rounded-full ${energia ? "bg-[var(--accent)]" : "border-2 border-dashed border-[var(--text-tertiary)] opacity-60"}`}
                    initial={{ height: 8 }}
                    animate={{ height: alto }}
                    transition={{ duration: 0.5, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
                {Icono ? <Icono size={18} aria-hidden="true" className="text-[var(--accent)]" /> : <span className="h-5" />}
                <span className={`text-base font-semibold ${d.hoy ? "text-[var(--accent-strong)]" : "text-[var(--text-secondary)]"}`}>{LETRAS[i]}</span>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-base text-[var(--text-secondary)]">
          {mejor && mejor.dato ? `Tu mejor día fue el ${diaSemana(mejor.fecha).toLowerCase()}, con energía ${ENERGIA_ETIQUETA[mejor.dato.energia as Energia].toLowerCase()}.` : "Esta semana todavía no tiene registros. Con tu primer check-in empieza."}
        </p>
      </section>

      <section aria-label="Tu semana en números" className="mt-6 grid grid-cols-3 gap-4 text-center">
        {[
          { n: hechas, t: "tareas hechas" },
          { n: pasos, t: "pasos dados" },
          { n: e.diasRespiro, t: "días de respiro" },
        ].map((x) => (
          <div key={x.t} className="rounded-[var(--radius-card)] bg-[var(--surface)] px-2 py-3 shadow-[var(--shadow-1)]">
            <p className="text-3xl font-bold tabular-nums [font-family:var(--font-display)]">{x.n}</p>
            <p className="text-base leading-snug text-[var(--text-secondary)]">{x.t}</p>
          </div>
        ))}
      </section>
      <p className="mt-2 text-center text-base text-[var(--text-secondary)]">Los días de respiro solo suben: no hay racha que se rompa.</p>

      <Link href="/app/espera" className="mt-6 flex min-h-16 items-center gap-3 rounded-[var(--radius-card)] border-2 border-[var(--surface-2)] bg-[var(--surface)] px-4 shadow-[var(--shadow-1)]">
        <Inbox size={22} aria-hidden="true" className="shrink-0 text-[var(--accent)]" />
        <span className="flex-1 text-xl leading-snug">
          <strong>Revisión del viernes</strong>
          <span className="block text-base text-[var(--text-secondary)]">Elige qué traer de tu Sala de espera</span>
        </span>
        <ChevronRight size={20} aria-hidden="true" className="shrink-0 text-[var(--text-tertiary)]" />
      </Link>
    </AppMarco>
  );
}

