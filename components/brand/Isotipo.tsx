// Marca de RESPIRO: el isotipo (pulmones que respiran con una paloma/hoja que se eleva) y el logotipo con su nombre.
// El isotipo hereda el color del texto (currentColor): en la app se usa con el acento; sobre fondos oscuros, en claro.
// Por debajo de ~44 px de alto se usa el trazo reforzado para que no se pierda.

import { ISOTIPO_ALTO, ISOTIPO_ANCHO, ISOTIPO_FINO, ISOTIPO_REFORZADO } from "@/components/brand/isotipo-paths";

export function Isotipo({ alto = 28, titulo, className }: { alto?: number; titulo?: string; className?: string }) {
  const ancho = Math.round((alto * ISOTIPO_ANCHO) / ISOTIPO_ALTO);
  return (
    <svg
      viewBox={`0 0 ${ISOTIPO_ANCHO} ${ISOTIPO_ALTO}`}
      width={ancho}
      height={alto}
      fill="currentColor"
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      focusable="false"
      className={className}
    >
      <path fillRule="evenodd" d={alto <= 44 ? ISOTIPO_REFORZADO : ISOTIPO_FINO} />
    </svg>
  );
}

/** Logotipo horizontal: isotipo en acento + nombre en mayúsculas espaciadas. */
export function Logo({ alto = 28, className }: { alto?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className ?? ""}`}>
      <Isotipo alto={alto} className="text-[var(--accent)]" />
      <span className="text-base font-semibold uppercase tracking-widest text-[var(--text-primary)]">RESPIRO</span>
    </span>
  );
}
