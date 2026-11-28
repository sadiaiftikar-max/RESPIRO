// Eventos del funnel (36/60): sesión anónima, copia corta en el navegador y envío al servidor (/api/eventos).

import type { EventoFunnel } from "@/lib/nombres-eventos";
export type { EventoFunnel };

const CLAVE_SESION = "respiro:sesion";
const CLAVE_COLA = "respiro:eventos";
const CLAVE_ORIGEN = "respiro:origen";

export function sesionAnonima(): string {
  try {
    let id = localStorage.getItem(CLAVE_SESION);
    if (!id) {
      id = `s_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
      localStorage.setItem(CLAVE_SESION, id);
    }
    return id;
  } catch {
    return "s_sin_almacenamiento";
  }
}

// Modo QA (?qa=1): los eventos se marcan para excluirlos del embudo real (60).
function esQA(): boolean {
  try {
    return new URLSearchParams(window.location.search).get("qa") === "1";
  } catch {
    return false;
  }
}

/** De dónde llegó la visita (etiquetas utm del enlace); se recuerda para atribuir los pasos siguientes. */
function origen(): Record<string, string> {
  try {
    const q = new URLSearchParams(window.location.search);
    const nuevo: Record<string, string> = {};
    for (const k of ["utm_source", "utm_medium", "utm_campaign"]) {
      const v = q.get(k);
      if (v) nuevo[k] = v.slice(0, 60);
    }
    if (Object.keys(nuevo).length) localStorage.setItem(CLAVE_ORIGEN, JSON.stringify(nuevo));
    return JSON.parse(localStorage.getItem(CLAVE_ORIGEN) ?? "{}") as Record<string, string>;
  } catch {
    return {};
  }
}

export function registrar(evento: EventoFunnel, datos: Record<string, string | number | boolean | null> = {}) {
  if (typeof window === "undefined") return;
  const registro = { evento, datos, sesion: sesionAnonima(), qa: esQA(), t: Date.now() };
  try {
    const cola = JSON.parse(localStorage.getItem(CLAVE_COLA) ?? "[]") as unknown[];
    cola.push(registro);
    localStorage.setItem(CLAVE_COLA, JSON.stringify(cola.slice(-200)));
  } catch {
    // sin almacenamiento: no queda copia local, la app sigue funcionando
  }
  try {
    const cuerpo = JSON.stringify({ evento, sesion: registro.sesion, qa: registro.qa, datos: { ...datos, ...origen() } });
    void fetch("/api/eventos", { method: "POST", body: cuerpo, keepalive: true }).catch(() => {});
  } catch {
    // la medición nunca rompe la app
  }
}
