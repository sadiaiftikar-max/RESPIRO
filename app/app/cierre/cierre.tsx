"use client";

// CIERRE DEL DÍA — la amnistía diaria. Se celebra lo hecho (sin confeti, atardecer ilustrado, N3 de FICHA-ARTE) y lo pendiente
// pasa solo a la Sala de espera. Cero rojo, cero "no lo lograste": un día sin tareas hechas también cuenta como descanso.

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Aparece, BotonPrimario, Cascada } from "@/components/funnel/ui";
import { Amanecer, Atardecer } from "@/components/landing/Ilustraciones";
import { AppMarco, EsqueletoApp } from "@/components/app/ui";
import { acciones, hechasHoy, pasosHoy, tareasDeHoy, useApp } from "@/lib/app-store";

export function Cierre() {
  const e = useApp();
  if (!e) return <EsqueletoApp />;

  const lista = tareasDeHoy(e);
  const hechas = hechasHoy(e);
  const pasos = pasosHoy(e);
  const aDescansar = e.tareas.filter((t) => t.estado === "hoy").length;

  const tiles = [
    { n: `${hechas}${lista.length ? ` de ${lista.length}` : ""}`, t: hechas === 1 ? "hecha hoy" : "hechas hoy" },
    { n: String(pasos), t: pasos === 1 ? "paso dado" : "pasos dados" },
    { n: String(aDescansar), t: "a descansar" },
  ];

  if (e.cerrado) {
    return (
      <AppMarco
        cta={
          <div className="flex flex-col items-center gap-1">
            <BotonPrimario href="/app/semana">Ver mi semana</BotonPrimario>
            <Link href="/app" className="flex min-h-11 items-center text-lg text-[var(--text-secondary)] underline underline-offset-4">
              Volver a Hoy
            </Link>
          </div>
        }
      >
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <Amanecer />
          <h1 className="text-balance text-4xl font-bold leading-tight tracking-tight [font-family:var(--font-display)]">Pizarra limpia para mañana</h1>
          <p className="max-w-xs text-xl leading-snug text-[var(--text-secondary)]">Lo que quedó descansa en tu Sala de espera. Mañana empiezas desde cero, sin deudas.</p>
          <p className="rounded-full bg-[var(--chip-bg)] px-4 py-2 text-lg font-semibold text-[var(--accent-strong)] tabular-nums">{e.diasRespiro} días de respiro</p>
        </div>
      </AppMarco>
    );
  }

  return (
    <AppMarco cta={<BotonPrimario onClick={() => acciones.cerrarDia()}>Cerrar el día</BotonPrimario>}>
      <Link href="/app" className="-ml-2 flex h-14 w-fit items-center gap-1 pr-3 text-lg font-semibold text-[var(--text-secondary)]">
        <ChevronLeft size={24} aria-hidden="true" /> Hoy
      </Link>
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <Atardecer className="w-full max-w-xs" />
        <h1 className="text-balance text-4xl font-bold leading-tight tracking-tight [font-family:var(--font-display)]">
          {hechas > 0 ? "Hoy avanzaste en lo importante" : "Hoy descansaste, y eso también cuenta"}
        </h1>
        <p className="max-w-xs text-xl leading-snug text-[var(--text-secondary)]">
          Lo que quedó no se pierde: descansa en tu Sala de espera. Mañana empiezas con la pizarra limpia.
        </p>
        <Cascada className="mt-2 grid w-full grid-cols-3 gap-4">
          {tiles.map((x) => (
            <Aparece key={x.t} className="rounded-[var(--radius-card)] bg-[var(--surface)] px-2 py-3 shadow-[var(--shadow-1)]">
              <p className="text-3xl font-bold tabular-nums [font-family:var(--font-display)]">{x.n}</p>
              <p className="text-base leading-snug text-[var(--text-secondary)]">{x.t}</p>
            </Aparece>
          ))}
        </Cascada>
      </div>
    </AppMarco>
  );
}
