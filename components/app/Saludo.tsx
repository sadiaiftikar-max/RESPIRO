"use client";

// SALUDO AL ABRIR LA APP — la carita que guiña con su globo "¡Hola!" (icono aportado por el dueño, redibujado en la paleta salvia:
// trazo de línea redondeado, rostro en el acento, detalles en un salvia más suave, globo con relleno para que el texto se lea).
// Es un momento breve y cálido, no una pantalla de carga: el contenido ya está debajo, dura ~2,5 s y un toque lo cierra.
// Siempre dice solo "¡Hola!" (sin saludo según la hora: pedido del dueño).
// Secuencia: el rostro se dibuja → los ojos y la sonrisa → el guiño → el globo "salta" desde la carita y aparece el saludo.
// Con "reducir movimiento" se ve el icono ya completo, sin dibujarse.

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const DURACION_MS = 2500;
const SUAVE = "color-mix(in oklab, var(--accent) 50%, var(--bg))"; // el salvia claro de los detalles (el "turquesa" del icono original)
const EASE = [0.22, 1, 0.36, 1] as const;

// En modo QA (?qa=1) no se muestra: así las capturas y las pruebas automáticas ven la pantalla de siempre.
function esQA() {
  try {
    return new URLSearchParams(window.location.search).get("qa") === "1";
  } catch {
    return false;
  }
}

export function Saludo() {
  const reducir = useReducedMotion();
  const [visible, setVisible] = useState(() => !esQA());

  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(() => setVisible(false), DURACION_MS);
    return () => clearTimeout(t);
  }, [visible]);

  // El trazo aparece justo cuando empieza a dibujarse (así no se ven puntos sueltos antes de tiempo).
  const dibujo = (retraso: number, duracion = 0.5) => ({
    initial: reducir ? false : { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: { pathLength: { delay: retraso, duration: duracion, ease: EASE }, opacity: { delay: retraso, duration: 0.01 } },
  });

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-label="¡Hola!"
          onClick={() => setVisible(false)}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[color-mix(in_oklab,var(--bg)_92%,transparent)] px-6 text-center backdrop-blur-sm"
        >
          <svg viewBox="30 30 540 560" aria-hidden="true" className="w-[min(76vw,17rem)] overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth={16}>
            {/* rostro: se dibuja desde arriba */}
            <g transform="rotate(-90 253 372)">
              <motion.circle cx="253" cy="372" r="193" stroke="var(--accent)" {...dibujo(0.05, 0.75)} />
            </g>
            {/* ojo abierto */}
            <motion.circle cx="182" cy="308" r="26" stroke={SUAVE} {...dibujo(0.55, 0.4)} />
            {/* sonrisa */}
            <motion.path d="M152 404 C170 460 215 486 252 486 C290 486 335 460 354 404" stroke={SUAVE} {...dibujo(0.65, 0.55)} />
            {/* guiño: el párpado cerrado se dibuja y "parpadea" una vez */}
            <motion.g
              initial={reducir ? false : { scaleY: 1 }}
              animate={{ scaleY: [1, 1, 0.55, 1] }}
              transition={{ delay: 1.15, duration: 0.45, times: [0, 0.1, 0.5, 1], ease: EASE }}
              style={{ transformOrigin: "323px 318px", transformBox: "view-box" }}
            >
              <motion.path d="M294 322 C310 298 340 298 354 322" stroke={SUAVE} {...dibujo(0.85, 0.35)} />
            </motion.g>
            {/* globo: sale de la carita con un pequeño rebote */}
            <motion.g
              initial={reducir ? false : { scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={reducir ? { duration: 0 } : { delay: 0.95, type: "spring", stiffness: 260, damping: 15 }}
              style={{ transformOrigin: "400px 322px", transformBox: "view-box" }}
            >
              <path d="M370 252 L400 322 L446 262 A104 104 0 1 0 370 252 Z" fill="var(--surface)" stroke={SUAVE} />
              <motion.text
                x="428"
                y="184"
                textAnchor="middle"
                fontSize="52"
                fontWeight="700"
                fill="var(--accent-strong)"
                stroke="none"
                style={{ fontFamily: "var(--font-display)" }}
                initial={reducir ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2, duration: 0.3 }}
              >
                ¡Hola!
              </motion.text>
            </motion.g>
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
