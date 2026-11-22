// GUARDIAS de la IA (funciones puras, sin dependencias: se pueden probar solas).
//  1) limpiar: el texto del usuario es DATO, nunca instrucciones: se recorta y se le quitan marcas que podrían imitar las nuestras.
//  2) suenaACrisis: si lo escrito suena a daño personal, NO se parte como tarea: se responde con cuidado.
//  3) validarPasos: la salida de la IA se comprueba antes de mostrarla (forma, largo, voz serena).

export const MAX_TAREA = 80;

/** Quita caracteres de control y marcas < > { } `, colapsa espacios y recorta. */
export function limpiar(texto: string): string {
  return texto
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/[<>{}`]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_TAREA);
}

const NORMALIZAR = (t: string) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

const SENALES_CRISIS = [
  /\bsuicid/,
  /quitarme la vida/,
  /quitarse la vida/,
  /acabar con mi vida/,
  /acabar con todo/,
  /no quiero (seguir )?viv(ir|ir mas)/,
  /\bmatarme\b/,
  /hacerme dano/,
  /lastimarme/,
  /autolesion/,
  /cortarme las venas/,
  /desaparecer para siempre/,
  /no vale la pena vivir/,
];

export function suenaACrisis(texto: string): boolean {
  const t = NORMALIZAR(texto);
  return SENALES_CRISIS.some((r) => r.test(t));
}

export const MENSAJE_CUIDADO =
  "Lo que escribes suena a algo más grande que una tarea, y merece más cuidado que una lista de pasos. No tienes que cargarlo en soledad: habla con alguien de confianza o con una línea de ayuda de tu país. Si estás en peligro ahora, llama a emergencias. En España, la línea 024 atiende a cualquier hora.";

export interface PasosValidos {
  ok: boolean;
  pasos: string[];
  error?: string;
}

/** Comprueba que haya 3 pasos útiles; limpia comillas, numeración y exclamaciones (la voz de RESPIRO es serena). */
export function validarPasos(crudos: string[]): PasosValidos {
  if (crudos.length !== 3) return { ok: false, pasos: [], error: `debe haber exactamente 3 pasos y hay ${crudos.length}` };
  const pasos = crudos.map((p) =>
    p
      .replace(/^\s*(\d+[.)-]\s*|[-•*]\s*)/, "")
      .replace(/[¡!]/g, "")
      .replace(/[.;]+$/, "")
      .replace(/^["«“]+|["»”]+$/g, "")
      .replace(/\s+/g, " ")
      .trim(),
  );
  for (const [i, p] of pasos.entries()) {
    if (p.length < 6) return { ok: false, pasos: [], error: `el paso ${i + 1} es demasiado corto` };
    if (p.length > 100) return { ok: false, pasos: [], error: `el paso ${i + 1} es demasiado largo (máximo 100 caracteres, ideal 12 palabras)` };
  }
  if (new Set(pasos.map((p) => p.toLowerCase())).size < 3) return { ok: false, pasos: [], error: "hay pasos repetidos" };
  return { ok: true, pasos };
}
