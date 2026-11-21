# VEREDICTO revisor-visual — paywall (2ª revisión)
Fecha: 2026-11-21 15:00
Screenshot: docs/revisiones/paywall-375.png
Usabilidad: 31/40
Craft: 12/20
Copy (si vende): 14/20
Fidelidad (si hubo referencia): N-A
Veredicto: NO LISTA
Top defectos: (1) al elegir ANUAL la tarjeta MENSUAL salta a 2 líneas ("Se cobra cada / mes", 160 a 200 px) y el timeline baja ~48 px: planes otra vez de altura desigual y layout que se mueve al tocar (paywall-anual.png); (2) copy: mecanismo (energía) no nombrado, nodo 1 con jerga "IA" y "Sala de espera" sin explicar y sin escena de dolor (ejes idea y emoción <=2); (3) identidad 2: solo hairline degradé; sin dibujo de línea ni lista de beneficios con chips SVG; (4) nodo "Día 7" sigue tapado por el pie en todas las capturas y "Día 5 (...): te / avisamos" parte con huérfana; (5) garantía "7 días de Hotmart" sin decir qué cubre y en tensión con "Hoy no pagas nada".

## Equivalencia para el gate del proyecto (mismas cifras, nomenclatura pedida por el dueño)
Veredicto: NECESITA CORRECCIÓN
Usabilidad: 31/40
Craft: 12/20
Copy: 14/20

## Detalle
USABILIDAD 31/40 (h1:3 h2:3 h3:3 h4:3 h5:4 h6:3 h7:3 h8:3 h9:3 h10:3)
CRAFT 12/20 (jerarquía:3 profundidad:3 identidad:2 movimiento:2 encaje:2)
COPY 14/20 (idea:2 especificidad:3 emoción:2 oferta:3 acción:4). Ejes idea y emoción <=2 -> se corrige aunque el total pasara; total <16.
Sub-checks: garantía nombrada con plazo cerca del CTA = SÍ (genérica); message-match = N/A (sin dato de anuncio).
CTA héroe vivo: contraste ~4,9:1 OK; whileTap scale .97 definido (MotionLink, código) OK; nunca deshabilitado OK; 56 px y ancho completo OK. Cumple los 4.
Conversión: titular bold + "sin culpa" en acento OK; hairline degradé en plan elegido + timeline (2, dentro del máximo de 3) OK; lista de beneficios con chips SVG = NO hay lista (timeline con puntos planos) -> baja identidad; secciones adyacentes: tarjetas #F5FAF6 sobre #EAF2EC, separadas solo por borde fino.
FICHA-ARTE: paleta, Cormorant única y radios coinciden. Sin dibujo de línea (ficha prevé camino de piedras en el desglose y brote en el plan).
Verificaciones en código (paywall/contenido.tsx, ui.tsx): reduced-motion global OK; línea del timeline se dibuja (scaleY) y respeta reduced-motion; precio sin conteo; sin stagger.
Corregido y verificado: "Hoy no pagas nada. Primer cobro el 28 de noviembre: $4,99/mes" fijo bajo el CTA, cambia a $39,99/año al elegir anual (cálculo de fechas correcto: hoy 21-nov, día 5 = 26, día 7 = 28); subtítulo con la tarea; hairline; whileTap.
Límite de evidencia: paywall-completo.png tiene el pie sticky a mitad de página (artefacto) y el nodo 3 del timeline queda tapado en las 3 capturas; verificado solo en código. No hay captura del estado de error/falla de pago (pendiente Sesión 6).

## Fallas por gravedad
CRÍTICAS
1. [Tarjetas de plan, al elegir Anual] La tarjeta no seleccionada usa border-2 (4 px totales) y la seleccionada 1,5 px (BORDE_DEGRADE): 1 px menos de ancho útil en la no seleccionada hace que "Se cobra cada mes" pase a 2 líneas (mensual ≈100 px de alto extra a x2) y todo el contenido de abajo se desplaza ~48 px al tocar. La corrección "planes de igual altura" solo vale con Mensual elegido. Fix: mismo borde (1,5 px) en ambos estados con color distinto, subtítulo whitespace-nowrap o más corto ("Cada mes"), min-h fijo.
2. [Titular + nodo 1] Mecanismo no nombrado y sin escena: el usuario vio "energía" 4 pantallas y aquí no aparece; el nodo 1 sigue idéntico a la 1ª revisión: "3 tareas al día, IA que parte lo difícil y Sala de espera" (jerga de marca sin definir). Fix: "Tu día según tu energía · Tareas grandes en pasos de 2 minutos · Lo pendiente descansa sin rojo" y una línea de dolor ("Sin los 35 pendientes en rojo de las 8:30").
ALTAS
3. [Timeline] El nodo 3 "Día 7: primer cobro" sigue sin verse en ninguna captura (pie sticky); el título del nodo 2 parte con huérfana ("te / avisamos"). Fix: titulares cortos de 1 línea ("Día 5 · 26 de noviembre") con el detalle debajo; capturar con scroll al final.
4. [Identidad] Sin ilustración de línea ni chips SVG de beneficios; solo hairline. Intercambiable con cualquier paywall verde serif. Fix: camino de piedras/brote de la ficha sobre el timeline y chips de check en los 3 beneficios.
5. [Pie, garantía] "Garantía de 7 días de Hotmart" no dice qué se garantiza y convive con "Hoy no pagas nada": ¿qué garantiza un reembolso de un cobro que aún no ocurrió? Va en 16 px secundario. Fix: "Si no te sirve, pides reembolso en 7 días desde el primer cobro" (confirmar con Hotmart) y subir su peso.
MEDIAS
6. [Movimiento] Sin entrada escalonada (titular, planes, timeline), sin conteo del precio, el borde no se desliza entre planes. Solo línea del timeline y whileTap.
7. [Profundidad] Tarjetas #F5FAF6 sobre #EAF2EC con delta mínimo; la no seleccionada casi desaparece (borde #DDE9E0).
8. [Encaje] Check de 24 px reservado e invisible en la no seleccionada estrecha la columna izquierda.
9. [Salida] "Ahora no" queda bajo el pliegue y lleva a "/" sin avisar; sin "Ya tengo cuenta" para compradores de Hotmart.
10. [Carga] SoloCliente: pantalla en blanco hasta hidratar.

## NOTAS (decisiones del dueño, NO penalizadas; solo riesgo de conversión)
- Mensual primero, mismo peso, sin ahorro ni badge: el anual ahorra $19,89 (33%) y no se comunica ni hay equivalente mensual ($3,33); tiende a bajar ARPU y conversión a anual (50 C2-4 mide +20% cuando el ahorro se hace evidente). Además la preselección es el plan más barato. Testear con tráfico.
- Garantía 7 días = prueba 7 días: según 52 la garantía debe cubrir más que la prueba; confirmar desde qué día cuenta en Hotmart.
- La IA y el cobro reales son Sesión 6; el CTA lleva a /entrar (honesto con "Modo demostración" allí).
