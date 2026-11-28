import type { MetadataRoute } from "next";
import { URL_SITIO } from "@/lib/url";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/app", "/api/", "/auth/", "/entrar", "/paywall"] }, sitemap: `${URL_SITIO}/sitemap.xml` };
}
