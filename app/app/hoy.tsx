"use client";

// HOY — el ritual diario (M0 de 56): 1) el dato de hoy, 2) la acción de un toque (tu energía), 3) lo que cabe hoy,
// 4) lo que RESPIRO notó. Una sola misión: completar el día de hoy. Sin rojo, sin contadores de castigo.
// Niveles de texto: display 3xl · título xl · cuerpo base · etiqueta sm (máximo 4 tamaños).

import { useRef, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { BatteryFull, BatteryLow, BatteryMedium, ChevronRight, Plus, Sparkles } from "lucide-react";
import { Dial } from "@/components/funnel/Dial";
import { Aparece, BORDE_DEGRADE, BotonPrimario, Cascada } from "@/components/funnel/ui";
import { Amanecer, Atardecer } from "@/components/landing/Ilustraciones";
import { AppMarco, AvisoDeshacer, Cabecera, Conteo, EsqueletoApp } from "@/components/app/ui";
import { acciones, enEspera, MAX_PENDIENTES, fechaLarga, fmt, hechasHoy, ritmoConEnergia, sumarDias, tareasDeHoy, useApp, type Tarea } from "@/lib/app-store";
import { ENERGIA_ETIQUETA, type Energia } from "@/lib/funnel";

const NIVELES: { id: Energia; Icono: typeof BatteryLow }[] = [
  { id: "baja", Icono: BatteryLow },
  { id: "media", Icono: BatteryMedium },
  { id: "alta", Icono: BatteryFull },
];
const PROGRESO: Record<Energia, number> = { baja: 1 / 3, media: 2 / 3, alta: 1 };
const TITULO: Record<Energia, string> = { baja: "Hoy, solo una cosa", media: "Hoy, dos cosas", alta: "Hoy, tres prioridades" };

export function Hoy() {
  const e = useApp();
  const [anadiendo, setAnadiendo] = useState(false);
  const [texto, setTexto] = useState("");
  const [corto, setCorto] = useState(false);
  const [aviso, setAviso] = useState<{ texto: string; deshacer?: () => void } | null>(null);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (!e) return <EsqueletoApp />;

  const energia = e.energiaHoy;
  const lista = tareasDeHoy(e);
  const hechas = hechasHoy(e);
  const completo = lista.length > 0 && hechas === lista.length;
  const esperan = enEspera(e).length;
  const primeraPendiente = lista.find((t) => t.estado !== "hecha");
  const ayer = e.hist.find((h) => h.fecha === sumarDias(e.hoy, -1));
  const datoAyer = ayer && ayer.energia ? (ayer.hechas > 0 ? `Ayer avanzaste en ${ayer.hechas} ${ayer.hechas === 1 ? "cosa" : "cosas"}.` : "Ayer descansaste. Hoy empiezas limpio.") : undefined;
  const ritmo = energia ? ritmoConEnergia(e, energia) : null;

  function avisar(texto: string, deshacer?: () => void) {
    if (temporizador.current) clearTimeout(temporizador.current);
    setAviso({ texto, deshacer });
    temporizador.current = setTimeout(() => setAviso(null), 9000);
  }

  function cambiarEnergia(nueva: Energia) {
    if (nueva === energia) return;
    setAviso(null);
    const previo = acciones.elegirEnergia(nueva);
    if (previo.movidas.length > 0) {
      avisar(
        previo.movidas.length === 1 ? "Pasé 1 tarea a tu Sala de espera: hoy cabe lo que cabe." : `Pasé ${previo.movidas.length} tareas a tu Sala de espera: hoy cabe lo que cabe.`,
        () => {
          acciones.restaurarEnergia(previo);
          setAviso(null);
        },
      );
    }
  }

  function guardar() {
    if (texto.trim().length < 3) {
      setCorto(true);
      return;
    }
    const r = acciones.crear(texto);
    if (r.donde === "lleno") {
      avisar(`Llegaste a ${MAX_PENDIENTES} tareas pendientes. Completa algunas para añadir más.`);
      return;
    }
    setTexto("");
    setCorto(false);
    setAnadiendo(false);
    avisar(r.donde === "hoy" ? "Añadida a tu día." : "Guardada en tu Sala de espera: hoy ya tienes tu día completo.", () => {
      acciones.quitarCreada(r.id);
      setAviso(null);
    });
  }

  const cta =
    !e.cerrado && energia ? (
      primeraPendiente ? (
        <BotonPrimario href={`/app/tarea?id=${primeraPendiente.id}`}>{hechas === 0 ? "Empezar por la primera" : "Seguir con la siguiente"}</BotonPrimario>
      ) : (
        <BotonPrimario href="/app/cierre">Cerrar el día</BotonPrimario>
      )
    ) : undefined;

  return (
    <AppMarco activa="hoy" cta={cta} aviso={aviso ? <AvisoDeshacer texto={aviso.texto} onDeshacer={aviso.deshacer} /> : undefined}>
      <Cabecera
        fecha={fechaLarga(e.hoy)}
        dato={datoAyer}
        derecha={
          <span className="shrink-0 rounded-full bg-[var(--chip-bg)] px-3 py-1 text-base font-semibold text-[var(--accent-strong)] tabular-nums">
            <Conteo valor={e.diasRespiro} /> {e.diasRespiro === 1 ? "día" : "días"} de respiro
          </span>
        }
      />

      {/* Sin elegir, la ruleta es la protagonista; ya elegida, se recoge junto al título y deja sitio al día. */}
      <div className="mt-4 flex items-center gap-4">
        {energia && !e.cerrado && (
          <Dial progreso={PROGRESO[energia]} etiqueta={`Energía ${ENERGIA_ETIQUETA[energia]}`} className="!mx-0 w-16 shrink-0" dibujar />
        )}
        <h1 className="text-balance text-3xl font-bold leading-tight tracking-tight [font-family:var(--font-display)]">
          {e.cerrado ? "Día cerrado" : energia ? TITULO[energia] : "¿Cómo está tu energía?"}
        </h1>
      </div>

      {e.cerrado ? (
        <section className="mt-6 flex flex-col items-center gap-4 rounded-[var(--radius-card)] bg-[var(--surface)] p-6 text-center shadow-[var(--shadow-1)]">
          <Atardecer />
          <p className="text-xl leading-snug">
            Hoy hiciste {hechas} {hechas === 1 ? "cosa" : "cosas"} y lo demás descansa en tu Sala de espera. Mañana empiezas con la pizarra limpia.
          </p>
          <div className="flex w-full flex-col items-center">
            <Link href="/app/semana" className="flex min-h-11 items-center text-xl font-semibold text-[var(--accent)] underline underline-offset-4">
              Ver mi semana
            </Link>
            <button type="button" onClick={() => acciones.reabrirDia()} className="flex min-h-11 items-center text-xl text-[var(--text-secondary)] underline underline-offset-4 [touch-action:manipulation]">
              Reabrir el día
            </button>
          </div>
        </section>
      ) : (
        <>
          {!energia && (
            <>
              <div className="mt-4 flex justify-center">
                <Amanecer />
              </div>
              <Dial progreso={0} onNivel={(n) => cambiarEnergia(n === 1 ? "baja" : n === 2 ? "media" : "alta")} etiqueta="Medidor de energía, aún sin elegir" className="mt-4 w-48" dibujar />
            </>
          )}

          <div role="radiogroup" aria-label="Tu energía de hoy" className="mt-4 grid grid-cols-3 gap-3">
            {NIVELES.map(({ id, Icono }) => {
              const sel = energia === id;
              return (
                <motion.button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={sel}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => cambiarEnergia(id)}
                  className={`flex min-h-12 items-center justify-center gap-2 rounded-full border-2 text-xl font-semibold transition-colors duration-200 [touch-action:manipulation] ${
                    sel ? "border-[var(--accent)] bg-[var(--chip-bg)] text-[var(--accent-strong)]" : "border-[var(--surface-2)] bg-[var(--surface)] text-[var(--text-primary)]"
                  }`}
                >
                  <Icono size={20} aria-hidden="true" />
                  {ENERGIA_ETIQUETA[id]}
                </motion.button>
              );
            })}
          </div>

          {!energia ? (
            <p className="mt-6 text-center text-xl leading-snug text-[var(--text-secondary)]">Toca el anillo o elige abajo. Con esto decido cuántas cosas caben en tu día.</p>
          ) : (
            <>
              <Cascada key={energia} className="mt-4 flex flex-col gap-3">
                {lista.map((t) => (
                  <Aparece key={t.id}>
                    <FilaTarea t={t} destacada={t.id === primeraPendiente?.id} />
                  </Aparece>
                ))}
                {lista.length === 0 && (
                  <Aparece>
                    <p className="rounded-[var(--radius-card)] bg-[var(--surface)] p-5 text-xl leading-snug text-[var(--text-secondary)]">
                      Nada pide tu energía hoy. Respira: puedes añadir una tarea o traer una de tu Sala de espera.
                    </p>
                  </Aparece>
                )}
                <Aparece>
                  {anadiendo ? (
                    <form
                      onSubmit={(ev) => {
                        ev.preventDefault();
                        guardar();
                      }}
                    >
                      <div className="flex gap-2">
                        <input
                          type="text"
                          autoFocus
                          maxLength={80}
                          value={texto}
                          onChange={(ev) => {
                            setTexto(ev.target.value);
                            setCorto(false);
                          }}
                          placeholder="¿Qué quieres no olvidar?"
                          aria-label="Nueva tarea"
                          className="h-14 min-w-0 flex-1 rounded-[var(--radius-pill)] border border-[var(--text-tertiary)] bg-[var(--surface)] px-4 text-xl outline-none placeholder:text-[var(--text-secondary)] focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                        />
                        <button type="submit" className="h-14 shrink-0 rounded-[var(--radius-pill)] bg-[var(--accent)] px-6 text-xl font-semibold text-[var(--bg)] shadow-[var(--shadow-float),var(--brillo-boton)] [touch-action:manipulation]">
                          Guardar
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <p role="status" className="min-h-8 text-base text-[var(--aviso)]">{corto ? "Escribe al menos 3 letras." : ""}</p>
                        <button
                          type="button"
                          onClick={() => {
                            setAnadiendo(false);
                            setTexto("");
                            setCorto(false);
                          }}
                          className="flex min-h-11 items-center text-xl text-[var(--text-secondary)] underline underline-offset-4 [touch-action:manipulation]"
                        >
                          Cancelar
                        </button>
                      </div>
                    </form>
                  ) : (
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setAnadiendo(true)}
                      className="flex min-h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-pill)] border-2 border-dashed border-[var(--text-tertiary)] text-xl font-semibold text-[var(--text-secondary)] [touch-action:manipulation]"
                    >
                      <Plus size={20} aria-hidden="true" /> Añadir una tarea
                    </motion.button>
                  )}
                </Aparece>
              </Cascada>

              {completo && (
                <p role="status" className="mt-6 text-center text-xl font-semibold text-[var(--accent)]">
                  Hoy ya hiciste lo importante. Lo demás puede esperar.
                </p>
              )}

              {ritmo !== null && (
                <section aria-label="Lo que RESPIRO notó" className="mt-4 flex items-start gap-3 rounded-[var(--radius-card)] bg-[var(--chip-bg)] p-4">
                  <Sparkles size={22} aria-hidden="true" className="mt-1 shrink-0 text-[var(--accent-strong)]" />
                  <p className="text-base leading-snug">
                    <strong>RESPIRO notó:</strong> con energía {ENERGIA_ETIQUETA[energia].toLowerCase()} sueles terminar {fmt(ritmo)} {ritmo >= 1.5 ? "tareas" : "tarea"} al día.
                  </p>
                </section>
              )}

              <Link href="/app/espera" className="mt-6 flex min-h-11 items-center justify-center text-base text-[var(--text-secondary)] underline underline-offset-4">
                {esperan} {esperan === 1 ? "tarea descansa" : "tareas descansan"} en tu Sala de espera
              </Link>
              {primeraPendiente && (
                <Link href="/app/cierre" className="flex min-h-11 items-center justify-center text-base text-[var(--text-secondary)] underline underline-offset-4">
                  Cerrar el día
                </Link>
              )}
            </>
          )}
        </>
      )}
    </AppMarco>
  );
}

function FilaTarea({ t, destacada }: { t: Tarea; destacada: boolean }) {
  const hecha = t.estado === "hecha";
  const pasosHechos = t.pasos?.filter((p) => p.hecho).length ?? 0;
  const meta = t.pasos ? `${t.min} min · ${pasosHechos} de ${t.pasos.length} pasos` : `${t.min} min · Partir en pasos`;
  return (
    <div
      className={`flex items-stretch rounded-[var(--radius-card)] shadow-[var(--shadow-1)] ${destacada ? "" : `border-2 ${hecha ? "border-[var(--surface-2)] bg-[var(--chip-bg)]" : "border-[var(--surface-2)] bg-[var(--surface)]"}`}`}
      style={destacada ? BORDE_DEGRADE : undefined}
    >
      <motion.button
        type="button"
        role="checkbox"
        aria-checked={hecha}
        aria-label={`${hecha ? "Desmarcar" : "Marcar como hecha"}: ${t.titulo}`}
        whileTap={{ scale: 0.85 }}
        onClick={() => acciones.alternarTarea(t.id)}
        className="flex size-14 shrink-0 items-center justify-center self-center [touch-action:manipulation]"
      >
        <span className={`flex size-7 items-center justify-center rounded-full border-2 border-[var(--accent)] transition-colors duration-200 ${hecha ? "bg-[var(--accent)] text-[var(--bg)]" : "bg-transparent"}`}>
          {hecha && (
            <motion.svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" initial={{ scale: 0.3 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 16 }}>
              <path d="M20 6 9 17l-5-5" />
            </motion.svg>
          )}
        </span>
      </motion.button>
      <Link href={`/app/tarea?id=${t.id}`} className="flex min-h-16 min-w-0 flex-1 items-center gap-2 py-4 pr-3 transition-transform duration-100 active:scale-[0.98]">
        <span className="min-w-0 flex-1">
          <span className={`block text-pretty text-xl font-semibold leading-snug ${hecha ? "text-[var(--text-secondary)] line-through decoration-[var(--text-tertiary)]" : ""}`}>{t.titulo}</span>
          <span className="block text-base text-[var(--text-secondary)]">{meta}</span>
        </span>
        <ChevronRight size={20} aria-hidden="true" className="shrink-0 text-[var(--text-tertiary)]" />
      </Link>
    </div>
  );
}
