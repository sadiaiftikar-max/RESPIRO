import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Wix_Madefor_Text } from "next/font/google";
import "./globals.css";

// PRUEBA pedida por el dueño (2026-11-21): títulos en Cormorant Garamond. Para volver a Geologica, ver FICHA-ARTE.md.
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const wix = Wix_Madefor_Text({
  variable: "--font-wix",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "RESPIRO — tu día en 3 tareas y cero rojo",
  description:
    "Planificador diario en español que adapta tus prioridades a tu energía, parte lo que te bloquea con IA y guarda lo pendiente sin culpa.",
};

export const viewport: Viewport = {
  themeColor: "#f6f3ec",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${cormorant.variable} ${wix.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
