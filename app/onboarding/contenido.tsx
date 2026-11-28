"use client";

// ONBOARDING (Modelo 2 de 02C: preview sin cuenta → paywall → entrada), versión 2.
// Hace los 5 trabajos de 02B: segmentar → personalizar → ACTIVAR (primera victoria en vivo) → crear deseo → preparar el pago.
// Pasos: 1 dolor · 2 sentimiento · 3 espejo (sin pregunta) · 4 energía · 5 tarea · 6 aviso de la mañana · 7 armando · 8 primera victoria → paywall.
// La "IA" de esta vista previa son plantillas por tipo de tarea (rotuladas); la IA real se conecta en la Sesión 6.

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Briefcase, Check, Frown, Hourglass, Inbox, ListChecks, Moon, PencilLine, Repeat, Sparkles, Sun, Sunrise, TrendingDown, Weight, BatteryFull, BatteryLow, BatteryMedium } from "lucide-react";
import { Aparece, BarraSuperior, BORDE_DEGRADE, BotonPrimario, Cascada, EASE, Marco, OpcionChip, Titular } from "@/components/funnel/ui";
import { Dial } from "@/components/funnel/Dial";
import { Amanecer, CaminoPiedras, Nube } from "@/components/landing/Ilustraciones";
import { ENERGIA_ETIQUETA, guardarRespuestas, leerRespuestas, planDesdeTexto, type Dolor, type Energia, type Friccion, type Momento } from "@/lib/funnel";
import { registrar } from "@/lib/events";
import { pasosPara } from "@/lib/pasos";
import { pedirPasos, type RespuestaPasos } from "@/lib/ia/cliente";

type Paso = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
const PROGRESO: Record<Paso, number> = { 0: 0.08, 1: 0.2, 2: 0.32, 3: 0.45, 4: 0.58, 5: 0.7, 6: 0.82, 7: 1 };
const PROGRESO_ENERGIA: Record<Energia, number> = { baja: 1 / 3, media: 2 / 3, alta: 1 };
const DURACION_ARMANDO = 3.8;

const SUGERENCIAS = ["Ordenar mis finanzas del mes", "Enviar esa propuesta pendiente", "Empezar mi proyecto personal"];

// Reflejo de la respuesta de dolor (lenguaje de FICHA-AVATAR.md, sin estadísticas inventadas).
const ESPEJO_DOLOR: Record<Exclude<Dolor, "otra">, string> = {
  lista: "Ver decenas de pendientes en rojo da ansiedad a cualquiera.",
  empezar: "Cuando todo pesa igual, es normal no saber por dónde empezar.",
  cierre: "Es muy fácil terminar el día sintiendo que no hiciste lo importante.",
  abandono: "Si ya probaste otras apps y las dejaste, no fuiste tú: muchas castigan lo que no haces.",
};
const ESPEJO_FRICCION: Record<Friccion, string> = {
  culpa: "Y la culpa que arrastras al día siguiente no te ayuda a avanzar.",
  ritmo: "Y perder el ritmo toda la semana por un mal día cansa más que el propio día.",
  regano: "Y las apps que regañan con marcas en rojo no motivan: agobian.",
};
const FRASE_DOLOR_LIBRE = (t: string) => `«${t}» pesa, y mucha gente lo siente igual.`;
// Cada dolor se devuelve en positivo (lo que se gana), nunca como el problema repetido.
const DOLOR_FRASE: Record<Exclude<Dolor, "otra">, string> = {
  lista: "Para abrir tu día sin una lista en rojo",
  empezar: "Para que sepas por dónde empezar",
  cierre: "Para que hoy sí sientas que hiciste lo importante",
  abandono: "Para que volver mañana no cueste",
};

const TAREAS_EJEMPLO: Record<Energia, [string, string]> = {
  baja: ["Responder a Valeria", "Pagar la factura de internet"],
  media: ["Escribir el guion del reel", "Responder a Valeria"],
  alta: ["Grabar el reel de la semana", "Plan de contenidos del mes"],
};

// Cuántas cosas caben hoy según la energía: es lo que promete el paso de energía.
const CUPO: Record<Energia, number> = { baja: 1, media: 2, alta: 3 };
const CUPO_FRASE: Record<Energia, string> = {
  baja: "Con poca energía, solo una cosa. Lo demás espera sin culpa.",
  media: "Con energía media, dos cosas. Lo demás espera sin culpa.",
  alta: "Con mucha energía, tres prioridades. Lo demás espera sin culpa.",
};

export function Contenido() {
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
  // Los 3 pasos de la primera victoria llegan de la IA real mientras corre "Armando tu primer día".
  const [respuesta, setRespuesta] = useState<RespuestaPasos | null>(null);

  useEffect(() => {
    const plan = planDesdeTexto(params.get("plan"));
    if (plan) guardarRespuestas({ plan });
    registrar("onboarding_iniciado", { plan: plan ?? "sin_plan" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function ir(destino: Paso, dir: 1 | -1 = 1) {
    setDireccion(dir);
    setAviso("");
    if (destino === 6) setRespuesta(null);
    setPaso(destino);
    // Cada paso hacia adelante deja una marca en el historial: así el botón atrás del móvil vuelve un paso.
    if (dir !== 1 || typeof window === "undefined") return;
    // "armando" (desde el aviso) y el resultado no apilan una entrada nueva: así atrás desde el resultado va a un paso con sentido.
    if (destino === 7 || (destino === 6 && paso === 5)) window.history.replaceState({ pasoOnb: destino }, "");
    else window.history.pushState({ pasoOnb: destino }, "");
  }

  useEffect(() => {
    function alVolver(e: PopStateEvent) {
      const p = (e.state as { pasoOnb?: number } | null)?.pasoOnb;
      setDireccion(-1);
      setAviso("");
      setPaso(typeof p === "number" ? ((p === 6 || p === 7 ? 4 : p) as Paso) : 0);
    }
    window.addEventListener("popstate", alVolver);
    return () => window.removeEventListener("popstate", alVolver);
  }, []);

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
    ir(momento ? 6 : 5); // si ya eligió su aviso, no se le vuelve a preguntar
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
    registrar("onboarding_paso_completado", { paso: 6, respuesta: m });
    avanzarTras(400, 6);
  }

  // El espejo cuenta como visto al entrar.
  useEffect(() => {
    if (paso === 2) registrar("espejo_visto", { dolor: dolor ?? "sin_dato", friccion: friccion ?? "sin_dato" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paso]);

  // Pantalla "armando tu primer día": dura ~4 s y, mientras tanto, se piden los pasos a la IA real (con plantillas de respaldo).
  // Pasa sola al resultado cuando se cumplió el tiempo Y ya hay respuesta (la petición tiene su propio límite de espera).
  useEffect(() => {
    if (paso !== 6) return;
    let vivo = true;
    let tiempoCumplido = false;
    let recibida: RespuestaPasos | null = null;
    const avanzar = () => {
      if (!vivo || !tiempoCumplido || !recibida) return;
      if (recibida.tipo === "pasos") guardarRespuestas({ pasos: recibida.pasos, pasosOrigen: recibida.origen });
      registrar("resultado_visto", { energia: energia ?? "sin_dato", origen: recibida.tipo === "pasos" ? recibida.origen : "cuidado" });
      ir(7);
    };
    const t = setTimeout(() => {
      tiempoCumplido = true;
      avanzar();
    }, reducir ? 600 : (DURACION_ARMANDO + 0.5) * 1000);
    pedirPasos({ tarea, variante: 0, modo: "onboarding" }).then((r) => {
      if (!vivo) return;
      recibida = r;
      setRespuesta(r);
      avanzar();
    });
    return () => {
      vivo = false;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paso]);

  const variantes = {
    entra: (d: number) => ({ opacity: 0, x: reducir ? 0 : 40 * d }),
    centro: { opacity: 1, x: 0 },
    sale: (d: number) => ({ opacity: 0, x: reducir ? 0 : -24 * d }),
  };

  // El atrás de la pantalla es el mismo que el del teléfono.
  const atras = paso === 0 || paso === 6 ? undefined : () => window.history.back();

  const pie =
    paso === 1 && dolor === "otra" ? (
      <BotonPrimario onClick={continuarDolorLibre}>Continuar</BotonPrimario>
    ) : paso === 2 ? (
      <BotonPrimario onClick={() => ir(3)}>Seguir</BotonPrimario>
    ) : paso === 4 ? (
      <BotonPrimario onClick={continuarTarea}>Partir mi tarea</BotonPrimario>
    ) : paso === 7 ? (
      <div className="flex flex-col gap-2">
        <BotonPrimario href="/paywall">Guardar mi día gratis</BotonPrimario>
        <p className="text-center text-base text-[var(--text-secondary)]">7 días gratis · después $4,99/mes</p>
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
              <Cascada role="radiogroup" label="Lo que pasa al abrir tu lista" className="mt-6 flex flex-col gap-4">
                <Aparece><OpcionChip icono={<Inbox size={22} />} titulo="Veo decenas de pendientes en rojo y me da ansiedad" seleccionada={dolor === "lista"} onElegir={() => elegirDolor("lista")} deshabilitada={bloqueado} /></Aparece>
                <Aparece><OpcionChip icono={<Hourglass size={22} />} titulo="Tengo mil cosas en la cabeza y no sé por dónde empezar" seleccionada={dolor === "empezar"} onElegir={() => elegirDolor("empezar")} deshabilitada={bloqueado} /></Aparece>
                <Aparece><OpcionChip icono={<Moon size={22} />} titulo="Termino el día sin sentir que hice lo importante" seleccionada={dolor === "cierre"} onElegir={() => elegirDolor("cierre")} deshabilitada={bloqueado} /></Aparece>
                <Aparece><OpcionChip icono={<Repeat size={22} />} titulo="Pruebo apps nuevas y las abandono a los pocos días" seleccionada={dolor === "abandono"} onElegir={() => elegirDolor("abandono")} deshabilitada={bloqueado} /></Aparece>
                <Aparece><OpcionChip icono={<PencilLine size={22} />} titulo="Otra cosa" detalle="Escríbela con tus palabras" seleccionada={dolor === "otra"} onElegir={() => elegirDolor("otra")} /></Aparece>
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
                      maxLength={80}
                      value={dolorTexto}
                      onChange={(e) => setDolorTexto(e.target.value)}
                      placeholder="Cuéntame con tus palabras"
                      aria-label="Lo que pasa al abrir tu lista, con tus palabras"
                      className="h-14 w-full rounded-[var(--radius-button)] border border-[var(--text-tertiary)] bg-[var(--surface)] px-4 text-xl outline-none placeholder:text-[var(--text-secondary)] focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                    />
                    <p role="status" className="mt-2 min-h-6 text-base text-[var(--text-secondary)]">{aviso}</p>
                  </form>
                )}
              </Cascada>
            </>
          )}

          {/* 2 · Culpa y fricción */}
          {paso === 1 && (
            <>
              <Titular marcado="¿Qué sientes cuando no logras [acento]todo[/acento] lo que planeaste?" sub="Una respuesta, sin juicios." />
              <Cascada role="radiogroup" label="Cómo te sientes" className="mt-6 flex flex-col gap-4">
                <Aparece><OpcionChip icono={<Weight size={22} />} titulo="Culpa: la arrastro al día siguiente" seleccionada={friccion === "culpa"} onElegir={() => elegirFriccion("culpa")} deshabilitada={bloqueado} /></Aparece>
                <Aparece><OpcionChip icono={<TrendingDown size={22} />} titulo="Frustración: pierdo el ritmo toda la semana" seleccionada={friccion === "ritmo"} onElegir={() => elegirFriccion("ritmo")} deshabilitada={bloqueado} /></Aparece>
                <Aparece><OpcionChip icono={<Frown size={22} />} titulo="Agobio: las apps me regañan con marcas en rojo" seleccionada={friccion === "regano"} onElegir={() => elegirFriccion("regano")} deshabilitada={bloqueado} /></Aparece>
              </Cascada>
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
                En RESPIRO, <strong>lo que no haces hoy no se vuelve rojo</strong>: pasa a tu Sala de espera, un rincón tranquilo donde lo pendiente descansa sin culpa, y mañana empiezas de cero.
              </p>
            </div>
          )}

          {/* 4 · Calibración de energía */}
          {paso === 3 && (
            <>
              <Titular marcado="Para empezar hoy: ¿cómo está tu [acento]batería[/acento] ahora?" sub="Con esto decido cuántas cosas caben en tu día. Toca la ruleta o elige abajo." />
              <Dial progreso={energia ? PROGRESO_ENERGIA[energia] : 0} onNivel={(n) => elegirEnergia(n === 1 ? "baja" : n === 2 ? "media" : "alta")} className="mt-2 w-36" etiqueta={energia ? `Energía ${ENERGIA_ETIQUETA[energia]}` : "Medidor de energía, aún sin elegir"} />
              <Cascada role="radiogroup" label="Tu energía de hoy" className="mt-2 flex flex-col gap-4">
                <Aparece><OpcionChip icono={<BatteryLow size={22} />} titulo="Con poca energía" detalle="Solo lo esencial" seleccionada={energia === "baja"} onElegir={() => elegirEnergia("baja")} deshabilitada={bloqueado} /></Aparece>
                <Aparece><OpcionChip icono={<BatteryMedium size={22} />} titulo="Con energía media" detalle="Ritmo constante" seleccionada={energia === "media"} onElegir={() => elegirEnergia("media")} deshabilitada={bloqueado} /></Aparece>
                <Aparece><OpcionChip icono={<BatteryFull size={22} />} titulo="Con mucha energía" detalle="Listo para avanzar" seleccionada={energia === "alta"} onElegir={() => elegirEnergia("alta")} deshabilitada={bloqueado} /></Aparece>
              </Cascada>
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
                  maxLength={80}
                  value={tarea}
                  onChange={(e) => setTarea(e.target.value)}
                  placeholder="Ej.: ordenar mis finanzas"
                  aria-label="Una tarea que llevas días posponiendo"
                  className="mt-6 h-14 w-full rounded-[var(--radius-button)] border border-[var(--text-tertiary)] bg-[var(--surface)] px-4 text-xl outline-none placeholder:text-[var(--text-secondary)] focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                />
                <p role="status" className="mt-2 min-h-6 text-base text-[var(--text-secondary)]">{aviso}</p>
              </form>
              <p className="mt-2 text-base leading-snug text-[var(--text-secondary)]">
                Lo que escribas se envía a una IA para partirlo en pasos.{" "}
                <Link href="/aviso-ia" className="inline-block py-2 underline underline-offset-4">
                  Aviso de la IA
                </Link>
              </p>
            </>
          )}

          {paso === 6 && (
            <Armando
              energia={energia}
              tarea={tarea}
              reducir={!!reducir}
              lista={respuesta !== null}
              saltar={() => {
                const r = { tipo: "pasos" as const, pasos: pasosPara(tarea).pasos, origen: "plantilla" as const };
                setRespuesta(r);
                guardarRespuestas({ pasos: r.pasos, pasosOrigen: r.origen });
                ir(7);
              }}
            />
          )}

          {paso === 7 && energia && (
            <Resultado
              energia={energia}
              tarea={tarea}
              dolor={dolor}
              dolorTexto={dolorTexto}
              hechos={hechos}
              marcar={marcar}
              cambiarTarea={() => window.history.back()}
              pasosIA={respuesta?.tipo === "pasos" ? respuesta.pasos : undefined}
              origen={respuesta?.tipo === "pasos" ? respuesta.origen : undefined}
              cuidado={respuesta?.tipo === "cuidado" ? respuesta.mensaje : undefined}
            />
          )}

          {/* 6 · Aviso de la mañana (micro-compromiso: la pregunta de anclaje de 02B) */}
          {paso === 5 && (
            <>
              <div className="mt-1 flex justify-center">
                <Amanecer />
              </div>
              <Titular marcado="¿Cuándo quieres tu [acento]aviso de la mañana[/acento]?" sub="Queda guardado para cuando activemos los avisos." />
              <Cascada role="radiogroup" label="Cuándo quieres tu aviso" className="mt-6 flex flex-col gap-4">
                <Aparece><OpcionChip icono={<Sunrise size={22} />} titulo="Al despertar" detalle="Antes de mirar el móvil" seleccionada={momento === "despertar"} onElegir={() => elegirMomento("despertar")} deshabilitada={bloqueado} /></Aparece>
                <Aparece><OpcionChip icono={<Briefcase size={22} />} titulo="Al empezar a trabajar" detalle="Cuando abres el computador" seleccionada={momento === "trabajo"} onElegir={() => elegirMomento("trabajo")} deshabilitada={bloqueado} /></Aparece>
                <Aparece><OpcionChip icono={<Sun size={22} />} titulo="Mientras desayuno" detalle="Un momento tranquilo" seleccionada={momento === "mediodia"} onElegir={() => elegirMomento("mediodia")} deshabilitada={bloqueado} /></Aparece>
              </Cascada>
              <button type="button" onClick={() => ir(6)} className="mt-3 flex min-h-11 items-center self-center text-lg text-[var(--text-secondary)] underline underline-offset-4">
                Elegir después
              </button>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </Marco>
  );
}

function Armando({ energia, tarea, reducir, lista, saltar }: { energia: Energia | null; tarea: string; reducir: boolean; lista: boolean; saltar: () => void }) {
  const [avance, setAvance] = useState(0);
  const [tarda, setTarda] = useState(false);
  useEffect(() => {
    const t = [setTimeout(() => setAvance(1), 900), setTimeout(() => setAvance(2), 2100), setTimeout(() => setAvance(3), 3300), setTimeout(() => setTarda(true), 6000)];
    return () => t.forEach(clearTimeout);
  }, []);
  // la última línea solo se marca cuando los pasos ya llegaron
  const hechas = avance === 3 && !lista ? 2 : avance;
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
      <div className="min-h-11">
        {tarda && !lista && (
          <button type="button" onClick={saltar} className="flex min-h-11 items-center text-lg font-semibold text-[var(--accent)] underline underline-offset-4">
            Seguir con pasos de ejemplo
          </button>
        )}
      </div>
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
  pasosIA,
  origen,
  cuidado,
}: {
  energia: Energia;
  tarea: string;
  dolor: Dolor | null;
  dolorTexto: string;
  hechos: boolean[];
  marcar: (i: number) => void;
  cambiarTarea: () => void;
  pasosIA?: string[];
  origen?: "ia" | "plantilla";
  cuidado?: string;
}) {
  const [a, b] = TAREAS_EJEMPLO[energia];
  const plantilla = pasosPara(tarea);
  const pasos = pasosIA ?? plantilla.pasos;
  const generico = pasosIA ? false : plantilla.generico;
  const lista = [{ t: tarea, etiqueta: "Tu tarea" }, { t: a, etiqueta: "Ejemplo" }, { t: b, etiqueta: "Ejemplo" }].slice(0, CUPO[energia]);
  const frase = dolor && dolor !== "otra" ? DOLOR_FRASE[dolor] : dolorTexto.trim() ? "Pensado para lo que hoy te pesa" : null;
  const hechosN = hechos.filter(Boolean).length;
  return (
    <>
      <Titular
        marcado="Tu primera tarea, en pasos de [acento]2 minutos[/acento]"
        sub={`${frase ? `${frase}. ` : ""}${CUPO[energia] === 1 ? "Hoy cabe 1 cosa" : `Hoy caben ${CUPO[energia]} cosas`}: empieza por este paso.`}
        compacto
      />

      {cuidado ? (
        <section aria-label="Un momento" className="mt-6 rounded-[var(--radius-card)] bg-[var(--chip-bg)] p-5 shadow-[var(--shadow-1)]">
          <p className="text-xl leading-snug">{cuidado}</p>
          <button type="button" onClick={cambiarTarea} className="mt-2 flex min-h-11 items-center text-lg font-semibold text-[var(--accent-strong)] underline underline-offset-4">
            Cambiar mi tarea
          </button>
        </section>
      ) : (
      <section aria-label="Tu tarea en pasos de 2 minutos" className="mt-4 rounded-[var(--radius-card)] p-4 shadow-[var(--shadow-1)]" style={BORDE_DEGRADE}>
          <div className="flex justify-center [&>svg]:h-8 [&>svg]:w-auto">
            <CaminoPiedras hechos={hechosN} total={pasos.length} />
          </div>
          <h2 className="flex items-start gap-2 text-xl font-semibold leading-snug">
            <Sparkles size={20} aria-hidden="true" className="mt-1 shrink-0 text-[var(--accent)]" />
            {tarea}
          </h2>
          <motion.ol initial="oculto" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } }} className="mt-3 flex flex-col gap-2">
            {pasos.map((p, i) => (
              <motion.li key={p} variants={{ oculto: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}>
                <motion.button
                  type="button"
                  role="checkbox"
                  aria-checked={hechos[i]}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => marcar(i)}
                  className={`flex min-h-14 w-full items-center gap-3 rounded-[var(--radius-button)] border-2 px-3 py-2 text-left text-xl leading-snug transition-colors duration-200 [touch-action:manipulation] ${
                    hechos[i] ? "border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_10%,var(--surface))] text-[var(--text-secondary)]" : i === 0 ? "border-[var(--accent)] bg-[var(--bg)] shadow-[0_0_0_4px_color-mix(in_oklab,var(--accent)_16%,transparent)]" : "border-[var(--surface-2)] bg-[var(--bg)]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-[var(--accent)] ${hechos[i] ? "bg-[var(--accent)] text-[var(--bg)]" : "bg-transparent text-[var(--accent)]"}`}
                  >
                    {hechos[i] ? (
                      <motion.span initial={{ scale: 0.3 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 16 }} className="flex">
                        <Check size={16} strokeWidth={3.4} />
                      </motion.span>
                    ) : (
                      <span className="text-base font-bold">{i + 1}</span>
                    )}
                  </span>
                  <span className={`flex-1 ${hechos[i] ? "line-through decoration-[var(--text-tertiary)]" : ""}`}>{p}</span>
                </motion.button>
              </motion.li>
            ))}
          </motion.ol>
          <p role="status" className="mt-2 text-lg font-semibold text-[var(--accent)] empty:mt-0">
            {hechosN === 0 ? "" : hechosN === 1 ? "Primer paso hecho. Así se empieza." : hechosN === 2 ? "Dos pasos. Vas con ritmo." : "Tarea terminada, sin una marca roja."}
          </p>
          <p className="text-base text-[var(--text-secondary)]">{origen === "ia" ? "Pasos pensados para tu tarea." : generico ? "Así se empieza cualquier tarea. En la app, la IA adapta los pasos a la tuya." : "Pasos de ejemplo: en la app, la IA los adapta a tu tarea."}</p>
          <button type="button" onClick={cambiarTarea} className="mt-1 flex min-h-11 items-center text-lg font-semibold text-[var(--accent)] underline underline-offset-4">
            Cambiar mi tarea
          </button>
        </section>
      )}

      <section aria-label="Tu día de hoy" className="mt-6 rounded-[var(--radius-card)] border border-[var(--surface-2)] bg-[var(--surface)] p-4 shadow-[var(--shadow-1)]">
        <h2 className="flex items-center gap-2 text-base font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
          <ListChecks size={18} aria-hidden="true" /> Tu día · energía {ENERGIA_ETIQUETA[energia].toLowerCase()}
        </h2>
        <ul className="mt-3 flex flex-col gap-2">
          {lista.map(({ t, etiqueta }) => (
            <li key={t} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[var(--radius-button)] bg-[var(--bg)] px-4 py-3 text-xl font-semibold">
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-[var(--accent)]" />
              <span className="min-w-0 flex-1 basis-40 leading-snug">{t}</span>
              <span className="shrink-0 rounded-full bg-[var(--surface-2)] px-2 py-1 text-sm font-semibold text-[var(--text-secondary)]">{etiqueta}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-base leading-snug text-[var(--text-secondary)]">{CUPO_FRASE[energia]}</p>
      </section>

      <p className="mt-6 flex items-start gap-3 rounded-[var(--radius-card)] bg-[var(--chip-bg)] p-4 text-lg leading-snug text-[var(--text-secondary)]">
        <Moon size={22} color="var(--accent)" aria-hidden="true" className="mt-1 shrink-0" />
        <span>
          <strong className="text-[var(--text-primary)]">Lo que no alcances esta noche</strong> descansa en tu Sala de espera. Nada en rojo.
        </span>
      </p>
    </>
  );
}
