# VEREDICTO revisor-visual — onboarding (v3, 5ª ronda)
Fecha: 2026-11-21 18:00
Screenshot: docs/revisiones/onboarding-375.png
Usabilidad: 31/40
Craft: 15/20
Copy (si vende): 15/20
Fidelidad (si hubo referencia): N-A
Veredicto: NO LISTA
Top defectos: (1) pantalla de resultado: el pago de la energía ("Tu día": 1/2/3 tareas) queda bajo el pliegue, tapado por el pie sticky y sin pista de scroll; ninguna captura entregada lo muestra (qa-onb-baja-tesis y qa-onb-alta son solo viewport; onb-8-resultado-completo.png tiene el pie sticky a mitad de página, artefacto), (2) pasos de ejemplo: orden de reglas hace que "Enviar la factura al cliente" salga con pasos de banco, el paso 3 genérico "Anota cuál es el siguiente paso, y para" parece errata y "Pensado para «…»" encabeza pasos genéricos (justo la objeción 3 de la ficha), (3) botón atrás: la historia del navegador y el botón de la UI se desincronizan (desde el resultado, atrás x2 cae en el aviso; el atrás de la UI no consume historia), (4) "Otra cosa" abre el campo debajo de 5 opciones: por cálculo queda detrás del pie sticky "Continuar" a 375x812 y sin captura que lo pruebe, (5) pantalla de resultado: 6 tamaños de texto, la tarea aparece dos veces, 2 de 3 tareas de "Tu día" son inventadas, y "Guardar mi primer día" aterriza en planes.

## Detalle
USABILIDAD 31/40 (h1:3 h2:3 h3:3 h4:3 h5:4 h6:3 h7:3 h8:3 h9:3 h10:3)
CRAFT 15/20 (jerarquía:3 profundidad:3 identidad:3 movimiento:3 encaje:3)
COPY 15/20 (idea:3 especificidad:3 emoción:3 oferta:3 acción:3). Ningún eje <=2, pero total <16.
Gate doble: usabilidad 31 (<36) y craft 15 (<16) y copy 15 (<16) -> NO LISTA.
Gate de carga cognitiva: fallos = (a) texto por bloque: el espejo tiene un bloque centrado de 6 líneas y un párrafo de 4; (b) la pantalla de resultado reúne 3 tarjetas, 3 pasos tocables, enlace "Cambiar mi tarea" y CTA. 2 fallos, bajo el umbral crítico (4).
FICHA-ARTE: salvia #EAF2EC, acento #3F7461, Cormorant única, radios 16-18 coinciden con lo visible. Test anti-clon: fondo menta fría y Cormorant, no es "Capítulo" (papel cálido + Petrona/Karla) ni "Umbral"; cercano en familia (claro + verde profundo + serif), sin llegar a clon.
CTA héroe vivo: cumple los 4 en código y captura (h-14 = 56 px, ancho completo, whileTap .97, nunca deshabilitado; en tarea vacía valida al toque con sugerencia). Contraste #3F7461 vs texto claro ~4,9:1.
Verificado en código: reduced-motion global (MotionConfig reducedMotion="user" en SoloCliente + useReducedMotion + animate-pulse condicionado + .energia-dial apagado); stagger 60 ms (Cascada/Aparece); check con spring; barra de progreso animada; Dial se dibuja con rAF; transición de paso con AnimatePresence. Faltan de las 7 baseline: conteo de número héroe (no hay número héroe), modales (no aplica); celebración solo calmada (N1/N2), coherente con la ficha.

## Lo que mejoró (verificado)
- Aviso honesto ("Elige cuándo y lo dejo guardado"), sin "¡Listo!", sin autoFocus, placeholder legible.
- OpcionChip: el check sustituye al ícono; el texto ya no se estrecha.
- Tarea genérica rotulada ("Así se empieza cualquier tarea"), regex con \b y sin tildes; tarea vacía no deja botón muerto.
- Energía cambia el plan en código (CUPO baja 1, media 2, alta 3 + frase).
- Atrás del navegador vuelve un paso (en el caso simple).

## Fallas por gravedad
CRÍTICAS
(ninguna que rompa el flujo)

ALTAS
1. [Resultado, bajo el pliegue] La promesa del paso 4 ("decido cuántas cosas caben en tu día") se cumple en la tarjeta "Tu día", que a 375x812 queda tapada por el pie sticky; la zona visible solo muestra la tarjeta de pasos. El usuario no ve que su energía cambió nada salvo que haga scroll sin pista. Evidencia insuficiente: ninguna captura entregada demuestra 1 tarea (baja) vs 3 (alta); solo el código. Fix: subir una línea resumen sobre la tarjeta de pasos ("Hoy cabe 1 cosa: tu tarea. Lo demás espera sin culpa") o mover "Tu día" antes de los pasos; recapturar baja/alta con scroll al final (sin artefacto de pie sticky).
2. [Pasos de ejemplo, código] Las reglas se evalúan en orden fijo y las financieras (factura, banco, pagar) van antes de las de enviar/responder: "Enviar la factura al cliente" (el caso típico del avatar freelance) o "Contestar el correo del banco" recibe "Abre tu app del banco...". Fix: ordenar por verbo de acción (enviar/responder/llamar) antes que por sustantivo, o puntuar coincidencias y elegir la mayor.
3. [Pasos genéricos] Paso 3 "Anota cuál es el siguiente paso, y para" se lee como errata (captura qa-onb-media-generica). Además el subtítulo "Pensado para «no saber por dónde empezar»" encabeza pasos que no son para esa tarea: es la objeción 3 de FICHA-AVATAR ("¿texto genérico?") hecha visible en el momento de mayor atención. Fix: "…y detente ahí"; si generico, no mostrar "Pensado para" y rotular el bloque en el encabezado, no en el pie pequeño.
4. [Botón atrás, código] ir() hace pushState al avanzar, pero el atrás de la UI llama ir(...,-1) sin consumir historia, y popstate mapea 6->4. Resultado: tras atrás de UI, el del navegador "no hace nada" una vez; desde el resultado el navegador vuelve a la tarea y una segunda pulsación cae en el aviso (paso 5, posterior), no en energía. Fix: el atrás de la UI debe llamar history.back(), y popstate debe saltar el estado 6 (y 7) hacia el 4 sin dejar el 5 en el camino.
5. [Paso 1, "Otra cosa"] El campo aparece debajo de 5 opciones (~y 732-788 px) y el pie sticky "Continuar" (~92 px) ocupa desde ~y 720: el campo nace tapado y, al quitar autoFocus, nadie lo trae a la vista; el usuario toca Continuar y recién entonces recibe el aviso y el foco. No hay captura del estado. Fix: scrollIntoView del campo al elegir "Otra cosa" (sin abrir teclado) o mostrar el campo dentro de la propia opción; añadir captura.

MEDIAS
6. [Resultado] Seis tamaños de texto (3xl, xl, lg, base, sm, etiqueta con uppercase), la tarea repetida (título de tarjeta y primera fila de "Tu día"), y 2 de 3 tareas de "Tu día" en alta son inventadas ("Responder a Valeria"), etiquetadas "Ejemplo": relleno que enseña a ignorar. Hueco de ~28 px entre el último paso y el aviso por min-h-7 reservado. Fix: reducir a 4 tamaños; en baja, ocultar "Tu día" o mostrarlo como una línea.
7. [CTA final] "Guardar mi primer día" lleva a la pantalla de planes (paywall), donde se cobra/elige plan; el microcopy "7 días gratis · hoy no pagas nada" está en 16 px secundario. "Guardar" promete algo que no ocurre aún. Fix: "Seguir y guardar mi primer día" o "Guardar mi primer día · 7 días gratis", y verbo consistente con el resto (Seguir / Continuar / Partir).
8. [Paso 4] Ruleta + 3 opciones duplican la misma decisión (h8); la ruleta es role="img" con onClick, sin foco por teclado; el toque cuenta cualquier punto del recuadro, incluido el hueco central. Además "ruleta" (de casino) no nombra un medidor y el titular habla de "batería": tres metáforas. Fix: llamarla "el círculo" o quitar la instrucción "Toca la ruleta o elige abajo".
9. [Léxico, ficha] Mezcla "móvil" (España) con "computador" (Chile/Colombia); la ficha exige decidir ordenador/computadora por país (52) y el aviso usa uno fuera de esa lista. "Planificador" en Armando y "IA" en el pie del resultado son jerga sin traducir; "Media" capitalizada suelta ("energía: Media"). Fix: "computadora" y "celular"/"móvil" (uno de cada par decidido), "tu plan del día", "inteligencia artificial" solo si se explica.
10. [Espejo] Bloque final centrado de 6 líneas + párrafo de 4: excede 3-4 líneas por bloque; para "otra cosa" el eco literal queda torpe ("«me da pereza» pesa") y "mucha gente lo siente igual" no tiene fuente. Fix: partir el bloque, alinear a la izquierda, quitar la frase sin respaldo.
11. [Armando] 4,3 s sin salida ni atrás; la línea 3 baja a opacity-50 y su contraste cae ~2:1 mientras no se activa. Fix: permitir tocar para saltar tras 2 s, o dejar la 3ª línea a opacity-70.

BAJAS
12. [Pasos 2 y 6] 190-260 px vacíos al pie con solo 3 opciones: se perciben como aire muerto frente al pie fijo que sí tienen los demás.
13. [Paso 5] Las 3 sugerencias no marcan estado seleccionada tras tocarlas; el input trunca en 80 caracteres sin contador.
14. [Identidad] Los dibujos de línea de la ficha solo aparecen en 2 de 8 pasos (espejo y aviso); los pasos 1, 2, 4 y 5 usan tarjetas estándar con chip de ícono: el dispositivo ownable se reparte poco.
15. [Cormorant] Etiquetas pequeñas (Ejemplo, uppercase del encabezado de "Tu día") siguen siendo el punto flaco que la ficha pide confirmar en legibilidad.

## Pendientes
- Recapturar resultado (media/baja/alta) con scroll al final sin artefacto de pie sticky; capturar el estado "Otra cosa" y el error "Cuéntame con tus palabras".
- Probar el historial del navegador en la secuencia completa 1-7 (incluido atrás de UI + atrás del navegador).
- Subir copy a >=16 (especificidad: escena concreta del avatar, 8:30 a.m. y "35 pendientes", en vez de "decenas"; resolver 2 y 3) y usabilidad a >=36 (hallazgos 1, 4, 5, 6, 8).
- La IA real de los pasos (Sesión 6) sustituirá las plantillas: mientras tanto el rótulo "ejemplo" debe seguir visible.
- Hallazgos del paywall (31/40, 12/20, 14/20) siguen vigentes como destino del flujo.

## Límite de evidencia
Las capturas son viewport 375x812 @2x; el comportamiento de historial, foco del campo "Otra cosa" y animaciones se evalúa por lectura de código, no por captura. El screenshot onb-8-resultado-completo.png contiene el pie sticky a mitad de página (artefacto de captura completa) y no sirve como evidencia de la tarjeta "Tu día".
