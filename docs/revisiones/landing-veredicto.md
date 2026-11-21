# VEREDICTO revisor-visual — landing
Fecha: 2026-11-21 18:00
Screenshot: docs/revisiones/landing-375.png
Usabilidad: 30/40
Craft: 14/20
Copy (si vende): 17/20
Fidelidad (si hubo referencia): N-A
Veredicto: NO LISTA
Top defectos: (1) CTA del cierre oscuro con contraste 2,7:1 (#3F7461 sobre #232B27, calculado) y "en paz" en acento sobre oscuro tambien ~2,7:1: el CTA "de maximo contraste" es el menos contrastado; aclarar el acento en fondo invertido. (2) Carrusel "VISTA PREVIA": doble marco de telefono (borde CSS de 5px + bisel negro ya incluido en el PNG) en las 4 capturas; quitar el borde CSS o usar PNG sin bisel. (3) Footer: segunda fila de enlaces empieza con un "·" huerfano y los enlaces quedan sangrados respecto al logo; ademas la barra sticky puede tapar el footer (no se observa el footer). (4) Todos los CTAs aterrizan en /onboarding, que es un stub "Esta parte de RESPIRO aun no esta lista" con "Plan elegido: anual" en minuscula cruda; la landing promete 7 dias de prueba y el clic es un callejon sin salida: captar email/lista de espera o rotular la landing como pre-lanzamiento. (5) Encaje/identidad: tarjeta del hero pegada al borde inferior de la seccion sin padding; titulos con articulo en minuscula ("la Prueba sin Compromiso", chip "la Amnistia Diaria") parecen errata; ilustraciones de linea correctas pero genericas, el circulo de energia (firma) solo existe dentro de un PNG estatico, sin "respirar".

## Detalle solicitado (formato del encargo)
Gate solicitado: NECESITA CORRECCIÓN
Veredicto (nomenclatura del encargo): NECESITA CORRECCIÓN
Usabilidad: 30/40
Craft: 14/20
Copy: 17/20
Umbrales: usabilidad >=36 (30: falla), craft >=16 (14: falla), copy >=16 y ningun eje <=2 (17, minimo 3: pasa)

USABILIDAD 30/40: h1:3 h2:3 h3:3 h4:3 h5:3 h6:3 h7:3 h8:3 h9:3 h10:3
CRAFT 14/20: jerarquia:3 profundidad:3 identidad:3 movimiento:3 encaje:2
COPY 17/20: idea:4 especificidad:3 emocion:3 oferta:3 accion:4

Correcciones respecto a la 1a revision (verificadas en el render y el codigo): CtaFinal+PS ahora visibles; ilustraciones amanecer/atardecer presentes; rotulo "VISTA PREVIA DEL DISENO · BETA" visible; badge "MEJOR VALOR"; ?plan= enviado y leido por el onboarding (solo lo muestra como texto); mensual incluye Sala de espera; mismo verbo en los 6 CTAs; bloque duplicado quitado; FAQ con ejemplo de desglose y pregunta de seguridad del pago; logo del footer es la hoja. Los enlaces legales apuntan a paginas existentes (/privacidad, /terminos, /reembolsos, /aviso-ia).

Gate de carga cognitiva: 0-1 fallas (aprobado; el chip "la Amnistia Diaria" y los botones "Empezar/Continuar" dentro de las capturas parecen interactivos y no lo son).
CTA heroe vivo: hero 4/4 (contraste ~4,9:1, whileTap 0,97, nunca disabled, 52px). CTA del cierre oscuro: FALLA contraste (>=3:1) en la comprobacion calculada.
Movimiento (codigo): reveal con stagger whileInView (si), tap 0,97 (si), acordeon animado (si), sticky con slide (si), reduced-motion respetado en useReveal/FAQ/sticky/scroll (si); sin conteo de numeros, sin anillos que se dibujen, sin "respiracion" del circulo (la firma de FICHA-ARTE no esta en la landing). Hero con initial opacity 0 (contenido invisible hasta hidratar).
FICHA-ARTE: paleta, tipografias y radios 16/18 coinciden; los desvios de escala/acento/hairline (x3) estan cubiertos por "EXCEPCIONES DE LA LANDING". Test anti-clon: no coincide con las paletas vetadas (fuentes distintas), aunque papel calido + verde se acerca a "Capitulo".
Confianza (pendientes del dueno, no penalizados como diseno): "Soporte por correo: muy pronto" y la ausencia de reembolso/testimonios restan confianza justo en el footer; la prueba es solo una maqueta rotulada.
