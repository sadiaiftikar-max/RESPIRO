"use client";

// ONBOARDING (Modelo 2 de 02C: preview sin cuenta → paywall → entrada).
// Una decisión por pantalla. Pasos: energía → qué te pesa → tarea que pospones → armando tu día → resultado.
// La "IA" de esta vista previa es de ejemplo (plantilla); la IA real se conecta en la Sesión 6.

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BatteryFull, BatteryLow, BatteryMedium, Check, Hourglass, Inbox, ListChecks, Moon, PencilLine, Sparkles } from "lucide-react";
import { BarraSuperior, BotonPrimario, EASE, Marco, OpcionChip, Titular } from "@/components/funnel/ui";
import { ENERGIA_ETIQUETA, guardarRespuestas, leerRespuestas, planDesdeTexto, type Dolor, type Energia } from "@/lib/funnel";
import { registrar } from "@/lib/events";

type Paso = 0 | 1 | 2 | 3 | 4;
const PROGRESO: Record<Paso, number> = { 0: 0.08, 1: 0.3, 2: 0.55, 3: 0.8, 4: 1 };

const SUGERENCIAS = ["Ordenar mis finanzas del mes", "Enviar esa propuesta pendiente", "Empezar mi proyecto personal"];

const TAREAS_EJEMPLO: Record<Energia, [string, string]> = {
  baja: ["Responder a Valeria", "Pagar la factura de internet"],
  media: ["Escribir el guion del reel", "Responder a Valeria"],
  alta: ["Grabar el reel de la semana", "Plan de contenidos del mes"],
};

export function Contenido() {
  const router = useRouter();
  const params = useSearchParams();
  const reducir = useReducedMotion();
  const [paso, setPaso] = useState<Paso>(0);
  const [direccion, setDireccion] = useState<1 | -1>(1);
  const [previas] = useState(leerRespuestas);
  const [energia, setEnergia] = useState<Energia | null>(previas.energia);
  const [dolor, setDolor] = useState<Dolor | null>(previas.dolor);
  const [dolorTexto, setDolorTexto] = useState(previas.dolorTexto);
  const [tarea, setTarea] = useState(previas.tarea);
  const [bloqueado, setBloqueado] = useState(false);

  useEffect(() => {
    const plan = planDesdeTexto(params.get("plan"));
    if (plan) guardarRespuestas({ plan });
    registrar("onboarding_iniciado", { plan: plan ?? "sin_plan" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function ir(destino: Paso, dir: 1 | -1 = 1) {
    setDireccion(dir);
    setPaso(destino);
  }

  function elegirEnergia(e: Energia) {
    if (bloqueado) return;
    setEnergia(e);
    guardarRespuestas({ energia: e });
    registrar("onboarding_paso_completado", { paso: 1, respuesta: e });
    setBloqueado(true);
    setTimeout(() => {
      setBloqueado(false);
      ir(1);
    }, reducir ? 0 : 320);
  }

  function elegirDolor(d: Dolor) {
    if (bloqueado) return;
    setDolor(d);
    if (d === "otra") return; // abre el campo; avanza con "Continuar"
    guardarRespuestas({ dolor: d, dolorTexto: "" });
    registrar("onboarding_paso_completado", { paso: 2, respuesta: d });
    setBloqueado(true);
    setTimeout(() => {
      setBloqueado(false);
      ir(2);
    }, reducir ? 0 : 320);
  }

  function continuarDolorLibre() {
    guardarRespuestas({ dolor: "otra", dolorTexto: dolorTexto.trim() });
    registrar("onboarding_paso_completado", { paso: 2, respuesta: "otra" });
    ir(2);
  }

  function continuarTarea() {
    guardarRespuestas({ tarea: tarea.trim() });
    registrar("onboarding_paso_completado", { paso: 3, respuesta: "tarea_escrita" });
    ir(3);
  }

  // Pantalla "armando tu primer día": 2,6 s y pasa sola al resultado.
  useEffect(() => {
    if (paso !== 3) return;
    const t = setTimeout(() => {
      registrar("resultado_visto", { energia: energia ?? "sin_dato" });
      ir(4);
    }, reducir ? 600 : 2600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paso]);

  const variantes = {
    entra: (d: number) => ({ opacity: 0, x: reducir ? 0 : 40 * d }),
    centro: { opacity: 1, x: 0 },
    sale: (d: number) => ({ opacity: 0, x: reducir ? 0 : -24 * d }),
  };

  const atras = paso > 0 && paso < 3 ? () => ir((paso - 1) as Paso, -1) : undefined;
  const pie =
    paso === 2 ? (
      <BotonPrimario onClick={continuarTarea} deshabilitado={tarea.trim().length < 3}>
        Continuar
      </BotonPrimario>
    ) : paso === 1 && dolor === "otra" ? (
      <BotonPrimario onClick={continuarDolorLibre} deshabilitado={dolorTexto.trim().length < 3}>
        Continuar
      </BotonPrimario>
    ) : paso === 4 ? (
      <BotonPrimario href="/paywall">Desbloquear mi primer día</BotonPrimario>
    ) : undefined;

  return (
    <Marco pie={pie}>
      <BarraSuperior progreso={PROGRESO[paso]} atras={atras} />
      <AnimatePresence mode="wait" custom={direccion} initial={false}>
        <motion.div
          key={paso}
          custom={direccion}
          variants={variantes}
          initial="entra"
          animate="centro"
          exit="sale"
          transition={{ duration: reducir ? 0.2 : 0.3, ease: EASE }}
          className="flex flex-1 flex-col"
        >
          {paso === 0 && (
            <>
              <Titular marcado="¿Cómo amaneciste [acento]hoy[/acento]?" sub="No hay respuesta mala. Con esto elijo cuántas cosas caben en tu día." />
              <div role="radiogroup" aria-label="Tu energía de hoy" className="mt-6 flex flex-col gap-3">
                <OpcionChip icono={<BatteryLow size={22} />} titulo="Con poca energía" detalle="Hoy voy despacio" seleccionada={energia === "baja"} onElegir={() => elegirEnergia("baja")} deshabilitada={bloqueado} />
                <OpcionChip icono={<BatteryMedium size={22} />} titulo="Con energía normal" detalle="Puedo con lo de siempre" seleccionada={energia === "media"} onElegir={() => elegirEnergia("media")} deshabilitada={bloqueado} />
                <OpcionChip icono={<BatteryFull size={22} />} titulo="Con muchas ganas" detalle="Hoy me siento imparable" seleccionada={energia === "alta"} onElegir={() => elegirEnergia("alta")} deshabilitada={bloqueado} />
              </div>
            </>
          )}

          {paso === 1 && (
            <>
              <Titular marcado="¿Qué te pesa [acento]más[/acento] últimamente?" sub="Elige lo que más se parece a ti ahora." />
              <div role="radiogroup" aria-label="Lo que más te pesa" className="mt-6 flex flex-col gap-3">
                <OpcionChip icono={<Inbox size={22} />} titulo="La lista llena de pendientes" detalle="Se acumulan y me agobian" seleccionada={dolor === "lista"} onElegir={() => elegirDolor("lista")} deshabilitada={bloqueado} />
                <OpcionChip icono={<Hourglass size={22} />} titulo="No saber por dónde empezar" detalle="Me quedo mirando la pantalla" seleccionada={dolor === "empezar"} onElegir={() => elegirDolor("empezar")} deshabilitada={bloqueado} />
                <OpcionChip icono={<Moon size={22} />} titulo="La culpa al cerrar el día" detalle="Siento que no hice nada" seleccionada={dolor === "culpa"} onElegir={() => elegirDolor("culpa")} deshabilitada={bloqueado} />
                <OpcionChip icono={<PencilLine size={22} />} titulo="Otra cosa (escribe la tuya)" seleccionada={dolor === "otra"} onElegir={() => elegirDolor("otra")} />
                {dolor === "otra" && (
                  <input
                    id="dolor-libre"
                    type="text"
                    autoFocus
                    maxLength={80}
                    value={dolorTexto}
                    onChange={(e) => setDolorTexto(e.target.value)}
                    placeholder="Cuéntame con tus palabras"
                    aria-label="Lo que más te pesa, con tus palabras"
                    className="h-14 w-full rounded-[var(--radius-button)] border border-[var(--text-tertiary)] bg-[var(--surface)] px-4 text-xl outline-none focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                  />
                )}
              </div>
            </>
          )}

          {paso === 2 && (
            <>
              <Titular marcado="Escribe algo que llevas [acento]días[/acento] posponiendo" sub="Elige una sugerencia para completar el campo, o escribe la tuya." />
              <div className="mt-6 flex flex-wrap gap-2">
                {SUGERENCIAS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setTarea(s)}
                    className="min-h-11 rounded-full border border-[var(--surface-2)] bg-[var(--surface)] px-4 text-base font-medium text-[var(--text-secondary)] [touch-action:manipulation]"
                  >
                    {s}
                  </button>
                ))}
              </div>
              <input
                id="tarea-bloqueada"
                type="text"
                autoFocus
                maxLength={80}
                value={tarea}
                onChange={(e) => setTarea(e.target.value)}
                placeholder="Ej.: ordenar mis finanzas"
                aria-label="Una tarea que llevas días posponiendo"
                className="mt-4 h-14 w-full rounded-[var(--radius-button)] border border-[var(--text-tertiary)] bg-[var(--surface)] px-4 text-xl outline-none focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              />
            </>
          )}

          {paso === 3 && <Armando energia={energia} tarea={tarea} reducir={!!reducir} />}

          {paso === 4 && energia && <Resultado energia={energia} tarea={tarea} />}
        </motion.div>
      </AnimatePresence>
    </Marco>
  );
}

function Armando({ energia, tarea, reducir }: { energia: Energia | null; tarea: string; reducir: boolean }) {
  const lineas = [
    `Midiendo tu energía: ${energia ? ENERGIA_ETIQUETA[energia] : "—"}`,
    "Eligiendo lo que cabe hoy",
    `Partiendo «${tarea}» en pasos de 2 minutos`,
  ];
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 text-center">
      <motion.div
        aria-hidden="true"
        animate={reducir ? undefined : { scale: [1, 1.06, 1] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className="flex size-28 items-center justify-center rounded-full border-4 border-[var(--accent)] bg-[var(--chip-bg)]"
      >
        <Sparkles size={40} color="var(--accent)" />
      </motion.div>
      <h1 className="text-balance text-3xl font-bold leading-tight [font-family:var(--font-display)]">Armando tu primer día</h1>
      <ul className="flex w-full max-w-xs flex-col gap-3 text-left" aria-live="polite">
        {lineas.map((l, i) => (
          <motion.li
            key={l}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reducir ? 0 : 0.5 + i * 0.6, duration: 0.3 }}
            className="flex items-start gap-3 text-lg text-[var(--text-secondary)]"
          >
            <span aria-hidden="true" className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--bg)]">
              <Check size={12} strokeWidth={3.4} />
            </span>
            {l}
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

function Resultado({ energia, tarea }: { energia: Energia; tarea: string }) {
  const [a, b] = TAREAS_EJEMPLO[energia];
  const pasos = [`Abre lo que necesitas para «${tarea}»`, "Dedícale solo los primeros 2 minutos", "Anota cuál es el siguiente paso"];
  return (
    <>
      <Titular marcado="Tu primer día sin [acento]rojo[/acento] está listo" sub="Hecho con tus 3 respuestas" />

      <section aria-label="Tus 3 de hoy" className="mt-5 rounded-[var(--radius-card)] border border-[var(--surface-2)] bg-[var(--surface)] p-4 shadow-[var(--shadow-1)]">
        <h2 className="flex items-center gap-2 text-base font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
          <ListChecks size={18} aria-hidden="true" /> Tus 3 de hoy · energía {ENERGIA_ETIQUETA[energia].toLowerCase()}
        </h2>
        <ul className="mt-3 flex flex-col gap-2">
          {[tarea, a, b].map((t, i) => (
            <li key={t} className="flex items-center gap-3 rounded-[var(--radius-button)] bg-[var(--bg)] px-4 py-3 text-xl font-semibold">
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-[var(--accent)]" />
              <span className="flex-1 leading-snug">{t}</span>
              {i === 0 && <span className="shrink-0 rounded-full bg-[var(--chip-bg)] px-2 py-1 text-sm font-semibold text-[var(--accent)]">En pasos</span>}
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Tu tarea en pasos de 2 minutos" className="mt-4 rounded-[var(--radius-card)] border border-[var(--surface-2)] bg-[var(--surface)] p-4 shadow-[var(--shadow-1)]">
        <h2 className="flex items-center gap-2 text-base font-semibold uppercase tracking-widest text-[var(--accent)]">
          <Sparkles size={18} aria-hidden="true" /> Tu tarea, en pasos de 2 minutos
        </h2>
        <ol className="mt-3 flex flex-col gap-3">
          {pasos.map((p, i) => (
            <li key={p} className="flex items-start gap-3 text-xl leading-snug">
              <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--chip-bg)] text-base font-bold text-[var(--accent)]">{i + 1}</span>
              {p}
            </li>
          ))}
        </ol>
        <p className="mt-3 text-base text-[var(--text-secondary)]">Vista previa de ejemplo: en la app, la IA adapta los pasos a tu tarea.</p>
      </section>

      <p className="mt-4 flex items-start gap-3 rounded-[var(--radius-card)] bg-[var(--chip-bg)] p-4 text-lg leading-snug text-[var(--text-secondary)]">
        <Moon size={22} color="var(--accent)" aria-hidden="true" className="mt-1 shrink-0" />
        <span>
          <strong className="text-[var(--text-primary)]">Lo que no alcances esta noche</strong> descansa en tu Sala de espera. Nada en rojo.
        </span>
      </p>
    </>
  );
}
