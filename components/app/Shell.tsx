"use client";

// Marco permanente de la app interna: vive en app/app/layout.tsx, así que NO se vuelve a montar al cambiar de sección.
// Por eso la barra de navegación flotante puede animarse entre secciones (la píldora activa se desliza de una a otra),
// mientras el contenido de cada pantalla entra con su propia animación (app/app/template.tsx).
// Las pantallas mandan su botón principal y sus avisos a una "ranura" flotante encima de la barra (portal).

import { createContext, useContext, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { CalendarDays, House, Inbox, User } from "lucide-react";
import { Celebracion } from "@/components/app/Celebracion";
import { Saludo } from "@/components/app/Saludo";

const MLink = motion.create(Link);
const PieSlot = createContext<HTMLElement | null>(null);

/** La ranura flotante donde cada pantalla coloca su botón principal y sus avisos. */
export function usePieSlot() {
  return useContext(PieSlot);
}

const SECCIONES = [
  { href: "/app", etiqueta: "Hoy", Icono: House },
  { href: "/app/espera", etiqueta: "Espera", Icono: Inbox },
  { href: "/app/semana", etiqueta: "Semana", Icono: CalendarDays },
  { href: "/app/perfil", etiqueta: "Perfil", Icono: User },
] as const;

const MUELLE = { type: "spring" as const, stiffness: 380, damping: 32 };

function BarraFlotante({ ruta }: { ruta: string }) {
  return (
    <nav aria-label="Secciones de RESPIRO" className="mx-auto flex w-fit items-center gap-1 rounded-full border border-[var(--surface-2)] bg-[var(--surface)] p-1 shadow-[var(--shadow-float)]">
      {SECCIONES.map(({ href, etiqueta, Icono }) => {
        const on = ruta === href;
        return (
          <MLink
            key={href}
            href={href}
            layout
            transition={MUELLE}
            aria-label={etiqueta}
            aria-current={on ? "page" : undefined}
            className={`relative flex h-12 items-center justify-center gap-2 rounded-full [touch-action:manipulation] ${on ? "px-5 text-[var(--bg)]" : "w-12 text-[var(--text-secondary)]"}`}
          >
            {on && <motion.span layoutId="barra-activa" transition={MUELLE} className="absolute inset-0 rounded-full bg-[var(--accent)] shadow-[var(--brillo-boton)]" />}
            <Icono size={22} aria-hidden="true" strokeWidth={on ? 2.4 : 2} className="relative z-10 shrink-0" />
            {on && (
              <motion.span
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 overflow-hidden whitespace-nowrap text-xl font-semibold"
              >
                {etiqueta}
              </motion.span>
            )}
          </MLink>
        );
      })}
    </nav>
  );
}

export function ShellApp({ children }: { children: ReactNode }) {
  const ruta = usePathname();
  const [ranura, setRanura] = useState<HTMLDivElement | null>(null);
  const conBarra = SECCIONES.some((s) => s.href === ruta);

  return (
    <PieSlot.Provider value={ranura}>
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 text-[var(--text-primary)] [font-family:var(--font-body)]">
        <div className="flex flex-1 flex-col pb-6">{children}</div>
        <div className="pointer-events-none sticky bottom-0 z-30 -mx-4 bg-[linear-gradient(to_top,var(--bg)_55%,transparent)] px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-8 [&>*]:pointer-events-auto">
          <div ref={setRanura} className="flex flex-col gap-3 pb-3 empty:hidden" />
          {conBarra && <BarraFlotante ruta={ruta} />}
        </div>
      </main>
      <Celebracion />
      <Saludo />
    </PieSlot.Provider>
  );
}
