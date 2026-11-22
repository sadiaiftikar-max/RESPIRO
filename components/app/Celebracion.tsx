"use client";

// CELEBRACIÓN DE TAREA HECHA — la animación Lottie del dueño (check que se dibuja dentro de un círculo, con un destello y
// pequeñas piezas que se abren y se desvanecen), recoloreada a la paleta salvia. Pensada para dar satisfacción sin ruido:
//  · dura ~1,7 s y se va sola; un toque la cierra al instante (nunca bloquea),
//  · el fondo se atenúa con un velo suave del color de la app (no un golpe de color),
//  · el mensaje entra después del check y habla en la voz de RESPIRO (sin exclamaciones),
//  · con "reducir movimiento" solo se ve el check final y el mensaje, sin partículas.
// El reproductor (lottie-web, versión ligera) se carga la primera vez que hace falta: no pesa en la página de ventas.

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { alCelebrar, type MensajeCelebracion } from "@/lib/app-store";

const DURACION_MS = 2000;
const ULTIMO_FOTOGRAMA = 96; // el destello termina hacia el cuadro 89; a 60 fps ≈ 1,6 s
const FOTOGRAMA_ESTATICO = 45; // el check ya está completo y sin partículas (para "reducir movimiento")

export function Celebracion() {
  const reducir = useReducedMotion();
  const [actual, setActual] = useState<(MensajeCelebracion & { id: number }) | null>(null);
  const contenedor = useRef<HTMLDivElement>(null);
  const cierre = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return alCelebrar((m) => {
      if (cierre.current) clearTimeout(cierre.current);
      setActual({ ...m, id: Date.now() });
      // una vibración muy leve en el móvil: confirma el logro sin ruido
      try {
        navigator.vibrate?.(12);
      } catch {
        // sin vibración: no pasa nada
      }
      cierre.current = setTimeout(() => setActual(null), DURACION_MS);
    });
  }, []);

  useEffect(() => {
    if (!actual || !contenedor.current) return;
    let animacion: { destroy: () => void } | null = null;
    let cancelado = false;
    (async () => {
      const [{ default: lottie }, { default: datos }] = await Promise.all([import("lottie-web/build/player/lottie_light"), import("@/lib/animaciones/tarea-hecha.json")]);
      if (cancelado || !contenedor.current) return;
      const anim = lottie.loadAnimation({ container: contenedor.current, renderer: "svg", loop: false, autoplay: false, animationData: datos, rendererSettings: { preserveAspectRatio: "xMidYMid meet" } });
      animacion = anim;
      if (reducir) anim.goToAndStop(FOTOGRAMA_ESTATICO, true);
      else anim.playSegments([0, ULTIMO_FOTOGRAMA], true);
    })();
    return () => {
      cancelado = true;
      animacion?.destroy();
    };
  }, [actual, reducir]);

  return (
    <AnimatePresence>
      {actual && (
        <motion.div
          key={actual.id}
          role="status"
          aria-live="polite"
          onClick={() => setActual(null)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[color-mix(in_oklab,var(--bg)_78%,transparent)] px-6 text-center backdrop-blur-sm"
        >
          <div ref={contenedor} aria-hidden="true" className="aspect-square w-[min(92vw,26rem)]" />
          <motion.div
            initial={{ opacity: 0, y: reducir ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reducir ? 0 : 0.55, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="-mt-20 flex flex-col items-center gap-1"
          >
            <p className="text-3xl font-semibold tracking-tight [font-family:var(--font-display)]">{actual.titulo}</p>
            <p className="text-lg text-[var(--text-secondary)]">{actual.sub}</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
