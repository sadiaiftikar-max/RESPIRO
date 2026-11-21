# VEREDICTO revisor-visual — onboarding (2ª revisión)
Fecha: 2026-11-21 15:00
Screenshot: docs/revisiones/onboarding-375.png
Usabilidad: 31/40
Craft: 14/20
Copy (si vende): 14/20
Fidelidad (si hubo referencia): N-A
Veredicto: NO LISTA
Top defectos: (1) ruleta: el pomo cae siempre sobre una marca larga con su halo y se lee como lupa; en "Armando" el pomo ya está al final y las 28 marcas ya encendidas mientras solo el arco se llena (llenado no sincronizado); (2) CTA del resultado "Desbloquear mi primer día" no dice prueba gratis ni nada del cobro: el paywall llega de sorpresa (eje oferta <=2); (3) resultado sin atrás ni "cambiar mi tarea" (callejón); (4) paso 2: chips de alturas desiguales con huérfanas ("día", "pantalla") por el check reservado; (5) resultado: filas de tareas con la etiqueta en posición distinta, rótulo "PASOS DE EJEMPLO · VISTA PREVIA" partido con huérfana y chip de acento a 4,27:1.

## Equivalencia para el gate del proyecto (mismas cifras, nomenclatura pedida por el dueño)
Veredicto: NECESITA CORRECCIÓN
Usabilidad: 31/40
Craft: 14/20
Copy: 14/20

## Detalle
USABILIDAD 31/40 (h1:3 h2:3 h3:3 h4:3 h5:4 h6:3 h7:3 h8:3 h9:3 h10:3)
CRAFT 14/20 (jerarquía:3 profundidad:3 identidad:3 movimiento:3 encaje:2)
COPY 14/20 (idea:3 especificidad:3 emoción:3 oferta:2 acción:3). Se puntúa como pantalla de conversión (el resultado es el puente al paywall). Eje oferta <=2 -> se corrige aunque el total subiera.
Gate de carga cognitiva: pasa (<=4 opciones, 1 acción, 1 decisión por pantalla). Un elemento que parece interactivo y no lo es: la ruleta del paso 1 (parece slider).
CTA héroe vivo: contraste ~4,9:1 OK; tap whileTap scale .97 en BotonPrimario (código) OK; "Continuar" ya no nace deshabilitado y rellena sugerencia + aviso (onb-3c) OK; 56 px y ancho completo OK. Los 4 se cumplen.
FICHA-ARTE: paleta #EAF2EC / acento #3F7461, Cormorant Garamond única y radios 18/16/999 coinciden con lo visible. Desvío menor: la ficha define el dispositivo como círculo de 3 arcos que respira; lo construido es ruleta de 1 arco de 270° con marcas (el halo sí respira). Actualizar la ficha o el dibujo.
Anti-clon: no coincide con "Capítulo" ni "Umbral" (sin veto).
Verificaciones en código (contenido.tsx, ui.tsx, Dial.tsx, SoloCliente.tsx): h3/h7 y eje 4 realizadas. Reduced-motion global vía MotionConfig reducedMotion="user" (SoloCliente) + useReducedMotion en pasos/Dial + media query del halo: OK. Enter envía en pasos 2-3 (form onSubmit). Sin navegación con flechas en los role="radio". SoloCliente devuelve null hasta hidratar: pantalla en blanco sin skeleton en móvil lento.
Límites de evidencia: onb-5-resultado-completo.png es una captura con pie sticky superpuesto a mitad de página (artefacto): el paso 1 de los "pasos de ejemplo" queda tapado en ambas capturas del resultado, verificado solo en código. onb-4 capta a mitad (1 de 3 líneas).

## Fallas por gravedad
CRÍTICAS
1. [Resultado, CTA fijo] "Desbloquear mi primer día" implica candado pero no anuncia que lo siguiente es una prueba gratis de 7 días ni un cobro: el usuario que llega con confianza se topa con un paywall inesperado (objeción 2 y 5 de la ficha). Fix: "Guardar mi primer día · 7 días gratis" o línea bajo el CTA "Pruébalo 7 días gratis; te avisamos antes de cobrar".
2. [Ruleta, paso 1 y Armando] El pomo (r=104, halo 20) cae siempre sobre las marcas largas de 135°/225°/315°/405° (r 122-136): el trazo sobresale y se lee como lupa (visible en onboarding-375.png y onb-4). En Armando el pomo se pinta ya en el extremo final (initial={false} con progreso=1) y las marcas nacen todas encendidas, mientras solo el arco se llena: el "llenado real" se contradice a simple vista. Fix: no dibujar marcas largas bajo el pomo (o r mayor) y derivar pomo y marcas del mismo valor animado que pathLength.
3. [Resultado, sin atrás] BarraSuperior no muestra flecha en el paso 4 (atras solo en 1-2): quien ve su tarea mal escrita no puede corregirla sin salir por la hoja (que lleva a "/" y reinicia en el paso 0). Fix: enlace "Cambiar mi tarea" bajo la tarjeta o flecha atrás al paso 3.
ALTAS
4. [Paso 2, chips] Alturas desiguales (≈105/130/105/75 px) y huérfanas ("... el / día", "... la / pantalla") porque el check invisible de 24 px sigue reservado. Es el defecto 7 de la 1ª revisión, sin corregir. Fix: check en posición absoluta o ancho del texto completo.
5. [Resultado, tarjeta "Tus 3 de hoy"] La etiqueta "Tu tarea, en pasos" cae a una 2ª línea mientras "Ejemplo" va a la derecha: tres filas, dos layouts. Además el encabezado dice "TUS 3" y 2 de las 3 son ejemplos: se contradice. Fix: título "Tu día, así de ligero" o "1 tuya + 2 de ejemplo", etiqueta siempre a la derecha con el texto truncado a 2 líneas.
6. [Resultado, rótulo 2ª tarjeta] "PASOS DE EJEMPLO · VISTA PREVIA" parte en 2 líneas con huérfana "PREVIA" y el ícono centrado entre ambas; el pie sticky lo corta justo ahí. Fix: "Pasos de ejemplo" en una línea.
7. [Armando] Estado "activa" vs "pendiente": text-tertiary = text-secondary (#5A645E): solo cambia el círculo pulsando; en onb-4 la línea pendiente se ve más marcada (anillo oscuro) que la activa (anillo pálido en pulso). Fix: pendiente a 55% de opacidad, activa en texto primario con punto lleno.
MEDIAS
8. [Resultado, jerga] "Sala de espera" y "la IA" aparecen sin definir en todo el funnel. Fix: "Lo que no alcances esta noche queda a salvo, sin rojo, para mañana" o una frase que explique la Sala de espera.
9. [Contraste] "Tu tarea, en pasos" (14 px, acento sobre chip) ≈4,27:1 <4,5 (defecto 10 de la 1ª revisión, sin corregir). Fix: texto acento al 85% más oscuro.
10. [Pasos 1-3] 25-45% inferior vacío sin pie; paso 3 tiene un hueco central de ~420 px. Fix: subir bloque o anclar sugerencias cerca del teclado.
11. [Movimiento] Sin stagger de opciones ni entrada escalonada del resultado; sin celebración al llegar al resultado (spec N2 anillo que se completa / banner). Lo que sí hay: ruleta que reacciona, llenado 3,8 s, transición lateral de pasos, whileTap, reduced-motion global.
12. [Encaje] Barra de progreso arranca en x=72 en paso 1/Armando/resultado y en x=120 en pasos 2-3 (salto visible entre capturas).
13. [Input] Placeholder "Ej.: ordenar mis finanzas" ≈3:1.
BAJAS
14. [SoloCliente] Sin skeleton antes de hidratar: pantalla en blanco en Android lento.

## Corregido desde la 1ª revisión (verificado)
Ruleta y amanecer presentes; "Continuar" nunca deshabilitado con rellenado + aviso; "Ejemplo" rotulado; pasos por tipo de tarea (finanzas verificado en capturas); dolor devuelto en el subtítulo; whileTap; hoja de salida en todas las barras; Armando con 3 estados y 3,8 s; chip seleccionado sin salto de 1 px; Enter avanza.

## NOTAS (sin restar puntos, decisiones del dueño)
- La pregunta de dolor ahora se devuelve en el resultado: justifica su fricción. Mantener.
- Cormorant única: el 16 px de detalles y rótulos en mayúsculas con tracking amplio sigue leyéndose fino; la ficha ya marca "confirmar en Sesión 5".
