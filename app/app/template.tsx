"use client";

// Animación al cambiar de sección. Next.js vuelve a montar esta plantilla en cada navegación, así que el contenido
// entra deslizándose desde el lado hacia el que te mueves (la barra de abajo se queda quieta y su píldora se desliza).
// Desglose y cierre del día entran subiendo suavemente. Con "reducir movimiento" solo se atenúa (lo gestiona MotionConfig).

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";

const ORDEN = ["/app", "/app/espera", "/app/semana", "/app/perfil"];
let ultima = 0;

export default function PlantillaApp({ children }: { children: ReactNode }) {
  const ruta = usePathname();
  const [desde] = useState(() => {
    const i = ORDEN.indexOf(ruta);
    if (i === -1) return { x: 0, y: 28 };
    return { x: i === ultima ? 0 : i > ultima ? 44 : -44, y: 0 };
  });

  useEffect(() => {
    const i = ORDEN.indexOf(ruta);
    if (i !== -1) ultima = i;
  }, [ruta]);

  return (
    <motion.div
      className="flex flex-1 flex-col"
      initial={{ opacity: 0, x: desde.x, y: desde.y }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
