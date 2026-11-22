// Estado del funnel (onboarding → paywall → entrada). Vive en el navegador hasta que exista la cuenta (Sesión 6).

export type Energia = "baja" | "media" | "alta";
export type Dolor = "lista" | "empezar" | "cierre" | "abandono" | "otra";
export type Friccion = "culpa" | "ritmo" | "regano";
export type Momento = "despertar" | "trabajo" | "mediodia";
export type Plan = "mensual" | "anual";

export interface Respuestas {
  energia: Energia | null;
  dolor: Dolor | null;
  dolorTexto: string;
  friccion: Friccion | null;
  momento: Momento | null;
  tarea: string;
  plan: Plan;
  /** Los 3 pasos que se le mostraron en la primera victoria (de la IA real o de plantilla): pasan a la app. */
  pasos: string[] | null;
  pasosOrigen: "ia" | "plantilla" | null;
}

export const ENERGIA_ETIQUETA: Record<Energia, string> = { baja: "Baja", media: "Media", alta: "Alta" };

export const PRECIOS: Record<Plan, { nombre: string; precio: string; sufijo: string; cobro: string }> = {
  mensual: { nombre: "Mensual", precio: "$4,99", sufijo: "/mes", cobro: "$4,99" },
  anual: { nombre: "Anual", precio: "$39,99", sufijo: "/año", cobro: "$39,99" },
};

const CLAVE = "respiro:respuestas";

export const VACIAS: Respuestas = { energia: null, dolor: null, dolorTexto: "", friccion: null, momento: null, tarea: "", plan: "mensual", pasos: null, pasosOrigen: null };

export function leerRespuestas(): Respuestas {
  try {
    const crudo = localStorage.getItem(CLAVE);
    if (!crudo) return { ...VACIAS };
    return { ...VACIAS, ...(JSON.parse(crudo) as Partial<Respuestas>) };
  } catch {
    return { ...VACIAS };
  }
}

export function guardarRespuestas(parcial: Partial<Respuestas>): Respuestas {
  const nuevas = { ...leerRespuestas(), ...parcial };
  try {
    localStorage.setItem(CLAVE, JSON.stringify(nuevas));
  } catch {
    // sin almacenamiento: se sigue en memoria de la pantalla
  }
  return nuevas;
}

export function planDesdeTexto(valor: string | null): Plan | null {
  return valor === "mensual" || valor === "anual" ? valor : null;
}

// Fecha legible ("28 de noviembre") sumando días a hoy. Se calcula en el cliente para no desfasar la hidratación.
export function fechaEn(dias: number, base: Date = new Date()): string {
  const f = new Date(base.getTime());
  f.setDate(f.getDate() + dias);
  return f.toLocaleDateString("es", { day: "numeric", month: "long" });
}
