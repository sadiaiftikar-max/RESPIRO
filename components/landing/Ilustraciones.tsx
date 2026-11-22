// Ilustraciones de línea de RESPIRO (dispositivo ownable de FICHA-ARTE.md).
// Todas usan variables de los tokens: nada de hex propio. "oscuro" es para fondos invertidos.

type Tono = "claro" | "oscuro";

function colores(tono: Tono) {
  return tono === "claro"
    ? {
        fuerte: "var(--accent)",
        medio: "color-mix(in oklab, var(--accent) 42%, var(--bg))",
        suave: "color-mix(in oklab, var(--accent) 16%, transparent)",
      }
    : {
        fuerte: "color-mix(in oklab, var(--bg) 86%, transparent)",
        medio: "color-mix(in oklab, var(--bg) 40%, transparent)",
        suave: "color-mix(in oklab, var(--bg) 13%, transparent)",
      };
}

export function Atardecer({ tono = "claro", className }: { tono?: Tono; className?: string }) {
  const c = colores(tono);
  return (
    <svg className={className} width="200" height="110" viewBox="0 0 200 110" role="img" aria-label="Atardecer tranquilo" style={{ overflow: "visible" }}>
      <circle cx="100" cy="68" r="44" fill={c.suave} />
      <circle className="energia-dial" style={{ transformBox: "fill-box", transformOrigin: "center" }} cx="100" cy="68" r="27" fill={c.medio} />
      <path d="M0 86Q40 62 86 78T200 72V110H0Z" fill={c.suave} />
      <path d="M0 98Q50 78 100 92T200 88V110H0Z" fill={c.fuerte} />
      <path d="M160 16a12 12 0 1 0 10 19 10 10 0 0 1-10-19Z" fill={c.fuerte} />
      <path d="M36 22v8M32 26h8M178 58v6M175 61h6" fill="none" stroke={c.fuerte} strokeWidth="2" strokeLinecap="round" />
      <circle cx="62" cy="36" r="2" fill={c.fuerte} />
      <circle cx="140" cy="44" r="1.6" fill={c.fuerte} />
    </svg>
  );
}

export function Amanecer({ tono = "claro", className }: { tono?: Tono; className?: string }) {
  const c = colores(tono);
  return (
    <svg className={className} width="120" height="64" viewBox="0 0 120 64" role="img" aria-label="Amanecer" style={{ overflow: "visible" }}>
      <circle className="energia-dial" style={{ transformBox: "fill-box", transformOrigin: "center" }} cx="60" cy="46" r="17" fill={c.medio} />
      <path d="M60 20v-8M38 28l-5-5M82 28l5-5M24 46h-9M96 46h9" fill="none" stroke={c.fuerte} strokeWidth="2" strokeLinecap="round" />
      <path d="M0 64V54Q30 44 60 52T120 50V64Z" fill={c.fuerte} />
    </svg>
  );
}

export function Brote({ tono = "claro", className }: { tono?: Tono; className?: string }) {
  const c = colores(tono);
  return (
    <svg className={className} width="92" height="70" viewBox="0 0 100 70" role="img" aria-label="Brote creciendo" style={{ overflow: "visible" }}>
      <path d="M33 48h34l-4 20H37Z" fill={c.fuerte} />
      <rect x="30" y="43" width="40" height="7" rx="3.5" fill={c.fuerte} />
      <path d="M50 43V26" fill="none" stroke={c.fuerte} strokeWidth="2" strokeLinecap="round" />
      <path d="M50 30C39 30 33 23 33 14c9 0 17 5 17 16Z" fill={c.medio} />
      <path d="M50 26c0-9 6-16 17-16 0 9-6 16-17 16Z" fill={c.fuerte} />
    </svg>
  );
}

export function Nube({ tono = "claro", className }: { tono?: Tono; className?: string }) {
  const c = colores(tono);
  return (
    <svg className={className} width="110" height="48" viewBox="0 0 120 48" role="img" aria-label="Nube suave" style={{ overflow: "visible" }}>
      <path d="M28 40a12 12 0 0 1 1-24 16 16 0 0 1 30-5 14 14 0 0 1 27 9 10 10 0 0 1-1 20Z" fill={c.suave} />
      <path d="M44 40a10 10 0 0 1 0-20 12 12 0 0 1 22 2 9 9 0 0 1 4 18Z" fill={c.medio} />
      <path d="M98 12v8M94 16h8M14 22v6M11 25h6" fill="none" stroke={c.fuerte} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Camino de piedras (desglose de una tarea): una piedra por paso; las hechas se llenan, la actual lleva anillo. */
export function CaminoPiedras({ hechos, total, tono = "claro", className }: { hechos: number; total: number; tono?: Tono; className?: string }) {
  const c = colores(tono);
  const n = Math.max(1, Math.min(total, 5));
  const ancho = 40 + (n - 1) * 56;
  const xs = Array.from({ length: n }, (_, i) => 20 + i * 56);
  return (
    <svg className={className} width={ancho} height="44" viewBox={`0 0 ${ancho} 44`} role="img" aria-label={`Camino de ${n} pasos, ${Math.min(hechos, n)} hechos`} style={{ overflow: "visible" }}>
      {xs.slice(1).map((x, i) => (
        <path key={x} d={`M${xs[i] + 12} ${i % 2 ? 26 : 18}Q${(xs[i] + x) / 2} ${i % 2 ? 10 : 34} ${x - 12} ${(i + 1) % 2 ? 26 : 18}`} fill="none" stroke={c.fuerte} strokeWidth="2" strokeLinecap="round" strokeDasharray="1 6" />
      ))}
      {xs.map((x, i) => {
        const y = i % 2 ? 18 : 26;
        const hecho = i < hechos;
        const actual = i === hechos;
        return (
          <g key={x}>
            {actual && <circle className="energia-dial" style={{ transformBox: "fill-box", transformOrigin: "center" }} cx={x} cy={y} r="17" fill={c.suave} />}
            <circle cx={x} cy={y} r="11" fill={hecho ? c.fuerte : "none"} stroke={c.fuerte} strokeWidth="2" />
            {hecho && <path d={`M${x - 4} ${y}l3 3 5-6`} fill="none" stroke="var(--surface)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />}
          </g>
        );
      })}
    </svg>
  );
}
