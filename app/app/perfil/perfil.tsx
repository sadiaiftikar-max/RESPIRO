"use client";

// PERFIL — estado de tu plan y de tu cuenta. Aquí viven la prueba gratis, el límite de IA y el aviso de la mañana.
// En modo demostración: el pago y la cuenta reales se conectan en la Sesión 6.

import { useState } from "react";
import Link from "next/link";
import { Briefcase, Info, Sparkles, Sun, Sunrise } from "lucide-react";
import { BORDE_DEGRADE } from "@/components/funnel/ui";
import { Brote } from "@/components/landing/Ilustraciones";
import { AppMarco, EsqueletoApp } from "@/components/app/ui";
import { acciones, cerrarSesion, LIMITE_IA_DIA, useApp, useSesion } from "@/lib/app-store";
import { leerRespuestas, PRECIOS, type Momento } from "@/lib/funnel";
import { TusDatos } from "@/components/app/TusDatos";

const AVISOS: { id: Momento; titulo: string; Icono: typeof Sun }[] = [
  { id: "despertar", titulo: "Al despertar", Icono: Sunrise },
  { id: "trabajo", titulo: "Al empezar a trabajar", Icono: Briefcase },
  { id: "mediodia", titulo: "Mientras desayuno", Icono: Sun },
];

export function Perfil() {
  const e = useApp();
  const sesion = useSesion();
  const [confirmar, setConfirmar] = useState(false);
  const [saliendo, setSaliendo] = useState(false);
  if (!e) return <EsqueletoApp />;
  const demo = sesion.fase === "demo";

  const plan = PRECIOS[leerRespuestas().plan];
  const uso = Math.min(e.iaHoy, LIMITE_IA_DIA);

  return (
    <AppMarco activa="perfil">
      <header className="flex flex-col items-center pt-4 text-center">
        <Brote />
        <h1 className="mt-2 text-3xl font-bold leading-tight tracking-tight [font-family:var(--font-display)]">Tu cuenta</h1>
      </header>

      {demo ? (
        <p className="mt-6 flex items-start gap-2 rounded-[var(--radius-button)] border border-dashed border-[var(--text-tertiary)] p-3 text-base text-[var(--text-secondary)]">
          <Info size={20} aria-hidden="true" className="mt-1 shrink-0" />
          <span>
            <strong className="text-[var(--text-primary)]">Modo demostración:</strong> son datos de ejemplo y viven solo en este dispositivo. Nada se guarda en tu cuenta.
          </span>
        </p>
      ) : (
        sesion.fase === "nube" && (
          <p className="mt-6 text-center text-lg text-[var(--text-secondary)]">
            Sesión iniciada con <strong className="break-all text-[var(--text-primary)]">{sesion.correo}</strong>
          </p>
        )
      )}

      <section aria-label="Tu plan" className="mt-6 rounded-[var(--radius-card)] p-5 shadow-[var(--shadow-1)]" style={BORDE_DEGRADE}>
        <p className="w-fit rounded-full bg-[var(--chip-bg)] px-3 py-1 text-base font-semibold text-[var(--accent-strong)]">Acceso anticipado</p>
        <p className="mt-3 text-2xl font-semibold leading-snug [font-family:var(--font-display)]">Todavía no se cobra nada</p>
        <p className="mt-1 text-xl leading-snug text-[var(--text-secondary)]">
          Elegiste el plan {plan.nombre.toLowerCase()} (<span className="tabular-nums">{plan.cobro}{plan.sufijo}</span>). El pago aún no está activo y no tenemos ningún dato de tu tarjeta.
        </p>
      </section>

      <section aria-label="Uso de la IA de hoy" className="mt-6 rounded-[var(--radius-card)] border-2 border-[var(--surface-2)] bg-[var(--surface)] p-5 shadow-[var(--shadow-1)]">
        <h2 className="flex items-center gap-2 text-base font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
          <Sparkles size={18} aria-hidden="true" /> Partir tareas con IA
        </h2>
        <p className="mt-2 text-xl leading-snug">
          Hoy llevas <strong className="tabular-nums">{uso}</strong> de <strong className="tabular-nums">{LIMITE_IA_DIA}</strong>. Mañana vuelves a tener las {LIMITE_IA_DIA}.
        </p>
        <div role="progressbar" aria-valuemin={0} aria-valuemax={LIMITE_IA_DIA} aria-valuenow={uso} aria-label="Usos de IA de hoy" className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--surface-2)]">
          <div className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-300" style={{ width: `${(uso / LIMITE_IA_DIA) * 100}%` }} />
        </div>
      </section>

      <section aria-label="Aviso de la mañana" className="mt-6">
        <h2 className="text-base font-semibold uppercase tracking-widest text-[var(--text-secondary)]">Tu aviso de la mañana</h2>
        <div role="radiogroup" aria-label="Cuándo quieres tu aviso" className="mt-3 flex flex-col gap-4">
          {AVISOS.map(({ id, titulo, Icono }) => {
            const sel = e.momento === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={sel}
                onClick={() => acciones.elegirMomento(sel ? null : id)}
                className={`flex min-h-14 w-full items-center gap-3 rounded-[var(--radius-card)] border-2 px-4 text-left text-xl font-semibold transition-colors duration-200 [touch-action:manipulation] ${
                  sel ? "border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_10%,var(--surface))]" : "border-[var(--surface-2)] bg-[var(--surface)]"
                }`}
              >
                <Icono size={22} aria-hidden="true" className="shrink-0 text-[var(--accent)]" />
                {titulo}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-base text-[var(--text-secondary)]">{e.momento ? "Toca de nuevo para quitarlo." : "Sin aviso por ahora."} Los avisos aún no se envían; guardamos tu preferencia.</p>
      </section>

      <section aria-label="Tus datos" className="mt-6 rounded-[var(--radius-card)] bg-[var(--chip-bg)] p-5">
        <p className="text-xl leading-snug">
          <strong>Nada se borra.</strong> Lo que no haces descansa en tu Sala de espera y lo puedes traer de vuelta cuando quieras.
        </p>
        {demo && (
          <button
            type="button"
            onClick={() => {
              if (!confirmar) {
                setConfirmar(true);
                return;
              }
              acciones.reiniciarDemo();
              setConfirmar(false);
            }}
            className="mt-2 flex min-h-11 items-center text-lg font-semibold text-[var(--accent)] underline underline-offset-4 [touch-action:manipulation]"
          >
            {confirmar ? "Toca de nuevo para confirmar" : "Volver a los datos de ejemplo"}
          </button>
        )}
        <button
          type="button"
          disabled={saliendo}
          onClick={() => {
            setSaliendo(true);
            void cerrarSesion();
          }}
          className="mt-2 flex min-h-11 items-center text-lg font-semibold text-[var(--accent)] underline underline-offset-4 disabled:text-[var(--text-tertiary)] disabled:no-underline [touch-action:manipulation]"
        >
          {saliendo ? "Cerrando sesión…" : demo ? "Salir de la demostración" : "Cerrar sesión"}
        </button>
      </section>

      {sesion.fase === "nube" && <TusDatos />}

      <nav aria-label="Información legal" className="mt-6 flex flex-wrap justify-center gap-x-4">
        {[
          { h: "/privacidad", t: "Privacidad" },
          { h: "/terminos", t: "Términos" },
          { h: "/reembolsos", t: "Reembolsos" },
          { h: "/aviso-ia", t: "Aviso de la IA" },
          { h: "/", t: "Inicio" },
        ].map((l) => (
          <Link key={l.h} href={l.h} className="flex min-h-11 items-center text-lg text-[var(--text-secondary)] underline underline-offset-4">
            {l.t}
          </Link>
        ))}
      </nav>
    </AppMarco>
  );
}
