# VEREDICTO revisor-visual — paywall (5ª revisión)
Fecha: 2026-11-28 00:00
Screenshot: docs/revisiones/paywall-375.png
Usabilidad: 28/40
Craft: 12/20
Copy (si vende): 14/20
Fidelidad (si hubo referencia): N-A
Veredicto: NO LISTA
Top defectos: (1) el pie fijo corta la frase de la garantía a la mitad y deja "Ahora no" fuera de la primera vista, mientras "no pagas nada" aparece 2 veces más el CTA "gratis" y la fecha y el monto aparecen 2 veces; (2) el brote está metido en la barra superior con -mt-12, entre la X y el isotipo, y se lee como un segundo logo apretado; (3) sin hairline degradé en ningún elemento (la ficha lo pide en la tarjeta destacada) y 5 tamaños de texto; (4) copy sin prueba ni mecanismo bautizado: no muestra los pasos que la persona acaba de ver, no nombra "Amnistía Diaria" ni su dolor; (5) el titular pide "Guarda" y el subtítulo dice "quedan guardados", y bajo el CTA no se dice quién procesa el pago.

## Detalle
USABILIDAD 28/40 (h1:3 h2:3 h3:3 h4:2 h5:3 h6:3 h7:3 h8:2 h9:3 h10:3)
CRAFT 12/20 (jerarquía:2 profundidad:3 identidad:2 movimiento:3 encaje:2)
COPY 14/20 (idea:3 especificidad:2 emoción:2 oferta:3 acción:4). Especificidad y emoción en 2: hay que corregirlas.
Gate doble + copy: NO se cumple (28 < 36; 12 < 16; 14 < 16).

Gate de carga cognitiva: 0 fallas.

CTA héroe vivo (captura + código): contraste con el fondo aprox. 4,7:1 OK · whileTap 0,97 OK · nunca deshabilitado OK · 56 px y ancho completo OK. Cumple los 4.

Conversión: titular con énfasis OK · hairline degradé AUSENTE (baja identidad) · chips SVG sin emojis OK (muy tenues) · secciones distinguibles solo por la tarjeta tintada.

Sub-checks de copy: message-match sin dato de anuncio (N/A) · garantía con plazo cerca del CTA: presente en código, ilegible en la primera vista (tapada por el pie).

Movimiento (código): cascada de entrada, tap en CTA y planes, línea del timeline que se dibuja, reducedMotion="user" y useReducedMotion. El precio cambia sin transición. Conteo, tabs, modales y celebración no aplican.

## Defectos y fix
1. [Franja inferior: tarjeta de prueba y pie] Garantía cortada tras "7 días de"; con una altura de unos 970 px (estimada de la captura completa y el código) sobre 812, "Ahora no" queda tapado. Fix (contenido.tsx l.41, l.56-59, l.146): quitar "No pagas nada hoy" del nodo 1, dejar bajo el CTA solo "Primer cobro el 5 de diciembre: $4,99/mes" + "Cancelas cuando quieras", subir la garantía encima de la línea de tiempo o a los beneficios y compactar hasta que se lea entera sin scroll.
2. [Barra superior, centro] Brote de 44 px superpuesto a la barra, más bajo que la X y el isotipo. Fix (l.66-68): quitar -mt-12 de la cabecera y ponerlo con aire propio junto al titular o en la tarjeta de prueba, usando la altura que libera el fix 1.
3. [Tarjetas de plan y escala tipográfica] Falta el hairline degradé; conviven unos 26/20/17/15/14 px. Fix (l.104-108): borde degradé solo en el plan elegido conservando su relleno tintado; unificar beneficios, nombres y nodos en 2 tamaños bajo el titular.
4. [Subtítulo y beneficios] Promesas sin demostración. Fix (l.45-49, l.69-76): mostrar el primer paso guardado de la tarea (respuestas.pasos), nombrar "Amnistía Diaria" en el tercer beneficio y recoger el dolor elegido en el onboarding (respuestas.dolor).
5. [Titular, subtítulo y microcopy del CTA] "Guarda..." contra "quedan guardados"; objeción 5 de la ficha sin responder. Fix: subtítulo "... están listos para guardar" y bajo el CTA "Pago por Hotmart · cancelas cuando quieras" (confirmar antes si pide tarjeta).

## Otros (menores)
- role="radio" sin flechas ni tabindex itinerante (contenido.tsx l.92-123).
- Tarea larga sin truncar en el subtítulo: empuja los planes.
- X, isotipo y "Ahora no" van los tres a "/"; no hay volver al resultado del onboarding.
- page.tsx usa Suspense con fallback={null}: posible blanco antes del esqueleto de SoloCliente (no verificado en ejecución).

## Notas (no penalizadas)
- Mensual primero, anual con el mismo peso y sin insignia de ahorro: decisión del dueño.
- Cobro real y verificación de la garantía: pendientes del dueño. Recordatorio: ESTADO.md registra que garantía de 7 días igual a la prueba de 7 días puede dejar cobertura real en cero.

## Evidencia pendiente
- Ninguna captura muestra el final con scroll (garantía completa y "Ahora no" sobre el pie).
- paywall-completo.png sale a 360 px, con el borde derecho recortado y el pie a media página: tratado como artefacto de captura.
- paywall-anual.png corresponde a un diseño anterior; no se usó para puntuar. El estado "Anual" actual no está verificado visualmente.
