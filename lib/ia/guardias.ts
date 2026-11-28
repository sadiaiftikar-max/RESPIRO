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

// Frases que NO se parten como tarea. El texto llega sin acentos y en minúsculas (NORMALIZAR).
// Es la primera red; la IA es la segunda (puede marcar "cuidado" ante frases que aquí no estén).
// Ante la duda se prefiere responder con cuidado. Los casos están en scripts/probar-guardias.mjs.
const EXAGERACIONES = "(?! de (la )?(risa|verguenza|ganas|sueno|hambre|amor|calor|frio|curiosidad|aburrimiento|envidia))";
const SENALES_CRISIS = [
  /\bsuicid/,
  /quitar(me|se) la vida/,
  /(acabar|terminar) con (mi vida|todo|conmigo)/,
  new RegExp(`\\b(quiero|quisiera|deseo|prefiero) morir(me)?\\b${EXAGERACIONES}`),
  new RegExp(`\\bme (quiero|quisiera) morir\\b${EXAGERACIONES}`),
  /\bojala (me )?(muera|muriera|no despert)/,
  /\bmejor muert[oa]\b/,
  /no quiero (seguir )?(viv|existir|despertar)/,
  /no quiero (seguir|estar) (aqui|viv|mas aqui)/,
  /no quiero estar aqui/,
  /no (aguanto|puedo) (mas )?(con )?(mi vida|la vida|vivir)/,
  /no vale la pena (vivir|seguir viviendo)/,
  /\bquiero desaparecer\b/,
  /desaparecer para siempre/,
  /\bmatarme\b/,
  /hacerme dano/,
  /lastimarme\b(?! (el|la) )/,
  /autolesion/,
  /\bcortarme\b(?! (el|la|las|los|un|una)? ?(pelo|cabello|unas|barba|flequillo|las puntas))/,
  /tomar(me)? (todas )?(las|mis) pastillas.*(dormir para siempre|morir)|tomar(me)? todas (las|mis) pastillas|sobredosis/,
  /\bahorcarme\b/,
  /pegarme un tiro/,
  /tirarme (de|desde) (un|una|el|la|mi) (puente|edificio|balcon|azotea|ventana|tren)/,
  /\bkill myself\b/,
  /\bwant to die\b/,
];

export function suenaACrisis(texto: string): boolean {
  const t = NORMALIZAR(texto).replace(/\s+/g, " ");
  return SENALES_CRISIS.some((r) => r.test(t));
}

export const MENSAJE_CUIDADO =
  "Lo que escribes suena a algo más grande que una tarea, y merece más cuidado que una lista de pasos. No tienes que cargarlo en soledad: habla hoy con alguien de confianza. Si estás en peligro ahora, llama al número de emergencias de tu país (112 en Europa, 911 en gran parte de América). En findahelpline.com encuentras una línea de ayuda gratuita de tu país; en España, la 024 atiende a cualquier hora.";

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
