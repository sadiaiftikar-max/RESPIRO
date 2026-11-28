# VEREDICTO revisor-visual — landing
Fecha: 2026-11-28 20:30
Screenshot: docs/revisiones/landing-375.png
Usabilidad: 29/40
Craft: 12/20
Copy (si vende): 13/20
Fidelidad (si hubo referencia): N-A
Veredicto: NO LISTA
Top defectos:
1. [La app por dentro, capturas] desglose.png y sala-de-espera.png traen la barra de desplazamiento gris del navegador dentro del teléfono; en Sala de espera el botón tapa una tarjeta; cierre.png vende "0 de 2 hechas hoy" y onboarding.png sale con el medidor vacío -> recapturar sin barra, sin contenido tapado, con un día logrado (ej. "2 de 2") y una energía elegida.
2. [Planes y Garantía] no se dice cuándo se cobra ni qué da la garantía ("tu compra queda respaldada", sin "devolución" ni fecha de inicio) y hay dos plazos de 7 días que se confunden -> bajo cada precio "7 días gratis, después se cobra; si cancelas antes, no pagas" y en la garantía decir qué se devuelve y desde cuándo (verificado en Hotmart).
3. [FAQ, "sistema nuevo" y "texto genérico"] "Son 3 toques para empezar" no es cierto (app/onboarding/contenido.tsx: dolor, sentimiento, pantalla espejo, energía, escribir una tarea, resultado y aviso) y el ejemplo de pasos de la IA no coincide con el de la captura -> "Empiezas respondiendo unas preguntas cortas" (con duración medida) y usar los mismos 3 pasos en FAQ y captura.
4. [CTA final, bloque oscuro] CtaFinal.tsx:55 define --accent en función de sí mismo (ciclo CSS, queda inválido): "en paz" sale sin resaltado y se pierden el brillo de fondo y el color del borde del PS -> crear en tokens.css --accent-claro: color-mix(in oklab, var(--accent) 45%, var(--bg)) y asignar '--accent': 'var(--accent-claro)'.
5. [Hero, titular] "Tu día en hasta 3 tareas" se lee forzado, el acento cae en "hasta" partido en dos líneas y la lista de tareas que prueba la promesa queda bajo el pliegue -> "Tu día en [acento]1 a 3 tareas[/acento] y cero rojo" y reducir el medidor a unos 220px.

## Detalle
Usabilidad: h1:3 h2:3 h3:3 h4:3 h5:3 h6:3 h7:3 h8:2 h9:3 h10:3
Craft: jerarquía:3 profundidad:2 identidad:3 movimiento:2 encaje:2
Copy: idea:3 especificidad:2 emoción:3 oferta:2 acción:3
Gate doble y copy: usabilidad <36, craft <16, copy <16, con especificidad y oferta en 2.
Sub-checks de copy: message-match N/A (sin anuncio de origen). Garantía nombrada: pasa (nombre y plazo); claridad pendiente (defecto 2). El mecanismo "La Amnistía Diaria" no aparece en el hero.
CTA héroe vivo: 4/4 (contraste por tokens >=3:1, whileTap 0.97 y hover, nunca disabled, 52px a ancho completo).
Gate de carga cognitiva: 2 fallas (FAQ de 6 ítems; chip del mecanismo y frases en acento de Agitación parecen tocables). No es sobrecarga crítica.
Movimiento (código): presentes reveal con stagger al hacer scroll, tap en CTA, transiciones del medidor, acordeón, barra fija y reduced-motion. Faltan entrada escalonada en la primera vista (Hero initial={false}), dibujado del arco al cargar y conteo; la "respiración" (escala 1.03 sobre un círculo pequeño) apenas se percibe. Celebración en hitos: no aplica.
Menores fuera del top: "Lo que vas a conseguir" y "La app por dentro" usan el mismo fondo elevado y se funden; texto de lectura a 13px (pasos, resultados, planes, garantía, FAQ, PS); la barra fija ("Ver plan y precios" / botón principal) puede coincidir con los botones de sección porque solo se oculta ante hero, planes y cierre; botones de plan "Empezar mensual/anual" cambian el verbo del botón principal.
Pendiente conocido, no puntuado como defecto: cobro sin conectar (las frases sobre Hotmart, cancelación y garantía deben verificarse antes de vender).
