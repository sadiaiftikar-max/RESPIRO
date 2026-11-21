# VEREDICTO revisor-visual — landing
Fecha: 2026-11-21 21:00
Screenshot: docs/revisiones/landing-375.png
Usabilidad: 30/40
Craft: 15/20
Copy (si vende): 17/20
Fidelidad (si hubo referencia): N-A
Veredicto: NO LISTA
Top defectos: (1) Garantia: titulo generico "Prueba gratis y garantia" (no es una garantia con nombre), 7 dias gratis + 7 dias Hotmart sin decir desde cuando cuenta, aparece 5 veces (chip hero, caja, piso con candado, nota de banda, FAQ) y queda DESPUES de los planes, no junto a sus CTAs. (2) Redundancia/longitud: "Lo que vas a conseguir" repite los 3 pasos de Solucion (mismos iconos bateria/luna) y el mismo mensaje reaparece en hero, antes/despues, frames, features x2 de los planes y FAQ; Problema+Agitacion = 8 tarjetas seguidas; pagina ~10.200px y 7 CTAs identicos. (3) Planes: las dos tarjetas repiten las mismas 4 features y 3 lineas de precio redundantes ("$39,99 /ano" + "Luego $39,99 al ano" + "Un solo pago al ano"); el anual no da equivalencia mensual neutra ($3,33/mes). (4) Encaje/identidad: PNG de telefono con halo rectangular visible (hero y carrusel), sol del cierre oscuro es un disco negro que parece eclipse, icono de candado desprendido del texto en 2 lineas en la garantia, la firma "respira" de FICHA-ARTE no existe en la landing. (5) Cabecera sin "Entrar" para quien ya tiene cuenta y CTAs que aun caen en el marcador /onboarding.

## Detalle solicitado (formato del encargo)
Veredicto: NECESITA CORRECCIÓN
Usabilidad: 30/40
Craft: 15/20
Copy: 17/20
Umbrales: usabilidad >=36 (30: falla), craft >=16 (15: falla), copy >=16 y ningun eje <=2 (17, minimo 3: pasa)

USABILIDAD 30/40: h1:3 h2:3 h3:3 h4:3 h5:3 h6:3 h7:3 h8:3 h9:3 h10:3
CRAFT 15/20: jerarquia:3 profundidad:3 identidad:3 movimiento:3 encaje:3
COPY 17/20: idea:4 especificidad:3 emocion:3 oferta:3 accion:4
Sub-checks de copy: message-match N/A (sin dato de anuncio). Garantia nombrada: FALLA (plazo si, nombre propio no, lejos de los CTAs de plan).

## Verificacion de los 10 cambios (en render + codigo)
1. Boton del cierre claro con texto oscuro y acento aclarado: CONFIRMADO (tramo 5; CtaButton invertido, acento = mezcla 45% con --bg, contraste del boton ~12:1).
2. Sin doble marco de telefono: CONFIRMADO (un solo bisel), pero el PNG trae un halo rectangular de otro tono con sombra (tramo 3, y en la tarjeta del hero).
3. Footer sin puntos huerfanos y con aire inferior: CONFIRMADO (tramo 6).
4. Respiro bajo la tarjeta del hero: CONFIRMADO (~48px).
5. "La Amnistia Diaria" en mayuscula: CONFIRMADO (chip, subtitulo, feature de planes).
6. "Luego $X" en cada plan: CONFIRMADO (pero redundante con el precio, ver correcciones).
7. Seccion "Lo que vas a conseguir": FUNCIONA como bloque escaneable (4 tarjetas, icono, titulo accionable, max 3 lineas, deseos de la ficha 1/2/3/4), pero solapa con Solucion.
8. Iconos nuevos en agitacion, pasos, FAQ y franja del hero: CONFIRMADO. Nota: en el FAQ son iconos sueltos de 20px, no chips de 44px como en el resto de la pagina.
9. CTAs repetidos tras mecanismo/resultados y tras garantia: CONFIRMADO (hero, banda 1, carrusel, mensual, anual, banda 2, cierre + barra fija = 7 + 1, mismo verbo).
10. Planes mensual primero, mismo peso, sin badge: aceptado por decision del dueno, no penalizado.

CTA heroe vivo (hero): 4/4 (contraste ~4,9:1, whileTap 0,97, nunca disabled, 52px ancho completo). CTA del cierre: 4/4 (56px, contraste alto).
Gate de carga cognitiva: 1 falla (el chip "La Amnistia Diaria" y los botones dentro de las capturas parecen interactivos y no lo son). No es sobrecarga critica.
FICHA-ARTE: paleta, Geologica + Wix Madefor y radios 16/18 coinciden. Desvio menor: acento tambien en iconos de FAQ, chips, checks y borde del PS (la excepcion solo cubre kickers, badges y ahorro). Anti-clon: no coincide con las paletas vetadas (otras fuentes), aunque papel calido + verde se acerca a "Capitulo".
Movimiento (codigo): reveal con stagger whileInView, whileTap 0,97, acordeon animado, barra fija con slide, scroll-snap, reduced-motion respetado. Faltan la firma "respira" (1->1,03->1 cada 4s), anillos que se dibujen y conteos; el hero arranca con opacity 0 hasta hidratar.
Confianza (pendientes del dueno): "Soporte por correo: muy pronto" y la garantia Hotmart sin fecha de inicio verificada restan confianza en el punto de decision; /onboarding sigue siendo marcador.

## AUDITORIA DE ESCANEABILIDAD (375px)
(a) ningun bloque de texto corrido supera 4 lineas · (b) beneficios/dolores/pasos con icono · (c) prueba "solo-titulares" · (d) respiro visual entre bloques · (e) pricing/garantia en cajas · (f) FAQ en acordeon. "—" = no aplica.

| Seccion | (a) | (b) | (c) | (d) | (e) | (f) |
|---|---|---|---|---|---|---|
| Hero | ✅ | ✅ | ✅ | ✅ | — | — |
| Problema | ✅ | ✅ | ✅ | ✅ | — | — |
| Agitacion | ✅ | ✅ | ❌ | ✅ | — | — |
| Solucion | ✅ | ✅ | ✅ | ✅ | — | — |
| Resultados | ✅ | ✅ | ✅ | ✅ | — | — |
| App por dentro | ✅ | — | ✅ | ✅ | — | — |
| Planes | ✅ | ✅ | ✅ | ✅ | ✅ | — |
| Garantia | ✅ | ✅ | ✅ | ✅ | ✅ | — |
| FAQ | ✅ | ✅ | ✅ | ✅ | — | ✅ |
| Cierre | ✅ | — | ✅ | ✅ | — | — |
| Footer | ✅ | — | — | ✅ | — | — |

Notas de la tabla: Agitacion no tiene titular propio (4 tarjetas sin encabezado, se funden con Problema en 8 tarjetas seguidas). Garantia (a) y Cierre/PS (a) estan justo en el tope de 4 lineas. Solo-titulares: la historia se sostiene leyendo solo los h2 (Tu dia en 3 tareas y cero rojo > Te suena? > Un dia que cabe en tu energia real > Esto es lo que vas a conseguir > Mira como se siente un dia sin rojo > Elige tu plan y empieza gratis > Prueba gratis y garantia > Lo que quiza te estas preguntando > Imagina cerrar el dia en paz), con "Te suena?" y "Prueba gratis y garantia" como los mas flojos.

## CORRECCIONES POR GRAVEDAD
ALTA
1. [Garantia, tramos 4-5 + hero/bandas/FAQ] Sin nombre propio, plazo ambiguo y repetida 5 veces. Fix: darle nombre ("Garantia Respiro de 7 dias" o similar), una sola linea bajo los CTAs de plan y la caja; quitar el piso con candado duplicado o fundirlo en el parrafo; aclarar desde cuando cuenta cuando Hotmart lo confirme.
2. [Problema+Agitacion+Solucion+Resultados, tramos 1-3] Mensaje repetido y pagina larga. Fix: fundir Resultados con los 3 pasos de Solucion (o quitar Antes/Despues), bajar Problema+Agitacion a 5-6 tarjetas, y quitar una de las dos bandas de CTA contiguas al carrusel.
3. [Planes, tramo 4] Tarjetas casi identicas y lineas de precio redundantes. Fix: una sola lista de features sobre las dos tarjetas, dejar "$39,99 /ano" + "Un solo pago al ano" (quitar "Luego..." duplicado) y agregar la equivalencia neutra "$3,33/mes" sin badge (respeta la decision del dueno).
MEDIA
4. [Hero y carrusel, tramos 1 y 3] Halo rectangular de las capturas. Fix: exportar los PNG con fondo transparente o igualarlo a --surface, y quitar la sombra propia.
5. [Cierre, tramo 5] El sol de la ilustracion oscura es un disco negro (parece eclipse). Fix: rellenar con el acento aclarado en los tonos "oscuro".
6. [Hero] Sin "Entrar" para quien ya tiene cuenta (loginHref no se pasa) y el hero arranca con opacity 0. Fix: pasar loginHref y animar solo transform o un fade corto con el texto ya presente.
7. [Identidad/movimiento] La firma "respira" de FICHA-ARTE no existe fuera del PNG estatico. Fix: animar la ilustracion del amanecer o un anillo con escala 1->1,03->1 cada 4s, apagado con prefers-reduced-motion.
8. [Consistencia] Alineacion mezclada (izquierda en Problema, Solucion y FAQ; centrada en Resultados, App, Planes y Garantia) e iconos sueltos en el FAQ frente a chips en el resto. Fix: unificar una alineacion de encabezados y usar IconChip tamano reducido en el FAQ.
BAJA
9. [Garantia] El candado se separa del texto cuando este ocupa 2 lineas. Fix: icono arriba centrado o texto en una sola linea.
10. [Hero/Solucion] El chip "La Amnistia Diaria" parece boton. Fix: quitar el borde degradado o convertirlo en enlace/tooltip que explique el mecanismo.
11. [Footer / confianza] "Soporte por correo: muy pronto" parece obra inconclusa; cambiar por email real o retirar la mencion hasta tenerlo (pendiente del dueno).
12. [Ficha] El acento en iconos del FAQ, chips y borde del PS excede la lista de excepciones; anadirlo a la linea EXCEPCIONES DE LA LANDING de FICHA-ARTE o reducirlo.
