// Los pasos del embudo que se miden. La misma lista la usan el navegador y el servidor (que rechaza lo demás).
export const EVENTOS = [
  "landing_vista",
  "onboarding_iniciado",
  "onboarding_paso_completado",
  "espejo_visto",
  "primer_paso_hecho",
  "resultado_visto",
  "paywall_visto",
  "plan_elegido",
  "checkout_iniciado",
  "login_enlace_solicitado",
  "login_completado",
  "app_checkin_hecho",
  "app_tarea_hecha",
  "app_desglose_pedido",
  "app_traida_de_espera",
  "app_dia_cerrado",
] as const;

export type EventoFunnel = (typeof EVENTOS)[number];
