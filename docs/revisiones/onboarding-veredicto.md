# VEREDICTO revisor-visual — onboarding
Fecha: 2026-11-28 00:00
Screenshot: docs/revisiones/onboarding-375.png
Usabilidad: 28/40
Craft: 14/20
Copy (si vende): 15/20
Fidelidad (si hubo referencia): N-A
Veredicto: NO LISTA
Top defectos: (1) el pie flotante corta la tarjeta "Tu día" y esconde que la energía cambió el plan, (2) los 3 pasos no dicen que se pueden tocar y la primera victoria queda sin disparar, (3) "Tu día" incluye tareas inventadas que la persona no escribió, (4) espaciado roto dentro de la tarjeta de pasos, (5) subtítulo del resultado confuso y la misma idea repetida en tres bloques.

## Detalle
USABILIDAD 28/40 (h1:3 h2:3 h3:3 h4:3 h5:3 h6:3 h7:3 h8:2 h9:3 h10:2)
CRAFT 14/20 (jerarquía:3 profundidad:3 identidad:3 movimiento:3 encaje:2)
COPY 15/20 (idea:3 especificidad:3 emoción:3 oferta:3 acción:3)

## Defectos
1. [Resultado, tercio inferior; ui.tsx 46-49, contenido.tsx 574-588] El botón y su degradado parten la tarjeta "Tu día": el título de la tarea se desvanece bajo el botón y no se ve el cupo según la energía. Fix: compactar la tarjeta de pasos para que "Tu día" asome solo con su encabezado completo, o subir un resumen de 1 línea y usar fondo sólido en el pie del paso 7.
2. [Resultado, 3 pasos; contenido.tsx 534-566] Son casillas marcables pero se ven como tarjetas numeradas; ningún texto pide tocarlas. Fix: añadir sobre la lista "Haz el paso 1 y tócalo para marcarlo" y un círculo vacío de casilla en el paso activo.
3. [Resultado, "Tu día"; contenido.tsx 49-53 y 507] Con energía media o alta se muestran "Escribir el guion del reel", "Responder a Valeria", etc., con etiqueta "Ejemplo", dentro del día de la persona y contadas en "Hoy caben 2 cosas". Fix: mostrar huecos libres ("Aquí cabe 1 cosa más") en lugar de tareas ajenas.
4. [Resultado, tarjeta de pasos; contenido.tsx 527-570] "Pasos pensados para tu tarea" queda pegado al paso 3 (sin margen) y luego hay un hueco grande hasta "Cambiar mi tarea"; el camino de piedras va centrado y apretado sobre un título alineado a la izquierda, junto a un segundo ícono decorativo. Fix: mt-2 en la nota, mt-0 en el enlace, 8 px bajo las piedras y quitar Sparkles.
5. [Resultado, subtítulo y bloques finales; líneas 514, 587, 593] "Hoy caben 2 cosas: empieza por este paso" salta de cosas a paso; "lo pendiente descansa sin culpa" se repite en la tarjeta y en el aviso final. Fix: subtítulo "Haz solo el paso 1. Con eso hoy ya avanzaste." y dejar una sola mención de la Sala de espera.

## Otras observaciones
- Paso de la tarea: la sugerencia elegida no queda marcada (sin estado seleccionado ni aria-pressed), su estilo difiere de OpcionChip y el aviso de IA tiene interlineado abierto por el enlace con py-2 (líneas 339-377).
- Léxico: "móvil" y "computador" siguen mezclados (líneas 419-420).
- "Armando": la línea pendiente al 50 % de opacidad casi no se lee; "Calibrando tu planificador" suena técnico. Ya ofrece salida a los 6 s y la tercera línea espera la respuesta.
- Control: el atrás usa el historial; al recargar la página el recorrido vuelve al paso 1 (useState(0), línea 66); el logo sale a la portada sin aviso.
- Gate de carga cognitiva: falla el largo de bloque en el espejo (según código y capturas previas del texto); bajo el umbral crítico.
- CTA héroe: cumple (56 px, ancho completo, tap 0,97, nunca deshabilitado, contraste aprox. 4,7:1).
- Movimiento: transiciones entre pasos, entrada escalonada (preguntas y resultado), progreso animado, tap, check con resorte y reduced-motion presentes. Sin conteo de número; la celebración del primer paso es solo check y texto.
- Ficha: paleta y radios coinciden con lo visible. En código, titulares en 700 (ficha: 600) y curva 0.16,1,0.3,1 (ficha: 0.22,1,0.36,1).
- Hora de la revisión no disponible (00:00 es relleno). La captura completa muestra el pie a mitad de página y recorte lateral: se tratan como artefactos de captura.
