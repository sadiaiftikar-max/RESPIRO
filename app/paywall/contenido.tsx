"use client";

// PAYWALL de prueba gratis (02C Modelo 2 + 50 §C): promesa → 2 planes → timeline del trial con fechas → CTA fijo.
// Mensual primero y anual después, con el MISMO peso visual (decisión del dueño 2026-11-21).
// El primer cobro (fecha y monto) vive también en la línea fija bajo el CTA: siempre visible.
// El cobro real (Hotmart) se conecta en la Sesión 6: hoy el CTA lleva a la pantalla de entrada.

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { BatteryMedium, Circle, CircleCheck, ListChecks, Moon } from "lucide-react";
import { Aparece, BarraSuperior, BotonPrimario, Cascada, EASE, Marco, Titular } from "@/components/funnel/ui";
import { Brote } from "@/components/landing/Ilustraciones";
import { ENERGIA_ETIQUETA, PRECIOS, fechaEn, guardarRespuestas, leerRespuestas, planDesdeTexto, type Plan } from "@/lib/funnel";
import { registrar } from "@/lib/events";

export function Contenido() {
  const params = useSearchParams();
  const reducir = useReducedMotion();
  const [plan, setPlan] = useState<Plan>(() => planDesdeTexto(params.get("plan")) ?? leerRespuestas().plan);
  const [{ tarea, energia }] = useState(() => {
    const r = leerRespuestas();
    return { tarea: r.tarea, energia: r.energia };
  });
  const fechas = useMemo(() => ({ d7: fechaEn(7) }), []);

  useEffect(() => {
    registrar("paywall_visto", { plan });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function elegir(p: Plan) {
    setPlan(p);
    guardarRespuestas({ plan: p });
    registrar("plan_elegido", { plan: p });
  }

  const cobro = PRECIOS[plan];
  const nodos = [
    { titulo: "Hoy · acceso completo", detalle: "Pruebas todo gratis. No pagas nada hoy.", activo: true },
    { titulo: `Día 7 · ${fechas.d7}`, detalle: `Primer cobro: ${cobro.cobro}${cobro.sufijo}. Si cancelas antes, no pagas.`, activo: false },
  ];

  const beneficios = [
    { Icono: BatteryMedium, texto: "Tu día según tu energía" },
    { Icono: ListChecks, texto: "Lo difícil, en pasos de 2 minutos" },
    { Icono: Moon, texto: "Lo pendiente descansa, sin rojo" },
  ];

  const pie = (
    <div className="flex flex-col gap-2">
      <BotonPrimario href={`/entrar?plan=${plan}`} onClick={() => registrar("checkout_iniciado", { plan })}>
        Empezar mis 7 días gratis
      </BotonPrimario>
      <p className="text-center text-base leading-snug text-[var(--text-primary)]">
        Primer cobro el {fechas.d7}: <strong className="tabular-nums">{cobro.cobro}{cobro.sufijo}</strong>
        <span className="block text-[var(--text-secondary)]">Hoy no pagas nada · cancelas cuando quieras</span>
      </p>
    </div>
  );

  return (
    <Marco pie={pie}>
      <BarraSuperior cerrarHref="/" />
      <div className="-mt-12 mb-1 flex justify-center [&>svg]:h-11 [&>svg]:w-auto [&>svg]:pointer-events-none">
        <Brote />
      </div>
      <Titular
        marcado="Guarda tu primer día y empieza [acento]sin culpa[/acento]"
        sub={
          tarea
            ? `Tu día con energía ${energia ? ENERGIA_ETIQUETA[energia].toLowerCase() : "a tu medida"} y «${tarea}» están listos para guardar.`
            : "Tu día según tu energía está listo para guardar."
        }
        compacto
      />

      <Cascada className="mt-4 flex flex-col gap-1">
        {beneficios.map(({ Icono, texto }) => (
          <Aparece key={texto} className="flex items-center gap-3 text-lg leading-snug">
            <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-[var(--radius-button)] bg-[var(--chip-bg)] text-[var(--accent)]">
              <Icono size={18} />
            </span>
            {texto}
          </Aparece>
        ))}
      </Cascada>

      <fieldset className="mt-4">
        <legend className="mb-2 text-base font-semibold uppercase tracking-widest text-[var(--text-secondary)]">Elige tu plan</legend>
        <Cascada role="radiogroup" label="Plan" className="flex flex-col gap-2">
          {(["mensual", "anual"] as Plan[]).map((p) => {
            const sel = plan === p;
            const d = PRECIOS[p];
            return (
              <Aparece key={p}>
              <motion.button
                type="button"
                role="radio"
                aria-checked={sel}
                whileTap={{ scale: 0.98 }}
                onClick={() => elegir(p)}
                className={`flex min-h-16 w-full items-center gap-3 rounded-[var(--radius-card)] border-2 px-4 py-2 text-left transition-colors duration-200 [touch-action:manipulation] ${
                  sel
                    ? "border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_12%,var(--surface))] shadow-[var(--shadow-1)]"
                    : "border-[color-mix(in_oklab,var(--text-tertiary)_45%,var(--surface-2))] bg-[var(--surface)]"
                }`}
              >
                <span className="flex-1">
                  <span className="block text-xl font-semibold">{d.nombre}</span>
                  <span className="block whitespace-nowrap text-base text-[var(--text-secondary)]">{p === "mensual" ? "Cada mes" : "Un pago al año"}</span>
                </span>
                <span className="whitespace-nowrap text-right text-2xl font-bold tabular-nums [font-family:var(--font-display)]">
                  {d.precio}
                  <span className="ml-1 text-base font-normal text-[var(--text-secondary)]">{d.sufijo}</span>
                </span>
                {sel ? <CircleCheck aria-hidden="true" size={24} color="var(--accent)" className="shrink-0" /> : <Circle aria-hidden="true" size={24} color="var(--text-tertiary)" className="shrink-0" />}
              </motion.button>
              </Aparece>
            );
          })}
        </Cascada>
      </fieldset>

      <section aria-labelledby="titulo-prueba" className="mt-4 rounded-[var(--radius-card)] bg-[var(--chip-bg)] p-4">
        <h2 id="titulo-prueba" className="mb-3 text-base font-semibold uppercase tracking-widest text-[var(--text-secondary)]">Así funciona tu prueba</h2>
        <ol className="relative flex flex-col gap-4">
          <motion.span
            aria-hidden="true"
            className="absolute bottom-3 left-[5px] top-3 w-0.5 origin-top bg-[var(--accent)] opacity-40"
            initial={reducir ? false : { scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 0.6, ease: EASE }}
          />
          {nodos.map((n) => (
            <li key={n.titulo} className="relative flex items-start gap-4">
              <span aria-hidden="true" className={`mt-1 size-3 shrink-0 rounded-full border-2 border-[var(--accent)] ${n.activo ? "bg-[var(--accent)]" : "bg-[var(--surface)]"}`} />
              <span>
                <span className="block text-xl font-semibold leading-snug">{n.titulo}</span>
                <span className="block text-base leading-snug text-[var(--text-secondary)]">{n.detalle}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-base leading-snug text-[var(--text-secondary)]">Si no te sirve, tienes la garantía de 7 días de Hotmart.</p>
      </section>

      <Link href="/" className="mt-6 flex min-h-11 items-center justify-center text-lg text-[var(--text-secondary)] underline underline-offset-4">
        Ahora no
      </Link>
    </Marco>
  );
}
