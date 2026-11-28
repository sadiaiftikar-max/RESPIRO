# VEREDICTO revisor-visual — Hoy (pantalla principal de la app interna) — 4ª revisión
Fecha: 2026-11-28 00:00
Screenshot: docs/revisiones/hoy-375.png
Usabilidad: 28/40
Craft: 14/20
Copy (si vende): N-A
Fidelidad (si hubo referencia): N-A
Veredicto: NO LISTA
Top defectos:
1. [Parte baja, sobre el botón flotante] "12 tareas descansan en tu Sala de espera" queda desvaído bajo el degradado del pie y parece deshabilitado; el enlace "Cerrar el día" no se ve en la primera vista; en la captura con una tarea hecha el botón corta el texto del bloque inferior. Fix: acortar la parte superior para que ambos enlaces queden sobre el degradado (o llevarlos a una sola fila) y reservar abajo el alto real del pie (components/app/Shell.tsx l.111-116).
2. [Junto al título] El dial de 64px se lee como un indicador de carga a medias (marcas casi invisibles) y repite lo que ya dice la píldora "Media"; la "respiración" de la ficha solo escala el halo de la perilla (Dial.tsx l.108). Fix: integrar la energía en un solo control compacto, o dar al dial tamaño y rótulo legibles, y aplicar energia-dial al círculo completo.
3. [Toda la columna] Desvío de FICHA-ARTE: 16px uniformes entre cabecera, título, energía, lista y aviso (la ficha pide 24px entre bloques), tarjeta con py-4 (pide 20px), fecha pegada a la marca y 5 tamaños de texto (12/14/17/20/26). Fix: mt-6 entre bloques, py-5 en tarjetas, botón principal en text-xl, recuperando altura al compactar la energía.
4. [Botón principal, lista vacía; verificado solo en código] Sin ninguna tarea que quepa hoy, el botón principal es "Cerrar el día" (app/app/hoy.tsx l.86-92) y el texto menciona la Sala de espera sin enlace dentro del bloque. Fix: con lista vacía, acción principal "Traer de la Sala de espera" o "Añadir una tarea"; "Cerrar el día" como enlace.
5. [Barra de navegación] Tres de cuatro destinos son solo iconos (bandeja, calendario, persona), sin respuesta al toque (Shell.tsx l.46-66); "Espera" no se adivina por la bandeja. Fix: etiqueta visible pequeña bajo cada icono y whileTap 0.97.

## Detalle
Usabilidad: h1:3 h2:3 h3:3 h4:3 h5:3 h6:3 h7:2 h8:2 h9:3 h10:3
Craft: jerarquía:3 profundidad:3 identidad:3 movimiento:3 encaje:2
Otras observaciones: el bloque "RESPIRO notó" usa el mismo fondo que una tarea hecha; el grupo de energía usa role="radio" sin navegación por flechas; el aviso de deshacer no tiene animación de salida y se va solo a los 9 s; el formulario de nueva tarea aparece sin transición.
La captura despues/hoy-una-hecha.png muestra un texto de "RESPIRO notó" distinto al del código actual: ese estado no está capturado con la versión vigente.
Hora no disponible para el revisor (00:00 es un valor de relleno).
