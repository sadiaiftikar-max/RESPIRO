// Eventos del funnel (36/60). Sin backend todavía: se guardan en el navegador con una sesión anónima.
// En la Sesión 6 este módulo envía los eventos al servidor; los nombres ya son los definitivos.

export type EventoFunnel =
  | "landing_vista"
  | "onboarding_iniciado"
  | "onboarding_paso_completado"
  | "espejo_visto"
  | "primer_paso_hecho"
  | "resultado_visto"
  | "paywall_visto"
  | "plan_elegido"
  | "checkout_iniciado"
  | "login_enlace_solicitado"
  | "login_completado"
  | "app_checkin_hecho"
  | "app_tarea_hecha"
  | "app_desglose_pedido"
  | "app_traida_de_espera"
  | "app_dia_cerrado";

const CLAVE_SESION = "respiro:sesion";
const CLAVE_COLA = "respiro:eventos";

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

export function registrar(evento: EventoFunnel, datos: Record<string, string | number | boolean | null> = {}) {
  if (typeof window === "undefined") return;
  const registro = { evento, datos, sesion: sesionAnonima(), qa: esQA(), t: Date.now() };
  try {
    const cola = JSON.parse(localStorage.getItem(CLAVE_COLA) ?? "[]") as unknown[];
    cola.push(registro);
    localStorage.setItem(CLAVE_COLA, JSON.stringify(cola.slice(-200)));
  } catch {
    // sin almacenamiento: el evento se pierde, la app sigue funcionando
  }
}
