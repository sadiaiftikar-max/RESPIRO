"use client";

// SALA DE ESPERA — donde descansa lo pendiente. Sin rojo, sin contador de castigo, sin fecha de vencimiento visible.
// Se puede traer de vuelta a Hoy una por una o varias a la vez (revisión del viernes), y siempre se puede deshacer.

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { CalendarHeart, Check } from "lucide-react";
import { Aparece, BotonPrimario, Cascada } from "@/components/funnel/ui";
import { Nube } from "@/components/landing/Ilustraciones";
import { AppMarco, AvisoDeshacer, EsqueletoApp } from "@/components/app/ui";
import { acciones, desdeIso, esperaAntes, esperaSemana, guardadaTexto, iso, sumarDias, useApp, type Tarea } from "@/lib/app-store";

type Pestana = "semana" | "antes";

function proximoViernes(hoy: string): { esHoy: boolean; texto: string } {
  const d = desdeIso(hoy);
  const falta = (5 - d.getDay() + 7) % 7;
  const v = desdeIso(sumarDias(iso(d), falta));
  return { esHoy: falta === 0, texto: v.toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" }) };
}

export function Espera() {
  const e = useApp();
  const [pestana, setPestana] = useState<Pestana>("semana");
  const [eligiendo, setEligiendo] = useState(false);
  const [marcadas, setMarcadas] = useState<string[]>([]);
  const [aviso, setAviso] = useState<{ texto: string; deshacer: () => void } | null>(null);

  if (!e) return <EsqueletoApp />;

  const semana = esperaSemana(e);
  const antes = esperaAntes(e);
  const lista = pestana === "semana" ? semana : antes;
  const viernes = proximoViernes(e.hoy);

  function avisar(texto: string, deshacer: () => void) {
    setAviso({ texto, deshacer });
    setTimeout(() => setAviso(null), 5000);
  }

  function traer(ts: Tarea[]) {
    const previas = ts.map((t) => ({ id: t.id, guardada: t.guardada }));
    const destinos = ts.map((t) => acciones.traerAHoy(t.id));
    const aHoy = destinos.filter((d) => d === "hoy").length;
    const texto =
      ts.length === 1
        ? aHoy === 1
          ? "Traída a Hoy."
          : "Quedó lista para mañana: hoy ya tienes tu día completo."
        : aHoy === ts.length
          ? `Traí ${ts.length} tareas a Hoy.`
          : aHoy === 0
            ? `Quedan ${ts.length} tareas listas para mañana: hoy ya tienes tu día completo.`
            : `Traí ${aHoy} a Hoy y el resto queda lista para mañana.`;
    avisar(texto, () => {
      previas.forEach((p) => acciones.deshacerTraer(p.id, true, p.guardada));
      setAviso(null);
    });
    setEligiendo(false);
    setMarcadas([]);
  }

  function alternar(id: string) {
    setMarcadas((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));
  }

  const cta = eligiendo ? (
    <div className="flex flex-col items-center gap-1">
      <BotonPrimario
        deshabilitado={marcadas.length === 0}
        onClick={() => traer(e.tareas.filter((t) => marcadas.includes(t.id)))}
      >
        {marcadas.length === 0 ? "Elige las que quieras traer" : `Traer ${marcadas.length} a Hoy`}
      </BotonPrimario>
      <button type="button" onClick={() => { setEligiendo(false); setMarcadas([]); }} className="flex min-h-11 items-center text-lg text-[var(--text-secondary)] underline underline-offset-4 [touch-action:manipulation]">
        Cancelar
      </button>
    </div>
  ) : lista.length > 0 ? (
    <BotonPrimario onClick={() => setEligiendo(true)}>Elegir qué traer</BotonPrimario>
  ) : undefined;

  return (
    <AppMarco activa="espera" cta={cta} aviso={aviso ? <AvisoDeshacer texto={aviso.texto} onDeshacer={aviso.deshacer} /> : undefined}>
      <header className="flex flex-col items-center pt-2 text-center">
        <Nube />
        <p className="text-base text-[var(--text-secondary)]">Nada se pierde</p>
        <h1 className="text-3xl font-bold leading-tight tracking-tight [font-family:var(--font-display)]">Sala de espera</h1>
      </header>

      <div role="tablist" aria-label="Qué mostrar" className="mt-6 grid grid-cols-2 gap-1 rounded-full bg-[var(--surface-2)] p-1">
        {(["semana", "antes"] as Pestana[]).map((p) => (
          <button
            key={p}
            type="button"
            role="tab"
            aria-selected={pestana === p}
            onClick={() => setPestana(p)}
            className={`min-h-11 rounded-full text-lg font-semibold transition-colors duration-200 [touch-action:manipulation] ${pestana === p ? "bg-[var(--surface)] text-[var(--text-primary)] shadow-[var(--shadow-1)]" : "text-[var(--text-secondary)]"}`}
          >
            {p === "semana" ? "Esta semana" : "Antes"}
          </button>
        ))}
      </div>

      <section aria-label="Revisión del viernes" className="mt-6 flex items-start gap-3 rounded-[var(--radius-card)] bg-[var(--chip-bg)] p-5">
        <CalendarHeart size={22} aria-hidden="true" className="mt-1 shrink-0 text-[var(--accent-strong)]" />
        <p className="text-xl leading-snug">
          <strong>{viernes.esHoy ? "Hoy es la revisión del viernes." : "Cada viernes lo revisamos contigo."}</strong> Eliges qué traer de vuelta y lo demás sigue descansando.
          {!viernes.esHoy && <span className="block text-base text-[var(--text-secondary)]">Próxima revisión: {viernes.texto}</span>}
        </p>
      </section>

      {lista.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-8 text-center">
          <p className="text-2xl font-semibold [font-family:var(--font-display)]">{pestana === "semana" ? "Nada esperando esta semana" : "Nada de antes"}</p>
          <p className="max-w-xs text-xl leading-snug text-[var(--text-secondary)]">Lo que no hagas hoy vendrá aquí, sin culpa y sin marcas. Siempre puedes traerlo de vuelta.</p>
          <Link href="/app" className="flex min-h-11 items-center text-lg font-semibold text-[var(--accent)] underline underline-offset-4">
            Volver a Hoy
          </Link>
        </div>
      ) : (
        <Cascada key={pestana} className="mt-6 flex flex-col gap-4">
          <AnimatePresence initial={false}>
            {lista.map((t) => {
              const marcada = marcadas.includes(t.id);
              return (
                <Aparece key={t.id}>
                  <motion.div layout exit={{ opacity: 0, scale: 0.97 }} className={`flex items-center gap-2 rounded-[var(--radius-card)] border-2 bg-[var(--surface)] shadow-[var(--shadow-1)] transition-colors duration-200 ${marcada ? "border-[var(--accent)]" : "border-[var(--surface-2)]"}`}>
                    {eligiendo && (
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={marcada}
                        aria-label={`Elegir: ${t.titulo}`}
                        onClick={() => alternar(t.id)}
                        className="flex size-14 shrink-0 items-center justify-center [touch-action:manipulation]"
                      >
                        <span className={`flex size-7 items-center justify-center rounded-full border-2 border-[var(--accent)] ${marcada ? "bg-[var(--accent)] text-[var(--bg)]" : ""}`}>{marcada && <Check size={16} strokeWidth={3.4} aria-hidden="true" />}</span>
                      </button>
                    )}
                    <div className={`min-w-0 flex-1 py-3 ${eligiendo ? "pr-4" : "pl-4"}`}>
                      <p className="text-xl font-semibold leading-snug">{t.titulo}</p>
                      <p className="text-base text-[var(--text-secondary)]">{guardadaTexto(t.guardada, e.hoy)}</p>
                    </div>
                    {!eligiendo && (
                      <button type="button" onClick={() => traer([t])} className="min-h-14 shrink-0 px-4 text-lg font-semibold text-[var(--accent)] [touch-action:manipulation]">
                        Traer a Hoy
                      </button>
                    )}
                  </motion.div>
                </Aparece>
              );
            })}
          </AnimatePresence>
        </Cascada>
      )}
    </AppMarco>
  );
}
