"use client";

// ONBOARDING (Modelo 2 de 02C: preview sin cuenta → paywall → entrada), versión 2.
// Hace los 5 trabajos de 02B: segmentar → personalizar → ACTIVAR (primera victoria en vivo) → crear deseo → preparar el pago.
// Pasos: 1 dolor · 2 fricción · 3 espejo (sin pregunta) · 4 energía · 5 tarea · 6 armando · 7 primera victoria · 8 aviso de la mañana → paywall.
// La "IA" de esta vista previa son plantillas por tipo de tarea (rotuladas); la IA real se conecta en la Sesión 6.

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Briefcase, Check, Frown, Hourglass, Inbox, ListChecks, Moon, PencilLine, Repeat, Sparkles, Sun, Sunrise, TrendingDown, Weight, BatteryFull, BatteryLow, BatteryMedium } from "lucide-react";
import { BarraSuperior, BORDE_DEGRADE, BotonPrimario, EASE, Marco, OpcionChip, Titular } from "@/components/funnel/ui";
import { Dial } from "@/components/funnel/Dial";
import { Amanecer, Nube } from "@/components/landing/Ilustraciones";
import { ENERGIA_ETIQUETA, guardarRespuestas, leerRespuestas, planDesdeTexto, type Dolor, type Energia, type Friccion, type Momento } from "@/lib/funnel";
import { registrar } from "@/lib/events";

type Paso = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
const PROGRESO: Record<Paso, number> = { 0: 0.08, 1: 0.2, 2: 0.32, 3: 0.46, 4: 0.6, 5: 0.75, 6: 0.88, 7: 1 };
const PROGRESO_ENERGIA: Record<Energia, number> = { baja: 1 / 3, media: 2 / 3, alta: 1 };
const DURACION_ARMANDO = 3.8;

const SUGERENCIAS = ["Ordenar mis finanzas del mes", "Enviar esa propuesta pendiente", "Empezar mi proyecto personal"];

// Reflejo de la respuesta de dolor (lenguaje de FICHA-AVATAR.md, sin estadísticas inventadas).
const ESPEJO_DOLOR: Record<Exclude<Dolor, "otra">, string> = {
  lista: "Ver decenas de pendientes atrasados bloquea a cualquiera.",
  empezar: "Cuando todo pesa igual, es normal no saber por dónde empezar.",
  cierre: "Es muy fácil terminar el día sintiendo que no hiciste lo importante.",
  abandono: "Si ya probaste otras apps y las dejaste, no fuiste tú: casi todas castigan lo que no haces.",
};
const ESPEJO_FRICCION: Record<Friccion, string> = {
  culpa: "Y la culpa que arrastras al día siguiente no te ayuda a avanzar.",
  ritmo: "Y perder el ritmo toda la semana por un mal día cansa más que el propio día.",
  regano: "Y las marcas en rojo regañan: no motivan.",
};
const FRASE_DOLOR_LIBRE = (t: string) => `«${t}» pesa, y mucha gente lo siente igual.`;
const DOLOR_FRASE: Record<Exclude<Dolor, "otra">, string> = {
  lista: "la lista llena de pendientes",
  empezar: "no saber por dónde empezar",
  cierre: "terminar el día sin sentir que hiciste lo importante",
  abandono: "abandonar las apps a los pocos días",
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
  const router = useRouter();
  const params = useSearchParams();
  const reducir = useReducedMotion();
  const [paso, setPaso] = useState<Paso>(0);
  const [direccion, setDireccion] = useState<1 | -1>(1);
  const [previas] = useState(leerRespuestas);
  const [dolor, setDolor] = useState<Dolor | null>(previas.dolor);
  const [dolorTexto, setDolorTexto] = useState(previas.dolorTexto);
  const [friccion, setFriccion] = useState<Friccion | null>(previas.friccion);
  const [energia, setEnergia] = useState<Energia | null>(previas.energia);
  const [tarea, setTarea] = useState(previas.tarea);
  const [momento, setMomento] = useState<Momento | null>(previas.momento);
  const [hechos, setHechos] = useState<boolean[]>([false, false, false]);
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

  function avanzarTras(ms: number, destino: Paso) {
    setBloqueado(true);
    setTimeout(() => {
      setBloqueado(false);
      ir(destino);
    }, reducir ? 0 : ms);
  }

  function elegirDolor(d: Dolor) {
    if (bloqueado) return;
    setDolor(d);
    if (d === "otra") return; // abre el campo; avanza con "Continuar"
    guardarRespuestas({ dolor: d, dolorTexto: "" });
    registrar("onboarding_paso_completado", { paso: 1, respuesta: d });
    avanzarTras(320, 1);
  }

  function continuarDolorLibre() {
    if (dolorTexto.trim().length < 3) {
      setAviso("Cuéntame con tus palabras para seguir.");
      document.getElementById("dolor-libre")?.focus();
      return;
    }
    guardarRespuestas({ dolor: "otra", dolorTexto: dolorTexto.trim() });
    registrar("onboarding_paso_completado", { paso: 1, respuesta: "otra" });
    ir(1);
  }

  function elegirFriccion(f: Friccion) {
    if (bloqueado) return;
    setFriccion(f);
    guardarRespuestas({ friccion: f });
    registrar("onboarding_paso_completado", { paso: 2, respuesta: f });
    avanzarTras(320, 2);
  }

  function elegirEnergia(e: Energia) {
    if (bloqueado) return;
    setEnergia(e);
    guardarRespuestas({ energia: e });
    registrar("onboarding_paso_completado", { paso: 4, respuesta: e });
    avanzarTras(480, 4);
  }

  function continuarTarea() {
    if (tarea.trim().length < 3) {
      setTarea(SUGERENCIAS[0]);
      setAviso("Te dejé una sugerencia: cámbiala si quieres y toca Partir mi tarea.");
      document.getElementById("tarea-bloqueada")?.focus();
      return;
    }
    guardarRespuestas({ tarea: tarea.trim() });
    registrar("onboarding_paso_completado", { paso: 5, respuesta: "tarea_escrita" });
    setHechos([false, false, false]);
    ir(5);
  }

  function marcar(i: number) {
    setHechos((h) => {
      const n = [...h];
      n[i] = !n[i];
      if (i === 0 && n[0]) registrar("primer_paso_hecho", { energia: energia ?? "sin_dato" });
      return n;
    });
  }

  function elegirMomento(m: Momento) {
    if (bloqueado) return;
    setMomento(m);
    guardarRespuestas({ momento: m });
    registrar("onboarding_paso_completado", { paso: 8, respuesta: m });
    setBloqueado(true);
    setTimeout(() => router.push("/paywall"), reducir ? 0 : 400);
  }

  // El espejo cuenta como visto al entrar.
  useEffect(() => {
    if (paso === 2) registrar("espejo_visto", { dolor: dolor ?? "sin_dato", friccion: friccion ?? "sin_dato" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paso]);

  // Pantalla "armando tu primer día": ~4 s y pasa sola al resultado (primera victoria).
  useEffect(() => {
    if (paso !== 5) return;
    const t = setTimeout(() => {
      registrar("resultado_visto", { energia: energia ?? "sin_dato" });
      ir(6);
    }, reducir ? 600 : (DURACION_ARMANDO + 0.5) * 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paso]);

  const variantes = {
    entra: (d: number) => ({ opacity: 0, x: reducir ? 0 : 40 * d }),
    centro: { opacity: 1, x: 0 },
    sale: (d: number) => ({ opacity: 0, x: reducir ? 0 : -24 * d }),
  };

  const atras = paso === 0 || paso === 5 ? undefined : () => ir((paso === 6 ? 4 : paso - 1) as Paso, -1);

  const pie =
    paso === 1 && dolor === "otra" ? (
      <BotonPrimario onClick={continuarDolorLibre}>Continuar</BotonPrimario>
    ) : paso === 2 ? (
      <BotonPrimario onClick={() => ir(3)}>Seguir</BotonPrimario>
    ) : paso === 4 ? (
      <BotonPrimario onClick={continuarTarea}>Partir mi tarea</BotonPrimario>
    ) : paso === 6 ? (
      <div className="flex flex-col gap-2">
        <BotonPrimario onClick={() => ir(7)}>Guardar mi primer día</BotonPrimario>
        <p className="text-center text-base text-[var(--text-secondary)]">7 días gratis · hoy no pagas nada</p>
      </div>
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
          {/* 1 · Diagnóstico del dolor */}
          {paso === 0 && (
            <>
              <Titular marcado="¿Qué pasa cuando abres tu lista de tareas [acento]hoy[/acento]?" sub="Elige lo que más se parece a ti." />
              <div role="radiogroup" aria-label="Lo que pasa al abrir tu lista" className="mt-5 flex flex-col gap-3">
                <OpcionChip icono={<Inbox size={22} />} titulo="Veo decenas de pendientes atrasados y me bloqueo" seleccionada={dolor === "lista"} onElegir={() => elegirDolor("lista")} deshabilitada={bloqueado} />
                <OpcionChip icono={<Hourglass size={22} />} titulo="Tengo mil cosas en la cabeza y no sé por dónde empezar" seleccionada={dolor === "empezar"} onElegir={() => elegirDolor("empezar")} deshabilitada={bloqueado} />
                <OpcionChip icono={<Moon size={22} />} titulo="Termino el día sin sentir que hice lo importante" seleccionada={dolor === "cierre"} onElegir={() => elegirDolor("cierre")} deshabilitada={bloqueado} />
                <OpcionChip icono={<Repeat size={22} />} titulo="Pruebo apps nuevas y las abandono a los pocos días" seleccionada={dolor === "abandono"} onElegir={() => elegirDolor("abandono")} deshabilitada={bloqueado} />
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
                      aria-label="Lo que pasa al abrir tu lista, con tus palabras"
                      className="h-14 w-full rounded-[var(--radius-button)] border border-[var(--text-tertiary)] bg-[var(--surface)] px-4 text-xl outline-none focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                    />
                    <p role="status" className="mt-2 min-h-6 text-base text-[var(--text-secondary)]">{aviso}</p>
                  </form>
                )}
              </div>
            </>
          )}

          {/* 2 · Culpa y fricción */}
          {paso === 1 && (
            <>
              <Titular marcado="¿Cómo te sientes cuando no logras [acento]todo[/acento] lo que planeaste?" sub="Una respuesta, sin juicios." />
              <div role="radiogroup" aria-label="Cómo te sientes" className="mt-5 flex flex-col gap-3">
                <OpcionChip icono={<Weight size={22} />} titulo="Culpable: arrastro esa carga al día siguiente" seleccionada={friccion === "culpa"} onElegir={() => elegirFriccion("culpa")} deshabilitada={bloqueado} />
                <OpcionChip icono={<TrendingDown size={22} />} titulo="Frustrado: pierdo el ritmo toda la semana" seleccionada={friccion === "ritmo"} onElegir={() => elegirFriccion("ritmo")} deshabilitada={bloqueado} />
                <OpcionChip icono={<Frown size={22} />} titulo="Las apps me regañan con sus marcas en rojo" seleccionada={friccion === "regano"} onElegir={() => elegirFriccion("regano")} deshabilitada={bloqueado} />
              </div>
            </>
          )}

          {/* 3 · Pantalla espejo (sin pregunta) */}
          {paso === 2 && (
            <div className="flex flex-1 flex-col justify-center gap-5 text-center">
              <div className="flex justify-center">
                <Nube />
              </div>
              <h1 className="text-balance text-4xl font-bold leading-tight [font-family:var(--font-display)]">
                No te falta <span className="text-[var(--accent)]">fuerza de voluntad</span>
              </h1>
              <p className="text-xl leading-snug text-[var(--text-secondary)]">
                {dolor === "otra" ? FRASE_DOLOR_LIBRE(dolorTexto.trim() || "Eso") : dolor ? ESPEJO_DOLOR[dolor] : ESPEJO_DOLOR.lista} {friccion ? ESPEJO_FRICCION[friccion] : ""}
              </p>
              <p className="rounded-[var(--radius-card)] bg-[var(--chip-bg)] p-4 text-xl leading-snug">
                En RESPIRO, <strong>lo que no haces hoy no se vuelve rojo</strong>: descansa en paz en tu Sala de espera y mañana empiezas de cero.
              </p>
            </div>
          )}

          {/* 4 · Calibración de energía */}
          {paso === 3 && (
            <>
              <Titular marcado="Para empezar hoy: ¿cómo está tu [acento]batería[/acento] ahora?" sub="Con esto elijo cuántas cosas caben en tu día." />
              <Dial progreso={energia ? PROGRESO_ENERGIA[energia] : 0} className="mt-2 w-36" etiqueta={energia ? `Energía ${ENERGIA_ETIQUETA[energia]}` : "Medidor de energía, aún sin elegir"} />
              <div role="radiogroup" aria-label="Tu energía de hoy" className="mt-2 flex flex-col gap-3">
                <OpcionChip icono={<BatteryLow size={22} />} titulo="Con poca energía" detalle="Solo lo esencial" seleccionada={energia === "baja"} onElegir={() => elegirEnergia("baja")} deshabilitada={bloqueado} />
                <OpcionChip icono={<BatteryMedium size={22} />} titulo="Con energía media" detalle="Ritmo constante" seleccionada={energia === "media"} onElegir={() => elegirEnergia("media")} deshabilitada={bloqueado} />
                <OpcionChip icono={<BatteryFull size={22} />} titulo="Con mucha energía" detalle="Listo para avanzar" seleccionada={energia === "alta"} onElegir={() => elegirEnergia("alta")} deshabilitada={bloqueado} />
              </div>
            </>
          )}

          {/* 5 · La tarea que pospones (primera victoria en vivo) */}
          {paso === 4 && (
            <>
              <Titular marcado="Escribe esa tarea que llevas [acento]días[/acento] posponiendo" sub="Te la parto en pasos de 2 minutos." />
              <div className="mt-5 flex flex-wrap gap-2">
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

          {paso === 5 && <Armando energia={energia} tarea={tarea} reducir={!!reducir} />}

          {paso === 6 && energia && (
            <Resultado
              energia={energia}
              tarea={tarea}
              dolor={dolor}
              dolorTexto={dolorTexto}
              hechos={hechos}
              marcar={marcar}
              cambiarTarea={() => ir(4, -1)}
            />
          )}

          {/* 8 · Aviso de la mañana (micro-compromiso antes del plan) */}
          {paso === 7 && (
            <>
              <div className="mt-1 flex justify-center">
                <Amanecer />
              </div>
              <Titular marcado="¿Cuándo hacemos tu [acento]check-in[/acento] de energía?" sub="Elige la hora de tu aviso de la mañana. Puedes cambiarla después." />
              <div role="radiogroup" aria-label="Cuándo quieres tu aviso" className="mt-5 flex flex-col gap-3">
                <OpcionChip icono={<Sunrise size={22} />} titulo="Al despertar" detalle="Antes de mirar el móvil" seleccionada={momento === "despertar"} onElegir={() => elegirMomento("despertar")} deshabilitada={bloqueado} />
                <OpcionChip icono={<Briefcase size={22} />} titulo="Al empezar a trabajar" detalle="Cuando abres el computador" seleccionada={momento === "trabajo"} onElegir={() => elegirMomento("trabajo")} deshabilitada={bloqueado} />
                <OpcionChip icono={<Sun size={22} />} titulo="A mediodía" detalle="Una pausa para replanear" seleccionada={momento === "mediodia"} onElegir={() => elegirMomento("mediodia")} deshabilitada={bloqueado} />
              </div>
            </>
          )}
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
    `Calibrando tu planificador a tu energía: ${energia ? ENERGIA_ETIQUETA[energia] : "—"}`,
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
            <li key={l} className={`flex items-start gap-3 text-lg transition-[color,opacity] duration-300 ${hecha ? "text-[var(--text-primary)]" : activa ? "text-[var(--text-secondary)]" : "text-[var(--text-secondary)] opacity-50"}`}>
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

function Resultado({
  energia,
  tarea,
  dolor,
  dolorTexto,
  hechos,
  marcar,
  cambiarTarea,
}: {
  energia: Energia;
  tarea: string;
  dolor: Dolor | null;
  dolorTexto: string;
  hechos: boolean[];
  marcar: (i: number) => void;
  cambiarTarea: () => void;
}) {
  const [a, b] = TAREAS_EJEMPLO[energia];
  const pasos = pasosPara(tarea);
  const frase = dolor && dolor !== "otra" ? DOLOR_FRASE[dolor] : dolorTexto.trim() ? dolorTexto.trim().toLowerCase() : null;
  const hechosN = hechos.filter(Boolean).length;
  return (
    <>
      <Titular
        marcado="Tu primera tarea, en pasos de [acento]2 minutos[/acento]"
        sub={frase ? `Pensado para «${frase}». Empieza solo por el primero.` : "Empieza solo por el primero."}
        compacto
      />

      <section aria-label="Tu tarea en pasos de 2 minutos" className="mt-4 rounded-[var(--radius-card)] p-4 shadow-[var(--shadow-1)]" style={BORDE_DEGRADE}>
        <h2 className="flex items-start gap-2 text-xl font-semibold leading-snug">
          <Sparkles size={20} aria-hidden="true" className="mt-1 shrink-0 text-[var(--accent)]" />
          {tarea}
        </h2>
        <ol className="mt-3 flex flex-col gap-2">
          {pasos.map((p, i) => (
            <li key={p}>
              <motion.button
                type="button"
                role="checkbox"
                aria-checked={hechos[i]}
                whileTap={{ scale: 0.98 }}
                onClick={() => marcar(i)}
                className={`flex min-h-14 w-full items-center gap-3 rounded-[var(--radius-button)] border-2 px-3 py-2 text-left text-xl leading-snug transition-colors duration-200 [touch-action:manipulation] ${
                  hechos[i] ? "border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_10%,var(--surface))] text-[var(--text-secondary)]" : "border-[var(--surface-2)] bg-[var(--bg)]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-[var(--accent)] ${hechos[i] ? "bg-[var(--accent)] text-[var(--bg)]" : "bg-transparent text-[var(--accent)]"}`}
                >
                  {hechos[i] ? <Check size={16} strokeWidth={3.4} /> : <span className="text-base font-bold">{i + 1}</span>}
                </span>
                <span className={`flex-1 ${hechos[i] ? "line-through decoration-[var(--text-tertiary)]" : ""}`}>{p}</span>
                {i === 0 && !hechos[0] && <span className="shrink-0 rounded-full bg-[var(--chip-bg)] px-2 py-1 text-sm font-semibold text-[var(--text-primary)]">Empieza aquí</span>}
              </motion.button>
            </li>
          ))}
        </ol>
        <p role="status" className="mt-3 min-h-7 text-lg font-semibold text-[var(--accent)]">
          {hechosN === 0 ? "" : hechosN === 1 ? "Primer paso hecho. Así se empieza." : hechosN === 2 ? "Dos pasos. Vas con ritmo." : "¡Listo! Tarea terminada, sin una marca roja."}
        </p>
        <p className="text-base text-[var(--text-secondary)]">Pasos de ejemplo: en la app, la IA los adapta a tu tarea.</p>
        <button type="button" onClick={cambiarTarea} className="mt-1 flex min-h-11 items-center text-lg font-semibold text-[var(--accent)] underline underline-offset-4">
          Cambiar mi tarea
        </button>
      </section>

      <section aria-label="Tus 3 de hoy" className="mt-4 rounded-[var(--radius-card)] border border-[var(--surface-2)] bg-[var(--surface)] p-4 shadow-[var(--shadow-1)]">
        <h2 className="flex items-center gap-2 text-base font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
          <ListChecks size={18} aria-hidden="true" /> Tus 3 de hoy · energía {ENERGIA_ETIQUETA[energia].toLowerCase()}
        </h2>
        <ul className="mt-3 flex flex-col gap-2">
          {[
            { t: tarea, etiqueta: "Tu tarea" },
            { t: a, etiqueta: "Ejemplo" },
            { t: b, etiqueta: "Ejemplo" },
          ].map(({ t, etiqueta }) => (
            <li key={t} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[var(--radius-button)] bg-[var(--bg)] px-4 py-3 text-xl font-semibold">
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-[var(--accent)]" />
              <span className="min-w-0 flex-1 basis-40 leading-snug">{t}</span>
              <span className="shrink-0 rounded-full bg-[var(--surface-2)] px-2 py-1 text-sm font-semibold text-[var(--text-secondary)]">{etiqueta}</span>
            </li>
          ))}
        </ul>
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
