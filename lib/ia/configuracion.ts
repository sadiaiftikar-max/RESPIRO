import "server-only";

// Configuración de la IA (SOLO servidor). Todo sale de variables de entorno: cambiar de modelo o de tope no toca el código.
// La clave (ANTHROPIC_API_KEY) la lee el SDK directamente del entorno: jamás se importa en el navegador.

const num = (v: string | undefined, porDefecto: number) => {
  const n = Number(v);
  return Number.isFinite(n) && v !== undefined && v !== "" ? n : porDefecto;
};

export const IA = {
  /** Modelo que parte las tareas. Haiku 5.5: el más barato y suficiente para 3 pasos cortos. */
  modelo: process.env.AI_MODEL || "claude-haiku-5-5",
  tieneClave: () => Boolean(process.env.ANTHROPIC_API_KEY),
  maxTokens: 800,
  timeoutMs: 20_000,
  reintentosSDK: 2,
  precioEntradaPorM: num(process.env.AI_PRECIO_ENTRADA_USD_M, 0.1),
  precioSalidaPorM: num(process.env.AI_PRECIO_SALIDA_USD_M, 0.5),
  limiteDiarioUSD: num(process.env.AI_LIMITE_DIARIO_USD, 2),
  limiteMensualUSD: num(process.env.AI_LIMITE_MENSUAL_USD, 20),
  // Cuotas (versión local/en memoria; en la Sesión 6 pasan a la base de datos con control atómico por usuario)
  cuotaAppPorSesionDia: 10, // el mismo tope que ve el usuario en su perfil
  cuotaAppPorIpDia: 60,
  cuotaOnboardingPorSesion: 3,
  cuotaOnboardingPorIpHora: 6,
} as const;
