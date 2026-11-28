import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import "./globals.css";

// Tipografía única (cambio pedido por el dueño el 2026-11-21: elegir una acorde a la app minimalista): DM Sans, geométrica cálida
// de la familia de las apps de bienestar (Headspace/Calm), legible en tamaños pequeños. Ver FICHA-ARTE.md.
const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

import { URL_SITIO } from "@/lib/url";

export const metadata: Metadata = {
  title: "RESPIRO — tu día en hasta 3 tareas y cero rojo",
  description:
    "Planificador diario en español que adapta tus prioridades a tu energía, parte lo que te bloquea con IA y guarda lo pendiente sin culpa.",
  // vista previa al compartir (la imagen sale de app/opengraph-image.tsx) y dirección canónica de cada página
  metadataBase: new URL(URL_SITIO),
  alternates: { canonical: "./" },
  openGraph: { type: "website", locale: "es_ES", siteName: "RESPIRO", url: "./" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#eaf2ec",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${dmSans.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
