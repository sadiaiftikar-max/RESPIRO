# VEREDICTO revisor-visual — login / entrada (2ª revisión)
Fecha: 2026-11-21 15:00
Screenshot: docs/revisiones/entrar-375.png
Usabilidad: 32/40
Craft: 13/20
Copy (si vende): N-A
Fidelidad (si hubo referencia): N-A
Veredicto: NO LISTA
Top defectos: (1) ritmo vertical roto: en reposo ~40 px reservados vacíos entre input y botón (el resto de huecos es de 12 px) y en error el mensaje de 2 líneas excede el min-h-8, empuja el botón ~24 px y lo deja a ~6 px del texto; (2) cabecera redundante: X + hoja de salida a la derecha + hoja y wordmark RESPIRO debajo = dos logos-hoja; (3) "enviado": correo sin énfasis, "Reenviar en 60s" sin afordancia, sin "Abrir mi correo", y el CTA principal "Entrar a la app" compite con la acción real; (4) movimiento 2: un solo fade+y12, sin stagger ni celebración al enviar; (5) chip "Plan anual · 7 días gratis" ≈4,27:1 y aviso "Modo demostración" cortado bajo el pliegue.

## Equivalencia para el gate del proyecto (mismas cifras, nomenclatura pedida por el dueño)
Veredicto: NECESITA CORRECCIÓN
Usabilidad: 32/40
Craft: 13/20
Copy: N-A (la pantalla no vende; no aplica la rúbrica de copy)

## Detalle
USABILIDAD 32/40 (h1:3 h2:4 h3:3 h4:3 h5:3 h6:3 h7:3 h8:3 h9:4 h10:3)
CRAFT 13/20 (jerarquía:3 profundidad:3 identidad:3 movimiento:2 encaje:2)
Gate de carga cognitiva: pasa (1 acción primaria, 1 campo; Google deshabilitado y rotulado "pronto", ya no parece activo).
CTA héroe vivo: contraste ~4,9:1, whileTap definido, 56 px ancho completo; solo se deshabilita durante el request ("Enviando…" con spinner) = permitido. Cumple los 4.
FICHA-ARTE: paleta, Cormorant única, radios 18/16 y hairline degradé en la tarjeta coinciden. Anti-clon: sin veto.
Verificaciones en código (entrar/contenido.tsx, ui.tsx): h1 enviando con spinner + bloqueo de doble envío + cuenta regresiva (estado "enviando" no capturado, solo código); h7 form onSubmit, autoFocus, autoComplete="email", inputMode, noValidate con regex propio; h9 error ámbar con role="alert", aria-invalid y ejemplo; h3 "Usar otro correo" y X a /paywall; reduced-motion global OK; el foco NO vuelve al input tras el error (el botón conserva el foco).
Límite de evidencia: "Modo demostración" cortado bajo el pliegue en reposo y error.

## Fallas por gravedad
ALTAS
1. [Entre input y botón / bajo el input] Reposo: el párrafo de error vacío reserva min-h-8 + mt-2 y deja ~40 px de hueco frente a 12 px entre botón y Google (visible en entrar-375.png). Error: el texto "Ese correo parece incompleto. Ejemplo: tu@correo.com" ocupa 2 líneas (~44 px), excede la reserva, empuja el botón ~24 px y queda pegado a él (entrar-error.png). Fix: mensaje a 1 línea ("Falta algo: prueba con tu@correo.com") o reserva de 2 líneas con margen superior del botón de 12 px uniforme.
2. [Cabecera] X a la izquierda, hoja a la derecha, y debajo otra hoja + "RESPIRO": el logo aparece dos veces y la pantalla abre con 3 elementos de marca/salida antes del titular. Fix: quitar el wordmark propio (la barra ya lleva el logo) o la hoja de la barra.
3. [Pantalla "enviado"] El correo del usuario va en el mismo peso del texto; "Reenviar en 60s" es texto plano sin forma de botón; falta "Abrir mi correo"; y el CTA primario "Entrar a la app (demostración)" compite con lo que debe hacer ahora (revisar el correo), con un vacío de ~280 px entre aviso y CTA. Fix: correo en semibold, "Abrir mi correo" como acción principal en producción, CTA demo como secundario.
MEDIAS
4. [Movimiento] Un único fade+y12 de todo el bloque (sin stagger logo, titular, campo, botones); sin celebración al enviar (el sobre no se dibuja). Reduced-motion sí respetado.
5. [Chip del plan] "Plan anual · 7 días gratis" acento sobre tinte ≈4,27:1 (<4,5, defecto de la 1ª revisión sin corregir) y no muestra el precio: no confirma cuánto se cobrará.
6. [Aviso "Modo demostración"] Cortado bajo el pliegue y casi tan pesado como el formulario (borde discontinuo, 3 líneas); pendiente honesto, solo ajustar peso.
7. [Foco] Tras un error el foco queda en el botón, no en el campo (hay que volver a tocar el input).
8. [Placeholder] "tu@correo.com" ≈3:1; legal en 14 px y color terciario fino sobre superficie.
9. [Compradores Hotmart] Sin pista "Usa el correo de tu compra" (spec 50 E).
BAJAS
10. [Google] El borde discontinuo y "pronto" funcionan, pero ocupa 56 px de alto igual que el primario: baja a 44 px o solo texto.

## Corregido desde la 1ª revisión (verificado)
Error específico de formato con ejemplo (ya no culpa al servidor), "Usar otro correo" en enviado, Google deshabilitado y rotulado, tarjeta con hairline degradé, amanecer ilustrado, logo y salida presentes, whileTap, reduced-motion.

## NOTAS (sin restar puntos)
- La pantalla no vende: copy no aplica. Tono y etiquetas coherentes con la ficha (tuteo, sin rojo, ámbar para el error).
- "Entrar a la app (demostración)" es un puente correcto hasta la Sesión 6; retirarlo con el aviso.
