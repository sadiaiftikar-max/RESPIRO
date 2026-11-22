# VEREDICTO revisor-visual — Hoy (pantalla principal de la app interna) — 2ª revisión
Fecha: 2026-11-21 12:00
Screenshot: docs/revisiones/hoy-375.png
Usabilidad: 29/40
Craft: 14/20
Copy (si vende): N-A
Fidelidad (si hubo referencia): N-A
Veredicto: NO LISTA
Top defectos: (1) El toque del dial sigue sin limitarse (cambio 3 no está en el código): un toque en el centro (donde dice "Media") elige una energía al azar y re-planea el día. (2) El pie fijo (CTA + nav, ~145px; con aviso ~245px) sigue tapando contenido: el insight M0 y el enlace a la Sala de espera quedan fuera de la primera vista, y con el aviso el "Cancelar" de añadir queda oculto. (3) El aviso con Deshacer no se gestiona bien: temporizadores sin cancelar (un aviso viejo sigue visible tras otro cambio, como en app-hoy-media-hecha.png, donde "Pasé 1 tarea…" contradice el estado "Media"), y 5 s es poco para 3 líneas. (4) La promesa "4 tamaños de texto" es falsa: hay 6 (30/24/20/18/16/14) y el título pesa igual que la palabra del dial. (5) Movimiento 2/5: sin conteo, sin transición de pestañas, sin entrada del aviso, sin celebración al completar el cupo.

## Verificación contra FICHA-ARTE.md
- Paleta (#EAF2EC / #F5FAF6 / acento #3F7461), Cormorant Garamond y radios 18/16/999 coinciden. Sin desvío evidente.
- Deriva documental (no visual): --accent-strong #2F5E4E (ficha dice "2ª nota: ninguna"), --aviso #8A4F17 (ficha #9A5B1F) y --text-secondary #4F5A54 (ficha #5A645E) cambiaron sin actualizar la ficha. Tamaños de la app (30/20/16/14) por encima de la escala de la ficha (cuerpo 15-17, label 12-13): defendible por legibilidad de Cormorant, pero hay que anotarlo en la ficha.
- Test anti-clon: no coincide con "Capítulo" (papel cálido + Petrona/Karla) ni con "Umbral". Espíritu cercano (serif + verde) sin llegar al veto.
- CTA héroe vivo: contraste ~4,8:1, whileTap 0,97, nunca disabled, 56px y ancho completo. Cumple los 4.
- Dispositivo ownable: dial de 270° visible; amanecer ahora presente en la pantalla sin check-in. En el estado principal la identidad descansa solo en el dial y la tipografía.

## Gate de carga cognitiva
Fallos: 0-1 (el insight y el aviso superan 3-4 líneas a 20px). Una sola acción primaria (salvo mientras "Guardar" y el CTA coexisten). No es sobrecarga.

## Verificación de los 12 cambios declarados
1. Dial 160px solo con la palabra: OK. Persiste duplicación de la energía (título + dial + chip).
2. Mover a la Sala de espera con aviso y Deshacer: OK en código y screenshot. Defectos: ver hallazgos 3 y 6.
3. Limitar el toque del dial: SÍ HACE FALTA y NO está hecho. Dial.tsx:59-66 calcula nivel por ángulo sin comprobar distancia al centro; la palabra del centro tiene pointer-events-none, así que tocarla cae en el svg y elige un nivel arbitrario según los píxeles. Fix: ignorar toques con radio < ~60% de R o > ~R+20 (solo el anillo), o quitar el toque y dejar solo los chips.
4. CTA inteligente: OK (0 hechas → "Empezar por la primera", "Cerrar el día" como enlace). Matiz: con 1 de 2 hechas el CTA pasa a "Cerrar el día" mientras la tarjeta con hairline sigue señalando "la siguiente".
5. "4 tamaños": NO se cumple. En pantalla: 3xl (título, dial), 2xl (BotonPrimario), xl (tareas, chips, insight), lg (aviso), base (meta, fecha, chip), sm (nav, RESPIRO).
6. Añadir con autoFocus, Cancelar, validación, aviso con Deshacer: OK en código. Riesgo: con teclado abierto el pie fijo (CTA + nav) ocupa ~145px del poco alto visible.
7. "Días de respiro" nunca resta: OK (cierre 25→26; reabrir no cambia).
8. Insight personal sin comparación: OK en texto; pero queda bajo el pie fijo y muestra "2,0 tareas" / "1,0 tarea".
9. Contraste con --accent-strong: OK en chip, radio seleccionado y nav. Acento puro sobre fondo base ≈4,8:1 (cumple).
10. "Partir en pasos": OK.
11. Amanecer sin check-in: OK, pero deja ~195px de vacío bajo el texto y la ilustración casi toca las marcas del dial.
12. Semilla con 3 tareas en Hoy y el resto en espera: OK (la 3ª solo aparece en Alta; ver hallazgo 7).

## Usabilidad (detalle: h1:3 h2:3 h3:3 h4:3 h5:2 h6:3 h7:3 h8:3 h9:3 h10:3)
- h1 (3): skeleton con forma, resorte en el check, aviso inmediato. Resta el aviso viejo que persiste.
- h2 (3): lenguaje propio y cálido; "Partir en pasos" corrige la jerga. "Sala de espera" se explica sola.
- h3 (3, código): Deshacer en cambio de energía y en añadir, Cancelar, desmarcar, reabrir día. Resta: 5 s fijos, sin pausa, y Deshacer de un aviso viejo restaura una foto desactualizada.
- h4 (3): radios, chips y tarjetas consistentes. "Guardar" (xl, no ancho completo) y BotonPrimario (2xl) son dos botones rellenos con tamaños distintos.
- h5 (2, código): el toque del dial sin límite de radio (cambio 3 pendiente). Un toque en el centro mueve tareas a la Sala de espera sin intención. La validación de 3 letras avisa solo al guardar (aceptable).
- h6 (3): opciones visibles; la energía se muestra 3 veces pero sin exigir memoria.
- h7 (3, código): un toque resuelve el cupo; checkbox directo en la lista; Enter guarda y autoFocus ahorra un toque. Sin atajos de teclado (irrelevante en móvil).
- h8 (3): una sola acción primaria y pantalla limpia; resta título + dial + chip diciendo lo mismo, y el pie fijo con 2-3 capas.
- h9 (3): "Escribe al menos 3 letras." dice qué hacer, en ámbar. No hay otros errores propios en esta pantalla.
- h10 (3): vacío con explicación y amanecer; lista vacía sugiere traer de la Sala de espera pero sin enlace directo en ese texto.

## Craft (detalle: jerarquía:3 profundidad:3 identidad:3 movimiento:2 encaje:3)
- Jerarquía (3): el dial es héroe y se lee 4 niveles, pero título y palabra del dial comparten 30px/700 y hay 6 tamaños, no 4.
- Profundidad (3): gradiente radial en el fondo, tarjetas con sombra tintada muy tenue (0 1px 2px .07: casi invisible, separan por color), tarjeta hecha hundida. El pie fijo es plano.
- Identidad (3): dial + Cormorant + salvia + ilustraciones de línea en estados clave (amanecer, atardecer). En el estado principal solo el dial.
- Movimiento (2, código): de las 7 baseline cumple 3: cascada (Cascada/Aparece, 60ms), dial que se dibuja con resorte, whileTap en chips y CTA (no en el checkbox). Faltan: conteo de números, transición entre pestañas, entrada suave del aviso (render condicional sin AnimatePresence), celebración al completar el cupo (solo texto estático). Reduced-motion: OK (MotionConfig envuelve /app/page, y .energia-dial lo respeta).
- Encaje (3): radios idénticos, chips que abrazan, padding simétrico, palabra del dial centrada. Resta: aviso de 3 líneas que tapa la 2ª tarjeta, y el amanecer pegado al dial.

## Hallazgos por severidad
ALTA
1. Dial sin límite de radio (Dial.tsx:59). Fix: ignorar toques fuera del anillo (radio entre ~0,6R y ~1,2R) o quitar el toque del dial; además quitar role="img" con onClick (no es accesible por teclado; los chips ya lo cubren).
2. Pie fijo demasiado alto: el insight M0 y el enlace a la Sala de espera no se ven al abrir (hoy-375.png termina en "Añadir una tarea"). Con aviso, el pie sube a ~245px de 812 y tapa tarjetas (app-hoy-media-hecha.png) y el "Cancelar"/error de añadir (app-hoy-anadir.png). Fix: mostrar el aviso arriba o como toast flotante sin empujar el pie; ocultar el CTA mientras se añade una tarea; subir el insight sobre la lista o hacerlo una línea corta.
3. Avisos mal gestionados (hoy.tsx:45-48): cada aviso programa su setTimeout sin cancelar el anterior ni limpiar al desmontar, y un cambio nuevo no cierra el aviso viejo. Resultado visible: "Pasé 1 tarea…" con "Media" ya seleccionada y un Deshacer que restaura un estado viejo. Fix: guardar el id del timer y cancelarlo, cerrar el aviso al hacer otra acción, 8-10 s y que se pause al tocar.

MEDIA
4. "4 tamaños" es falso: 6 tamaños en pantalla. Fix: BotonPrimario a xl/2xl, aviso a base-xl, o documentar la escala real en la ficha.
5. Título "Hoy, dos cosas" y palabra del dial al mismo peso, y la energía dicha 3 veces. Fix: título en xl o quitar la palabra de la energía del título.
6. Movimiento incompleto: sin conteo, transición de pestañas, entrada del aviso ni celebración N2 al completar (la ficha promete "anillo que se completa").
7. Tarea fantasma: con Media, "Responder a Valeria" queda en estado "hoy" fuera de `elegidas`: invisible en Hoy y no contada en "12 tareas descansan en tu Sala de espera". Reaparece al subir a Alta o se mueve al cerrar el día. Fix: tratarla como Sala de espera al hacer el check-in o contarla/mostrarla.
8. CTA con 1 de 2 hechas dice "Cerrar el día" mientras la tarjeta destacada señala la siguiente. Fix: "Seguir con la siguiente" mientras queden pendientes, o quitar el hairline.
9. Pantalla sin check-in: ~195px de vacío muerto bajo el texto y amanecer pegado a las marcas del dial.

BAJA
10. Ficha desactualizada (accent-strong, aviso, text-secondary, escala de tamaños). Fix: actualizar FICHA-ARTE.md.
11. "2,0 tareas" / "1,0 tarea" suena a máquina. Fix: redondear ("unas 2 tareas").
12. Texto "puedes… traer una de tu Sala de espera" sin enlace en la lista vacía.
13. Sombras de tarjeta casi invisibles: subir un poco el 2º nivel de sombra.

## Pendientes para volver a revisar
- Limitar el toque del dial y re-capturar un caso con toque central.
- Re-capturar hoy-375.png con el insight visible (o confirmar que aparece sin scroll) y un aviso sin tapar el contenido.
- Arreglar los temporizadores de aviso y comprobar el Deshacer con dos cambios seguidos.
- Alinear tamaños de texto con lo declarado (o actualizar la declaración).
- Añadir al menos entrada animada del aviso y celebración al completar el cupo.
- Tercera revisión: objetivo ≥36/40 y ≥16/20 craft.
