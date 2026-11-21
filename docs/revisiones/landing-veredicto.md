# VEREDICTO revisor-visual — landing
Fecha: 2026-11-21 23:00
Screenshot: docs/revisiones/landing-375-1.png (tramos 1 a 5: landing-375-1.png ... landing-375-5.png)
Usabilidad: 32/40
Craft: 15/20
Copy (si vende): 17/20
Fidelidad (si hubo referencia): N-A
Veredicto: NO LISTA
Top defectos: (1) Planes: las dos tarjetas repiten las mismas 4 features (8 líneas duplicadas) — pendiente de la 3ª revisión no resuelto. (2) Garantía Respiro: "7 días gratis" + "7 días de garantía de Hotmart" no dice qué recibes (reembolso) ni desde cuándo cuenta; párrafo de 4 líneas con "cobro." huérfano. (3) Hero: captura descentrada ~7px a la izquierda, márgenes desiguales dentro de la tarjeta (27 vs 43 px de render) y rectángulo interior tenue; doble marco tarjeta + bisel. (4) Firma "respira" técnicamente presente pero imperceptible (escala 1,03 sobre discos de 34-54px = 0,5-0,8px). (5) Alineación mezclada (izquierda: Problema/Agitación/Solución/FAQ; centrada: Resultados/App/Planes/Garantía) e íconos sueltos en el FAQ; suelo de las ilustraciones corta en rectángulo duro.

## Detalle solicitado (formato del encargo)
Veredicto: NECESITA CORRECCIÓN
Usabilidad: 32/40
Craft: 15/20
Copy: 17/20
Umbrales: usabilidad >=36 (32: falla), craft >=16 (15: falla), copy >=16 y ningún eje <=2 (17, mínimo 3: pasa)

USABILIDAD 32/40: h1:3 h2:4 h3:3 h4:3 h5:3 h6:4 h7:3 h8:3 h9:3 h10:3
CRAFT 15/20: jerarquía:3 profundidad:3 identidad:3 movimiento:3 encaje:3
COPY 17/20: idea:4 especificidad:3 emoción:3 oferta:3 acción:4
Sub-checks de copy: message-match N/A (sin dato de anuncio). Garantía nombrada: PASA (nombre propio + plazo, pegada a la banda de CTA que le sigue); pendiente de claridad (ver corrección 2).

## Verificación de los cambios declarados (render + código)
1. Garantía con nombre y UNA mención: CONFIRMADO ("Garantía Respiro" solo en la caja; ya no está en hero, candado ni nota). Queda redactada de forma ambigua.
2. Agitación con titular propio y 3 frases: CONFIRMADO ("El peso de seguir igual", 3 tarjetas).
3. Resultados con íconos distintos a Solución: CONFIRMADO (Eraser, Compass, Footprints, Sunset vs BatteryMedium, ListChecks, Moon).
4. Una sola banda de CTA repetida: CONFIRMADO (hero, carrusel, mensual, anual, banda tras garantía, cierre = 6 + barra fija; mismo verbo).
5. "Luego $X" eliminado: CONFIRMADO ("$39,99 /año" + "Un solo pago al año").
6. Capturas sin halo: PARCIAL. El carrusel se ve limpio; en el hero la imagen (max-w-xs = 320px en un contenedor de ~333px, sin mx-auto ni block) queda pegada a la izquierda: teléfono centrado ~7px a la izquierda y aire inferior (45) mayor que el superior (25) en la tarjeta; se intuye un rectángulo interior tenue en el borde derecho.
7. Sol del cierre claro: CONFIRMADO (disco claro con halo, ya no eclipse).
8. "Respira": CÓDIGO CONFIRMADO (.energia-dial en globals.css, 4s, reduced-motion apaga), pero la amplitud real es 0,5-0,8px: no se percibe como firma.
9. Hero sin opacity 0: CONFIRMADO (initial={false}).

CTA héroe vivo: hero 4/4 (contraste acento #3F7461 sobre #F6F3EC ~4,9:1 calculado, whileTap 0,97, nunca disabled, 52px ancho completo). Planes 52px; cierre 56px invertido; barra fija 48px (no visible en captura de página completa; verificado solo en código).
Gate de carga cognitiva: 1 falla (chip "La Amnistía Diaria" con borde degradado y botones/tabs dentro de las capturas parecen interactivos). No es sobrecarga crítica.
FICHA-ARTE: paleta, Geologica + Wix Madefor y radios 16/18 coinciden. Anti-clon: no coincide con "Capítulo" ni "Umbral" (fuentes y verde distintos), aunque papel cálido + verde es familia cercana. Dispositivo ownable limitado a 2 ilustraciones de línea (amanecer, atardecer) y las capturas.
Movimiento (código): stagger whileInView, whileTap 0,97, acordeón por altura, barra fija con slide, scroll-snap, reduced-motion respetado en reveal, acordeón y scroll. Faltan conteos/anillos que se dibujen (no aplican mucho a landing) y la firma es imperceptible.

## AUDITORÍA DE ESCANEABILIDAD (375px)
(a) ningún bloque >4 líneas · (b) íconos en beneficios/dolores/pasos · (c) solo-titulares · (d) respiro · (e) pricing/garantía en cajas · (f) FAQ en acordeón. "—" = no aplica.

| Sección | (a) | (b) | (c) | (d) | (e) | (f) |
|---|---|---|---|---|---|---|
| Hero | ✅ | ✅ | ✅ | ✅ | — | — |
| Problema | ✅ | ✅ | ✅ | ✅ | — | — |
| Agitación | ✅ | ✅ | ✅ | ✅ | — | — |
| Solución | ✅ | ✅ | ✅ | ✅ | — | — |
| Resultados | ✅ | ✅ | ✅ | ✅ | — | — |
| App por dentro | ✅ | — | ✅ | ✅ | — | — |
| Planes | ✅ | ✅ | ✅ | ✅ | ✅ | — |
| Garantía | ✅ (4 líneas, tope) | ✅ | ✅ | ✅ | ✅ | — |
| FAQ | ✅ | ✅ | ✅ | ✅ | — | ✅ |
| Cierre | ✅ (PS 4 líneas, tope) | — | ✅ | ✅ | — | — |
| Footer | ✅ | — | — | ✅ | — | — |

Solo-titulares: Tu día en 3 tareas y cero rojo > ¿Te suena? > El peso de seguir igual > Un día que cabe en tu energía real > Esto es lo que vas a conseguir > Mira cómo se siente un día sin rojo > Elige tu plan y empieza gratis > Garantía Respiro > Lo que quizá te estás preguntando > Imagina cerrar el día en paz. La historia se sostiene; "¿Te suena?" y "Garantía Respiro" (no dice la promesa) son los más flojos. Largo total ~8.500px (antes ~10.200).

## NOTAS (no restan puntos; decisiones del dueño)
1. Planes mensual primero, sin ahorro ni anclaje: es probable que empuje al mensual y reduzca el anual; sin comparación el usuario no tiene motivo para el pago único. Si más adelante quiere medir, un A/B es la vía.
2. "Lo que vas a conseguir": sigue solapando con Solución (pasos) y con Antes/Después; cuesta ~700px de scroll. Si la conversión del tramo medio cae, es el primer candidato a fundirse.
3. Garantía Hotmart de 7 días: "7 días gratis + 7 días de garantía" puede leerse como 7 o 14 días y no usa la palabra "reembolso"; para quien paga desde LATAM la incertidumbre se queda en el punto de decisión. Confirmar con Hotmart desde cuándo cuenta y decirlo.

## CORRECCIONES POR GRAVEDAD
ALTA
1. [Planes, tramo 4] Las dos tarjetas repiten las mismas 4 features (8 líneas, ~330px duplicados) y los dos CTA son idénticos. Fix: una sola lista compartida debajo o encima de las tarjetas; cada tarjeta solo nombre + precio + nota + CTA.
2. [Garantía, tramo 4] Redacción ambigua: no dice qué recibes ni cuándo cuenta, y mezcla marca propia con Hotmart; párrafo de 4 líneas centradas con "cobro." huérfano. Fix: "Si en los 7 días tras tu primer cobro no te sirve, te devolvemos el dinero (vía Hotmart)" una vez confirmado el plazo; aplicar text-balance y max-w menor para 3 líneas.
MEDIA
3. [Hero, tramo 1] Captura descentrada ~7px, márgenes desiguales dentro de la tarjeta (27 vs 43 px de render; 25 vs 45 vertical) y rectángulo interior tenue; doble marco (tarjeta + bisel). Fix: className "mx-auto block", recortar el PNG simétrico al bisel, y quitar borde/sombra de la tarjeta o dejarla sin overflow hidden.
4. [Ilustraciones, tramos 2 y 5] El suelo termina en bloque rectangular con bordes duros (parece sticker flotando). Fix: terminar la colina con degradé a transparente o hacerla de ancho completo (cierre oscuro) y redondear/difuminar los extremos.
5. [Identidad/movimiento] "Respira" imperceptible (0,5-0,8px). Fix: animar el halo exterior (r44) 1→1,08 con opacidad, o todo el SVG; mantener reduced-motion. Es el único dispositivo animado de la marca.
6. [Consistencia, tramos 1-5] Alineación mezclada de encabezados e íconos sueltos 20px en el FAQ frente a chips 44px. Fix: elegir una alineación para h2 de contenido (izquierda) y usar IconChip pequeño (32px) en el FAQ.
BAJA
7. [Solución, tramo 2] Chip "La Amnistía Diaria" con borde degradado parece botón. Fix: quitar borde o hacerlo tooltip/enlace a su explicación.
8. [Garantía, tramo 4] Tarjeta superficie sobre sección superficie: casi invisible. Fix: Hairline surface="bg" o shadow-2.
9. [Capturas, tramos 1 y 3] Texto interno de ~8-9px ilegible a 250px de ancho. Fix: recortes ampliados o subtítulo que diga lo que se ve.
10. [Footer / confianza] "Soporte por correo: muy pronto" y "Hotmart" sin explicar en primera mención; pendientes del dueño. Fix: email real y "Hotmart, nuestra plataforma de pago".
