// La dirección pública del sitio. En Vercel llega sola; con dominio propio se pone NEXT_PUBLIC_SITE_URL.
export const URL_SITIO =
  process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
