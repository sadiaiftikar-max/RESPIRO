# VEREDICTO revisor-visual — paywall (3ª revisión)
Fecha: 2026-11-21 17:00
Screenshot: docs/revisiones/paywall-375.png
Usabilidad: 32/40
Craft: 13/20
Copy (si vende): 16/20
Fidelidad (si hubo referencia): N-A
Veredicto: NO LISTA
Top defectos: (1) identidad 2: ningún dispositivo ownable en la pantalla (solo una hoja de 22 px arriba a la derecha; la ficha prevé el brote/dibujo de línea en el plan) y el kit se lee como "paywall verde con serif"; (2) jerarquía 2: el precio ($4,99 / $39,99, text-3xl bold) pesa igual que el titular (text-3xl) y hay 5 tamaños (base, lg, xl, 2xl, 3xl) vs máx 3; (3) selección débil y asimétrica: el borde degradé de la tarjeta elegida se desvanece a la derecha/abajo (22% de acento) y la no elegida tiene un borde gris más fuerte en ese lado; (4) pie fijo de ~198 px (24% del alto de 812) con 4 líneas de texto que tapa el timeline a mitad de frase en la primera vista y repite la fecha del cobro; (5) "Hoy no pagas nada" no avisa que se pide tarjeta (FICHA-MERCADO: prueba con tarjeta) y "Te avisamos por correo" aún no existe (Resend, Sesión 6).

## Detalle
USABILIDAD 32/40 (h1:3 h2:4 h3:3 h4:3 h5:4 h6:3 h7:3 h8:3 h9:3 h10:3)
CRAFT 13/20 (jerarquía:2 profundidad:3 identidad:2 movimiento:3 encaje:3)
COPY 16/20 (idea:3 especificidad:3 emoción:3 oferta:3 acción:4). Ningún eje <=2.
Gate doble: NO se cumple (usabilidad 32 < 36; craft 13 < 16). Copy sí cumple (>=16, ningún eje <=2).

Gate de carga cognitiva: 0 fallas (3 beneficios, 2 planes, 1 acción primaria, bloques de <=3 líneas, el "qué sigue" es obvio con la línea de tiempo y la fecha).

CTA héroe vivo (verificado en captura + código): contraste #3F7461 sobre #EAF2EC ≈ 4,7:1 OK · whileTap 0,97 vía MotionLink OK · nunca deshabilitado OK · 56 px y ancho completo, en el pie fijo OK. Cumple los 4.

Conversión: titular bold con "sin culpa" en acento OK · hairline degradé en plan elegido y timeline (2 de 3) OK · chips SVG en los 3 beneficios OK (sin emojis; chip a 10% de acento, poco visible pero presente) · secciones separadas por tarjeta #F5FAF6 sobre #EAF2EC + borde (delta de fondo mínimo, se distinguen por el borde).

FICHA-ARTE: paleta (#EAF2EC / #F5FAF6 / #3F7461), Cormorant única, radios 18/16 coinciden. Sin dibujo de línea del paywall (la ficha lo reserva a momentos clave). Test anti-clon: no es Capítulo (papel cálido + Petrona/Karla) ni Umbral; paleta y par vetados para el próximo proyecto, no para este.

Verificado en código (contenido.tsx, ui.tsx, SoloCliente.tsx): MotionConfig reducedMotion="user" envuelve la pantalla OK · Cascada/Aparece escalonan beneficios y planes (60 ms) OK, pero titular, subtítulo y timeline no entran escalonados y las dos Cascada arrancan a la vez · línea del timeline se dibuja (scaleY 0,6 s) OK · whileTap en planes OK · sin conteo del precio, sin transición del importe al cambiar de plan (el monto del pie y el nodo 3 cambian de golpe) · fechas correctas (hoy 21-nov → día 5 = 26, día 7 = 28) · altura de tarjetas estable en ambos estados (verificado en paywall-anual.png: corrección de la 2ª revisión confirmada).

## Fallas por gravedad
CRÍTICAS
(ninguna)

ALTAS
1. [Identidad, arriba-derecha y cabecera] Un solo ícono de hoja de 22 px; ninguna ilustración de línea ni dispositivo propio (la ficha define brote/camino). Sin el logo no se distingue de otro paywall serif verde. Fix: ilustración de brote en línea salvia (≈64-80 px) junto al titular o sobre el timeline, con el mismo trazo que el resto del funnel.
2. [Jerarquía, titular vs precios] Titular 3xl y precios 3xl bold compiten; además hay 5 tamaños (base/lg/xl/2xl/3xl). Fix: titular a 4xl (o precios a 2xl) y colapsar lg/xl a un solo tamaño de cuerpo; el CTA (2xl) ya es el cuarto nivel.
3. [Tarjetas de plan, estado elegido] La selección es solo borde degradé + check; el degradé llega a 22% de acento y en el lado derecho/inferior el borde elegido es más pálido que el gris de la tarjeta no elegida (visible en ambas capturas). Fix: relleno 8-10% de acento en la elegida y degradé hasta ≥60% de acento, para que "elegido" se lea sin mirar el check.
4. [Pie fijo] ~198 px de 812 (24%) con CTA + 2 líneas de cobro + 2 líneas de garantía; en la primera vista el timeline queda cortado a media frase y la fecha del cobro aparece en el pie y en el nodo 3. La garantía parte "Si no te sirve, / garantía de 7 días de Hotmart" en mitad de frase. Fix: pie de 3 líneas máx (CTA + "Primer cobro el 28 de noviembre: $4,99/mes · Cancelas cuando quieras"), y mover la garantía a una línea propia dentro/bajo el timeline.

MEDIAS
5. [Línea de pago] "Hoy no pagas nada" no menciona que el checkout pedirá tarjeta (FICHA-MERCADO: prueba con tarjeta, excluye a quien no la tiene) → riesgo de rebote/desconfianza en Hotmart. Fix: "Hoy no pagas nada · se pide tarjeta para activar la prueba" cuando se confirme el checkout real.
6. [Subtítulo] Sin tarea cae a "Tu día según tu energía se queda guardado", que repite el primer beneficio; con tarea de 80 caracteres (maxLength del onboarding) el subtítulo pasa a 4+ líneas y empuja los planes. Fix: truncar la tarea a ~40 caracteres con elipsis; reescribir el fallback.
7. [Titular] "Guarda tu primer día" vende guardar, no el alivio ni la prueba gratis; funciona como continuidad pero el beneficio emocional vive solo en "sin culpa". Fix opcional: abrir con el alivio ("Empieza mañana con la pizarra limpia") y dejar "guardado" al subtítulo (deseo #1 de la ficha).
8. [Planes, a11y] role="radio" sin flechas de teclado ni tabindex itinerante: un usuario de teclado tabula por ambos radios y no los opera como grupo. Fix: tabIndex roving + onKeyDown con flechas.
9. [Movimiento] Importe del pie, nodo 3 y borde elegido cambian sin transición al tocar un plan; titular/timeline sin stagger. Fix: crossfade de 200 ms en el importe y entrada escalonada del bloque completo.
10. [Salida] "Ahora no" queda bajo el pliegue y lleva a "/" sin aviso; la X y la hoja arriba también van a "/" (tres salidas al mismo destino).
11. [Carga] SoloCliente devuelve null hasta hidratar: pantalla en blanco breve en conexiones lentas. Fix: esqueleto con la forma de planes.

## Pendientes (anotar, no bloquean este veredicto)
- Verificar en el panel de Hotmart desde cuándo cuenta la garantía de 7 días (igual a la prueba de 7) y qué cubre; hoy la frase es cierta solo si cuenta desde el cobro.
- "Te avisamos por correo antes de cualquier cobro": promesa en la pantalla; el correo (Resend) no existe hasta Sesión 6. Debe estar operativo antes de vender (gate 61).
- No hay captura de estado de error/falla de checkout ni offline en el paywall (h9 queda en 3 por falta de evidencia).
- Capturas: paywall-completo.png sigue mostrando el pie fijo a mitad (artefacto); falta una captura con scroll al final que muestre el nodo "Día 7" completo y "Ahora no".

## NOTAS (decisiones del dueño, NO penalizadas; solo riesgo de conversión)
- Mensual primero y preseleccionado, mismo peso que el anual, sin badge/"ahorra"/precio mensual equivalente: el anual ahorra $19,89 (33%) y no se comunica; riesgo de bajar ARPU y adopción del anual (50 C2-4 mide mejora cuando el ahorro se hace evidente). Medir con tráfico real.
- Sin prueba social (aún no hay reseñas reales): honesto; la personalización con la tarea y la energía del usuario hace de prueba de demo. Revisar al tener los primeros testimonios.
- Garantía 7 días = prueba 7 días (el 52 pide garantía mayor que la prueba): confirmar con Hotmart.
- Sin descuento de rescate en "Ahora no".
- El CTA lleva a /entrar (modo demostración) hasta conectar el cobro real en Sesión 6.

## Mejoras desde la 2ª revisión (confirmadas en captura)
- Tarjetas de igual altura y mismo borde de 2 px en ambos estados (sin saltos al elegir anual).
- Tres beneficios con chips SVG en lenguaje del usuario, sin "IA" ni "Sala de espera" (h2 sube a 4; copy idea/emoción suben a 3).
- Línea de tiempo con títulos de una línea y fechas; nodo "Día 7" legible en código (sigue parcialmente tapado por el pie en la primera vista).
- Entrada escalonada en beneficios y planes (movimiento 2 → 3).
- Garantía como frase completa cerca del CTA.
