import type { MetadataRoute } from "next";
import { URL_SITIO } from "@/lib/url";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/privacidad", "/terminos", "/reembolsos", "/aviso-ia"].map((ruta) => ({ url: `${URL_SITIO}${ruta}` }));
}
