"use client";

// ONBOARDING (Modelo 2 de 02C: preview sin cuenta → paywall → entrada).
// Una decisión por pantalla. Pasos: energía → qué te pesa → tarea que pospones → armando tu día → resultado.
// La "IA" de esta vista previa es de ejemplo (plantillas por tipo de tarea); la IA real se conecta en la Sesión 6.

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BatteryFull, BatteryLow, BatteryMedium, Check, Hourglass, Inbox, ListChecks, Moon, PencilLine, Sparkles } from "lucide-react";
import { BarraSuperior, BORDE_DEGRADE, BotonPrimario, EASE, Marco, OpcionChip, Titular } from "@/components/funnel/ui";
import { Dial } from "@/components/funnel/Dial";
import { Amanecer } from "@/components/landing/Ilustraciones";
import { ENERGIA_ETIQUETA, guardarRespuestas, leerRespuestas, planDesdeTexto, type Dolor, type Energia } from "@/lib/funnel";
import { registrar } from "@/lib/events";

type Paso = 0 | 1 | 2 | 3 | 4;
const PROGRESO: Record<Paso, number> = { 0: 0.08, 1: 0.3, 2: 0.55, 3: 0.8, 4: 1 };
const PROGRESO_ENERGIA: Record<Energia, number> = { baja: 1 / 3, media: 2 / 3, alta: 1 };
const DURACION_ARMANDO = 3.8;

const SUGERENCIAS = ["Ordenar mis finanzas del mes", "Enviar esa propuesta pendiente", "Empezar mi proyecto personal"];

const DOLOR_FRASE: Record<Exclude<Dolor, "otra">, string> = {
  lista: "la lista llena de pendientes",
  empezar: "no saber por dónde empezar",
  culpa: "la culpa al cerrar el día",
};

const TAREAS_EJEMPLO: Record<Energia, [string, string]> = {
  baja: ["Responder a Valeria", "Pagar la factura de internet"],
  media: ["Escribir el guion del reel", "Responder a Valeria"],
  alta: ["Grabar el reel de la semana", "Plan de contenidos del mes"],
};

// Pasos de ejemplo según el tipo de tarea (la IA real los generará en la Sesión 6).
function pasosPara(tarea: string): string[] {
  const t = tarea.toLowerCase();
  if (/finanz|cuent|pago|factura|banco|dinero|gasto/.test(t))
    return ["Abre tu app del banco o tu hoja de gastos", "Anota solo el total de este mes", "Apunta qué cuenta revisar mañana"];
  if (/propuesta|correo|mensaje|email|enviar|responder|escrib/.test(t))
    return ["Abre el borrador y escribe solo el asunto", "Redacta el primer párrafo, sin pulir", "Anota qué falta y deja el envío para el final"];
  return ["Junta lo que necesitas para empezar", "Dedícale solo los primeros 2 minutos", "Anota cuál es el siguiente paso"];
}

export function Contenido() {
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
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    const plan = planDesdeTexto(params.get("plan"));
    if (plan) guardarRespuestas({ plan });
    registrar("onboarding_iniciado", { plan: plan ?? "sin_plan" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function ir(destino: Paso, dir: 1 | -1 = 1) {
    setDireccion(dir);
    setAviso("");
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
    }, reducir ? 0 : 480);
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
    if (dolorTexto.trim().length < 3) {
      setAviso("Cuéntame con tus palabras para seguir.");
      document.getElementById("dolor-libre")?.focus();
      return;
    }
    guardarRespuestas({ dolor: "otra", dolorTexto: dolorTexto.trim() });
    registrar("onboarding_paso_completado", { paso: 2, respuesta: "otra" });
    ir(2);
  }

  function continuarTarea() {
    if (tarea.trim().length < 3) {
      setTarea(SUGERENCIAS[0]);
      setAviso("Te dejé una sugerencia: cámbiala si quieres y toca Continuar.");
      document.getElementById("tarea-bloqueada")?.focus();
      return;
    }
    guardarRespuestas({ tarea: tarea.trim() });
    registrar("onboarding_paso_completado", { paso: 3, respuesta: "tarea_escrita" });
    ir(3);
  }

  // Pantalla "armando tu primer día": ~4 s y pasa sola al resultado.
  useEffect(() => {
    if (paso !== 3) return;
    const t = setTimeout(() => {
      registrar("resultado_visto", { energia: energia ?? "sin_dato" });
      ir(4);
    }, reducir ? 600 : (DURACION_ARMANDO + 0.5) * 1000);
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
      <BotonPrimario onClick={continuarTarea}>Continuar</BotonPrimario>
    ) : paso === 1 && dolor === "otra" ? (
      <BotonPrimario onClick={continuarDolorLibre}>Continuar</BotonPrimario>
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
              <Dial progreso={energia ? PROGRESO_ENERGIA[energia] : 0} className="mt-2 w-36" etiqueta={energia ? `Energía ${ENERGIA_ETIQUETA[energia]}` : "Medidor de energía, aún sin elegir"} />
              <div role="radiogroup" aria-label="Tu energía de hoy" className="mt-2 flex flex-col gap-3">
                <OpcionChip icono={<BatteryLow size={22} />} titulo="Con poca energía" detalle="Hoy voy despacio" seleccionada={energia === "baja"} onElegir={() => elegirEnergia("baja")} deshabilitada={bloqueado} />
                <OpcionChip icono={<BatteryMedium size={22} />} titulo="Con energía media" detalle="Puedo con lo de siempre" seleccionada={energia === "media"} onElegir={() => elegirEnergia("media")} deshabilitada={bloqueado} />
                <OpcionChip icono={<BatteryFull size={22} />} titulo="Con mucha energía" detalle="Hoy me siento imparable" seleccionada={energia === "alta"} onElegir={() => elegirEnergia("alta")} deshabilitada={bloqueado} />
              </div>
            </>
          )}

          {paso === 1 && (
            <>
              <Titular marcado="¿Qué te pesa [acento]más[/acento] últimamente?" sub="Elige lo que más se parece a ti ahora." />
              <div role="radiogroup" aria-label="Lo que más te pesa" className="mt-6 flex flex-col gap-3">
                <OpcionChip icono={<Inbox size={22} />} titulo="Lista llena de pendientes" detalle="Se acumulan y me agobian" seleccionada={dolor === "lista"} onElegir={() => elegirDolor("lista")} deshabilitada={bloqueado} />
                <OpcionChip icono={<Hourglass size={22} />} titulo="No saber por dónde empezar" detalle="Me quedo mirando la pantalla" seleccionada={dolor === "empezar"} onElegir={() => elegirDolor("empezar")} deshabilitada={bloqueado} />
                <OpcionChip icono={<Moon size={22} />} titulo="La culpa al cerrar el día" detalle="Siento que no hice nada" seleccionada={dolor === "culpa"} onElegir={() => elegirDolor("culpa")} deshabilitada={bloqueado} />
                <OpcionChip icono={<PencilLine size={22} />} titulo="Otra cosa" detalle="Escríbela con tus palabras" seleccionada={dolor === "otra"} onElegir={() => elegirDolor("otra")} />
                {dolor === "otra" && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      continuarDolorLibre();
                    }}
                  >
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
                    <p role="status" className="mt-2 min-h-6 text-base text-[var(--text-secondary)]">{aviso}</p>
                  </form>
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
                    onClick={() => {
                      setTarea(s);
                      setAviso("");
                    }}
                    className="min-h-11 rounded-full border border-[var(--text-tertiary)] bg-[var(--surface)] px-4 text-base font-medium text-[var(--text-primary)] [touch-action:manipulation]"
                  >
                    {s}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  continuarTarea();
                }}
              >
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
                <p role="status" className="mt-2 min-h-6 text-base text-[var(--text-secondary)]">{aviso}</p>
              </form>
            </>
          )}

          {paso === 3 && <Armando energia={energia} tarea={tarea} reducir={!!reducir} />}

          {paso === 4 && energia && <Resultado energia={energia} tarea={tarea} dolor={dolor} dolorTexto={dolorTexto} />}
        </motion.div>
      </AnimatePresence>
    </Marco>
  );
}

function Armando({ energia, tarea, reducir }: { energia: Energia | null; tarea: string; reducir: boolean }) {
  const [hechas, setHechas] = useState(0);
  useEffect(() => {
    const t = [setTimeout(() => setHechas(1), 900), setTimeout(() => setHechas(2), 2100), setTimeout(() => setHechas(3), 3300)];
    return () => t.forEach(clearTimeout);
  }, []);
  const lineas = [
    `Midiendo tu energía: ${energia ? ENERGIA_ETIQUETA[energia] : "—"}`,
    "Eligiendo lo que cabe hoy",
    `Partiendo «${tarea}» en pasos de 2 minutos`,
  ];
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
      <Dial progreso={1} duracion={reducir ? 0 : DURACION_ARMANDO} className="w-44" etiqueta="Armando tu primer día" />
      <h1 className="text-balance text-3xl font-bold leading-tight [font-family:var(--font-display)]">Armando tu primer día</h1>
      <ul className="flex w-full max-w-xs flex-col gap-3 text-left" aria-live="polite">
        {lineas.map((l, i) => {
          const hecha = hechas > i;
          const activa = hechas === i;
          return (
            <li key={l} className={`flex items-start gap-3 text-lg transition-colors duration-300 ${hecha ? "text-[var(--text-primary)]" : activa ? "text-[var(--text-secondary)]" : "text-[var(--text-tertiary)]"}`}>
              <span
                aria-hidden="true"
                className={`mt-1 flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-[var(--accent)] transition-colors duration-300 ${hecha ? "bg-[var(--accent)] text-[var(--bg)]" : "bg-transparent"} ${activa && !reducir ? "animate-pulse" : ""}`}
              >
                {hecha && <Check size={12} strokeWidth={3.4} />}
              </span>
              {l}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Resultado({ energia, tarea, dolor, dolorTexto }: { energia: Energia; tarea: string; dolor: Dolor | null; dolorTexto: string }) {
  const [a, b] = TAREAS_EJEMPLO[energia];
  const pasos = pasosPara(tarea);
  const frase = dolor && dolor !== "otra" ? DOLOR_FRASE[dolor] : dolorTexto.trim() ? dolorTexto.trim().toLowerCase() : null;
  return (
    <>
      <div className="mt-1 flex justify-center">
        <Amanecer />
      </div>
      <Titular marcado="Tu primer día sin [acento]rojo[/acento] está listo" sub={frase ? `Hecho con tus 3 respuestas, pensado para «${frase}».` : "Hecho con tus 3 respuestas."} />

      <section aria-label="Tus 3 de hoy" className="mt-5 rounded-[var(--radius-card)] p-4 shadow-[var(--shadow-1)]" style={BORDE_DEGRADE}>
        <h2 className="flex items-center gap-2 text-base font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
          <ListChecks size={18} aria-hidden="true" /> Tus 3 de hoy · energía {ENERGIA_ETIQUETA[energia].toLowerCase()}
        </h2>
        <ul className="mt-3 flex flex-col gap-2">
          {[
            { t: tarea, etiqueta: "Tu tarea, en pasos" },
            { t: a, etiqueta: "Ejemplo" },
            { t: b, etiqueta: "Ejemplo" },
          ].map(({ t, etiqueta }, i) => (
            <li key={t} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[var(--radius-button)] bg-[var(--bg)] px-4 py-3 text-xl font-semibold">
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-[var(--accent)]" />
              <span className="min-w-0 flex-1 basis-40 leading-snug">{t}</span>
              <span className={`shrink-0 rounded-full px-2 py-1 text-sm font-semibold ${i === 0 ? "bg-[var(--chip-bg)] text-[var(--accent)]" : "bg-[var(--surface-2)] text-[var(--text-secondary)]"}`}>{etiqueta}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Tu tarea en pasos de 2 minutos" className="mt-4 rounded-[var(--radius-card)] border border-[var(--surface-2)] bg-[var(--surface)] p-4 shadow-[var(--shadow-1)]">
        <h2 className="flex items-center gap-2 text-base font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
          <Sparkles size={18} aria-hidden="true" /> Pasos de ejemplo · vista previa
        </h2>
        <ol className="mt-3 flex flex-col gap-3">
          {pasos.map((p, i) => (
            <li key={p} className="flex items-start gap-3 text-xl leading-snug">
              <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--chip-bg)] text-base font-bold text-[var(--accent)]">{i + 1}</span>
              {p}
            </li>
          ))}
        </ol>
        <p className="mt-3 text-base text-[var(--text-secondary)]">En la app, la IA adapta estos pasos a tu tarea.</p>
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
