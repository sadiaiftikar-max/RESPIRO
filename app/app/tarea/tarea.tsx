"use client";

// DESGLOSE de una tarea: camino de piedras con un paso por piedra. Estados: sin partir · pensando (esqueleto) · con pasos ·
// terminada · en la Sala de espera · límite de IA del día · tarea que no existe.

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { Check, ChevronLeft, Sparkles } from "lucide-react";
import { Aparece, BotonPrimario, Cascada } from "@/components/funnel/ui";
import { CaminoPiedras, Nube } from "@/components/landing/Ilustraciones";
import { AppMarco, EsqueletoApp } from "@/components/app/ui";
import { acciones, LIMITE_IA_DIA, useApp } from "@/lib/app-store";
import { pasosPara } from "@/lib/pasos";
import { pedirPasos } from "@/lib/ia/cliente";

export function Tarea() {
  const params = useSearchParams();
  const e = useApp();
  const [pensando, setPensando] = useState(false);
  const [limite, setLimite] = useState(false);
  const [cuidado, setCuidado] = useState<string | null>(null);

  if (!e) return <EsqueletoApp />;
  const t = e.tareas.find((x) => x.id === params.get("id"));

  const volver = (
    <Link href="/app" className="-ml-2 flex h-14 w-fit items-center gap-1 pr-3 text-lg font-semibold text-[var(--text-secondary)]">
      <ChevronLeft size={24} aria-hidden="true" /> Hoy
    </Link>
  );

  if (!t) {
    return (
      <AppMarco cta={<BotonPrimario href="/app">Volver a Hoy</BotonPrimario>}>
        {volver}
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <Nube />
          <h1 className="text-balance text-3xl font-bold [font-family:var(--font-display)]">No encontré esa tarea</h1>
          <p className="text-xl leading-snug text-[var(--text-secondary)]">Puede que ya esté en tu Sala de espera. Nada se pierde.</p>
        </div>
      </AppMarco>
    );
  }

  const pasos = t.pasos;
  const hechos = pasos?.filter((p) => p.hecho).length ?? 0;
  const terminada = t.estado === "hecha" || (!!pasos && hechos === pasos.length);
  const siguiente = pasos && !terminada ? pasos.findIndex((p) => !p.hecho) : -1;
  const enEspera = t.estado === "espera";

  // Pide los pasos a la IA real (servidor). Si la IA no puede, llegan las plantillas: la pantalla no se entera de la diferencia
  // salvo en la frase que dice quién escribió los pasos. Si lo escrito suena a algo delicado, se responde con cuidado.
  async function pedir(otros: boolean) {
    if (!t || pensando) return;
    setLimite(false);
    setCuidado(null);
    if (!acciones.puedePartir()) {
      setLimite(true);
      return;
    }
    setPensando(true);
    const r = await pedirPasos({ tarea: t.titulo, variante: otros ? t.variante + 1 : t.variante, modo: "app", anteriores: otros ? (t.pasos ?? []).map((p) => p.t) : [] });
    setPensando(false);
    if (r.tipo === "cuidado") {
      setCuidado(r.mensaje);
      return;
    }
    acciones.aplicarPasos(t.id, r.pasos, otros, r.origen);
  }

  const cta = enEspera ? (
    <BotonPrimario onClick={() => acciones.traerAHoy(t.id)}>Traer a Hoy</BotonPrimario>
  ) : !pasos && !terminada ? (
    <BotonPrimario onClick={() => pedir(false)} deshabilitado={pensando}>
      {pensando ? "Pensando tus pasos…" : "Partir con IA"}
    </BotonPrimario>
  ) : terminada ? (
    <BotonPrimario href="/app">Volver a Hoy</BotonPrimario>
  ) : (
    <BotonPrimario onClick={() => acciones.alternarPaso(t.id, siguiente)}>Hice el paso {siguiente + 1}</BotonPrimario>
  );

  return (
    <AppMarco cta={cta}>
      {volver}
      <div className="flex justify-center">
        <CaminoPiedras hechos={hechos} total={pasos?.length ?? 3} />
      </div>

      {pasos && t.origenPasos === "ia" && (
        <p className="mx-auto mt-6 flex w-fit items-center gap-2 rounded-full bg-[var(--chip-bg)] px-3 py-1 text-base font-semibold text-[var(--accent-strong)]">
          <Sparkles size={16} aria-hidden="true" /> Partido con IA
        </p>
      )}
      <h1 className="mt-3 text-balance text-center text-3xl font-bold leading-tight tracking-tight [font-family:var(--font-display)]">{t.titulo}</h1>
      <p className="mt-2 text-center text-xl leading-snug text-[var(--text-secondary)]">
        {terminada ? "Una menos. Respira." : pasos ? `${pasos.length} pasos de 2 minutos cada uno` : "Todavía no está partida. Te la parto en pasos de 2 minutos."}
      </p>

      {enEspera && (
        <p className="mt-6 rounded-[var(--radius-card)] bg-[var(--chip-bg)] p-5 text-xl leading-snug">Esta tarea descansa en tu Sala de espera. Cuando quieras, la traes de vuelta a Hoy.</p>
      )}

      {pensando && (
        <div className="mt-6 flex flex-col gap-4" aria-busy="true" aria-label="Pensando tus pasos">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
          ))}
        </div>
      )}

      {!pensando && pasos && (
        <Cascada key={t.variante} className="mt-6 flex flex-col gap-4">
          {pasos.map((p, i) => (
            <Aparece key={p.t}>
              <motion.button
                type="button"
                role="checkbox"
                aria-checked={p.hecho}
                whileTap={{ scale: 0.98 }}
                onClick={() => acciones.alternarPaso(t.id, i)}
                className={`flex min-h-16 w-full items-center gap-4 rounded-[var(--radius-card)] border-2 px-4 py-3 text-left text-xl leading-snug transition-colors duration-200 [touch-action:manipulation] ${
                  p.hecho
                    ? "border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_10%,var(--surface))] text-[var(--text-secondary)]"
                    : i === siguiente
                      ? "border-[var(--accent)] bg-[var(--surface)] shadow-[0_0_0_4px_color-mix(in_oklab,var(--accent)_16%,transparent)]"
                      : "border-[var(--surface-2)] bg-[var(--surface)]"
                }`}
              >
                <span className={`flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-[var(--accent)] ${p.hecho ? "bg-[var(--accent)] text-[var(--bg)]" : "text-[var(--accent)]"}`}>
                  {p.hecho ? <Check size={18} strokeWidth={3.4} aria-hidden="true" /> : <span className="text-base font-bold">{i + 1}</span>}
                </span>
                <span className={`flex-1 ${p.hecho ? "line-through decoration-[var(--text-tertiary)]" : ""}`}>{p.t}</span>
              </motion.button>
            </Aparece>
          ))}
        </Cascada>
      )}

      {!pensando && !pasos && !enEspera && !terminada && (
        <section className="mt-6 rounded-[var(--radius-card)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)]">
          <p className="text-xl leading-snug">
            Cuando una tarea pesa, el primer paso es lo difícil. La IA la divide en tres pasos tan pequeños que sea fácil empezar.
          </p>
          <p className="mt-2 text-base text-[var(--text-secondary)]">
            Ejemplo para esta tarea: «{pasosPara(t.titulo).pasos[0]}».
          </p>
        </section>
      )}

      {cuidado && (
        <p role="status" className="mt-6 rounded-[var(--radius-card)] bg-[var(--chip-bg)] p-5 text-xl leading-snug">
          {cuidado}
        </p>
      )}

      {limite && (
        <p role="status" className="mt-6 rounded-[var(--radius-card)] bg-[var(--chip-bg)] p-5 text-xl leading-snug text-[var(--aviso)]">
          Hoy ya partiste {LIMITE_IA_DIA} tareas, que es el máximo de cada día. Mañana tienes más; mientras, sigue con los pasos que ya tienes.
        </p>
      )}

      {!pensando && pasos && !terminada && !enEspera && (
        <div className="mt-2 flex flex-col items-center">
          <p className="text-center text-base text-[var(--text-secondary)]">{t.origenPasos === "ia" ? "Pasos pensados para tu tarea." : "Pasos de ejemplo: en la app, la IA los adapta a tu tarea."}</p>
          <button type="button" onClick={() => pedir(true)} className="flex min-h-11 items-center text-lg font-semibold text-[var(--accent)] underline underline-offset-4 [touch-action:manipulation]">
            ¿No te sirven? Pedir otros pasos
          </button>
        </div>
      )}

      {!enEspera && t.estado !== "hecha" && (
        <div className="mt-auto flex justify-center pt-4">
          <button type="button" onClick={() => acciones.aEspera(t.id)} className="flex min-h-11 items-center text-lg text-[var(--text-secondary)] underline underline-offset-4 [touch-action:manipulation]">
            Dejar para después
          </button>
        </div>
      )}
      {enEspera && (
        <div className="mt-auto flex justify-center pt-4">
          <Link href="/app" className="flex min-h-11 items-center text-lg text-[var(--text-secondary)] underline underline-offset-4">
            Volver a Hoy
          </Link>
        </div>
      )}
    </AppMarco>
  );
}
