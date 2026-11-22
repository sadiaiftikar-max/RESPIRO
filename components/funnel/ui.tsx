"use client";

// Piezas compartidas del funnel (onboarding, paywall, entrada). Todo sale de los tokens de FICHA-ARTE.md.

import type { ReactNode } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ChevronLeft, X } from "lucide-react";
import { Isotipo } from "@/components/brand/Isotipo";
import { MarkedCopy } from "@/components/landing/MarkedCopy";

export const EASE = [0.16, 1, 0.3, 1] as const;
const MotionLink = motion.create(Link);

/** Borde degradé de la ficha de arte: se usa SOLO en el elemento clave de cada pantalla. */
export const BORDE_DEGRADE = {
  border: "2px solid transparent",
  background: "linear-gradient(var(--surface), var(--surface)) padding-box, linear-gradient(135deg, var(--accent), color-mix(in oklab, var(--accent) 22%, transparent)) border-box",
} as const;

/** Entrada escalonada (60 ms entre elementos): la mejora más barata de "estático" a "vivo". */
const CASCADA = { oculto: {}, visible: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } } };
const ITEM = { oculto: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } } };

export function Cascada({ children, className, role, label }: { children: ReactNode; className?: string; role?: string; label?: string }) {
  return (
    <motion.div variants={CASCADA} initial="oculto" animate="visible" className={className} role={role} aria-label={label}>
      {children}
    </motion.div>
  );
}

export function Aparece({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div variants={ITEM} className={className}>
      {children}
    </motion.div>
  );
}

/** Marco de pantalla: ocupa todo el alto, contenido centrado a 480px, botón fijo abajo opcional. */
export function Marco({ children, pie }: { children: ReactNode; pie?: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-transparent px-4 text-[var(--text-primary)] [font-family:var(--font-body)]">
      <div className="flex flex-1 flex-col pb-6">{children}</div>
      {pie && (
        <div className="pointer-events-none sticky bottom-0 z-30 -mx-4 bg-[linear-gradient(to_top,var(--bg)_55%,transparent)] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-8 [&>*]:pointer-events-auto">
          {pie}
        </div>
      )}
    </main>
  );
}

/** Barra superior: atrás o cerrar (44px táctil) + progreso real. */
export function BarraSuperior({
  progreso,
  atras,
  cerrarHref,
}: {
  progreso?: number; // 0-1
  atras?: () => void;
  cerrarHref?: string;
}) {
  return (
    <div className="flex h-14 items-center gap-2">
      {atras ? (
        <button
          type="button"
          onClick={atras}
          aria-label="Volver al paso anterior"
          className="-ml-2 flex size-11 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] [touch-action:manipulation]"
        >
          <ChevronLeft size={24} aria-hidden="true" />
        </button>
      ) : cerrarHref ? (
        <Link
          href={cerrarHref}
          aria-label="Cerrar"
          className="-ml-2 flex size-11 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)]"
        >
          <X size={22} aria-hidden="true" />
        </Link>
      ) : (
        <span aria-hidden="true" className="-ml-2 size-11 shrink-0" />
      )}
      {progreso !== undefined && (
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progreso * 100)}
          className="h-1 flex-1 overflow-hidden rounded-full bg-[var(--surface-2)]"
        >
          <motion.div
            className="h-full rounded-full bg-[var(--accent)]"
            initial={false}
            animate={{ width: `${Math.max(0.07, progreso) * 100}%` }}
            transition={{ duration: 0.3, ease: EASE }}
          />
        </div>
      )}
      <Link href="/" aria-label="RESPIRO, ir al inicio" className="-mr-2 ml-auto flex size-11 shrink-0 items-center justify-center rounded-full text-[var(--accent)]">
        <Isotipo alto={26} />
      </Link>
    </div>
  );
}

export function Titular({ marcado, sub, compacto }: { marcado: string; sub?: string; compacto?: boolean }) {
  return (
    <div className="mt-2">
      <h1 className={`text-balance font-bold leading-tight tracking-tight [font-family:var(--font-display)] ${compacto ? "text-3xl" : "text-4xl"}`}>
        <MarkedCopy text={marcado} />
      </h1>
      {sub && <p className={`mt-2 leading-snug text-[var(--text-secondary)] ${compacto ? "text-base" : "text-lg"}`}>{sub}</p>}
    </div>
  );
}

export function BotonPrimario({
  children,
  onClick,
  href,
  deshabilitado,
}: {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  deshabilitado?: boolean;
}) {
  const clases =
    "flex h-14 w-full items-center justify-center gap-2 rounded-[var(--radius-pill)] bg-[var(--accent)] px-6 text-2xl font-semibold whitespace-nowrap [font-size-adjust:none] text-[var(--bg)] shadow-[var(--shadow-float),var(--brillo-boton)] transition-opacity duration-200 [touch-action:manipulation] disabled:opacity-60";
  if (href && !deshabilitado) {
    return (
      <MotionLink href={href} onClick={onClick} whileTap={{ scale: 0.97 }} className={clases}>
        {children}
      </MotionLink>
    );
  }
  return (
    <motion.button type="button" onClick={onClick} disabled={deshabilitado} whileTap={{ scale: 0.97 }} className={clases}>
      {children}
    </motion.button>
  );
}

export function BotonSecundario({ children, onClick, pronto }: { children: ReactNode; onClick?: () => void; pronto?: boolean }) {
  return (
    <button
      type="button"
      onClick={pronto ? undefined : onClick}
      disabled={pronto}
      aria-disabled={pronto}
      className="flex h-14 w-full items-center justify-center gap-3 rounded-[var(--radius-pill)] border border-[var(--text-tertiary)] bg-[var(--surface)] px-6 text-2xl font-semibold whitespace-nowrap [font-size-adjust:none] text-[var(--text-primary)] [touch-action:manipulation] disabled:border-dashed disabled:text-[var(--text-secondary)]"
    >
      {children}
    </button>
  );
}

/** Chip de opción: ancho completo, ícono en chip, check al seleccionar. */
export function OpcionChip({
  icono,
  titulo,
  detalle,
  seleccionada,
  onElegir,
  deshabilitada,
}: {
  icono: ReactNode;
  titulo: string;
  detalle?: string;
  seleccionada: boolean;
  onElegir: () => void;
  deshabilitada?: boolean;
}) {
  return (
    <motion.button
      type="button"
      role="radio"
      aria-checked={seleccionada}
      disabled={deshabilitada && !seleccionada}
      whileTap={{ scale: 0.98 }}
      onClick={onElegir}
      className={`flex min-h-16 w-full items-center gap-4 rounded-[var(--radius-card)] border-2 px-4 py-3 text-left transition-colors duration-200 [touch-action:manipulation] ${
        seleccionada
          ? "border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_10%,var(--surface))]"
          : "border-[var(--surface-2)] bg-[var(--surface)]"
      }`}
    >
      {/* El check sustituye al ícono al elegir: así el texto conserva todo el ancho. */}
      <span
        aria-hidden="true"
        className={`flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-button)] transition-colors duration-200 ${
          seleccionada ? "bg-[var(--accent)] text-[var(--bg)]" : "bg-[var(--chip-bg)] text-[var(--accent)]"
        }`}
      >
        {seleccionada ? (
          <motion.svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
          >
            <path d="M20 6 9 17l-5-5" />
          </motion.svg>
        ) : (
          icono
        )}
      </span>
      <span className="flex-1">
        <span className="block text-pretty text-xl font-semibold leading-snug">{titulo}</span>
        {detalle && <span className="block text-base text-[var(--text-secondary)]">{detalle}</span>}
      </span>
    </motion.button>
  );
}
