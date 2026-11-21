# FICHA DE DIRECCIÓN DE ARTE — RESPIRO
Cerrada: 2026-11-21 · Aprobada por el usuario: SÍ (tour aprobado con "Me encanta", incluidos los dibujos)

## Referencia del usuario
- ¿Hay imagen(es) de referencia?: NO. Brief del usuario: "minimalista, bastante sencilla e intuitiva".
- Ruta de diseño (pregunta del 54): propuesta propia → fusión pedida por el usuario: estilo de E ("Noche tranquila", círculo de energía) + colores de A ("Calma de salvia"), versión CLARA.
- Extracción: N/A — sin referencia.

## Identidad derivada
- TABLA DE LÍDERES: NO se investigó visualmente a Tiimo/Structured (sin captura ni Mobbin). Pendiente de contraste en Sesión 7 (revisor). La paleta y el par tipográfico salen del kit del SO y de la elección del usuario, no de un líder extraído.
- Combinación tipográfica: Cormorant Garamond (display y body, elegida por el dueño el 2026-11-21 para toda la página) · validada contra líderes: NO. Antes: Geologica (aprobada en el tour; reemplazada por decisión del dueño).
- Arquetipo: Cuidador/Sabio sereno · Mundo del sujeto: amanecer, atardecer, brote, nube, camino de piedras (la naturaleza que "respira").
- Dispositivo ownable: (1) el círculo de energía de 3 arcos que "respira" y (2) ilustraciones de línea salvia en cada momento clave (atardecer al cerrar el día, amanecer al empezar, brote en el plan, nube en la Sala de espera, camino de piedras en el desglose). Receta propia, no del banco 54.

## Personalidad compilada
- 3 adjetivos: Sereno (dominante) · Cálido · Minimal
- Compilación (tabla del 11): spring bounce 0.05-0.10 / stiffness ~200 · duración base 340ms · exclamaciones máx 0/pantalla
  → celebración N1: check suave · N2: banner calmado / anillo que se completa · N3: atardecer ilustrado, SIN confetti
  → radio tendencial 16-20px · color emocional: bajo (neutros dominan, acento solo en el dato y la acción)
  → arquetipo de voz: mentor sereno

## Brand kit final (valores para globals.css / @theme — archivo: docs/tokens-salvia-clara.css)
- Modo: CLARO (derivado: avatar con ansiedad matinal, pide calma y pantalla "limpia"; el usuario aprobó la versión clara). Variante oscura "Salvia de noche" aprobada como secundaria futura (NO se construye en MVP).
- Fondo #EAF2EC (verde salvia muy suave; decisión del dueño 2026-11-21, antes crema #F6F3EC) · Superficie #F5FAF6 · Hundido #DDE9E0 · Texto 1º #232B27 · Texto 2º #5A645E · Línea #D3DFD6
- Acento #3F7461 (SOLO en: botón principal, círculo de energía, selección, dibujos, enlaces) · 2ª nota: ninguna
- Semánticos (SIN ROJO, regla del producto): éxito #3F7461 · aviso/error técnico #9A5B1F (ámbar tostado) · info #66706A
- Tipografía ÚNICA: Cormorant Garamond en TODO el texto (decisión del dueño 2026-11-21): títulos 500-700 y texto corrido peso 500 con font-size-adjust 0.47 (compensa su poca altura de x) · números alineados (font-feature-settings "lnum") · Escala móvil: display 26-32 / title 20-24 / body 15-17 / label 12-13 px. ⚠️ A confirmar en Sesión 5: legibilidad de etiquetas muy pequeñas dentro de la app.
- Radio: tarjetas 18px · botones 16px · chips 999px · Profundidad: borde fino translúcido + sombra tintada verde (40·60·50) en 2 capas; hairline degradada solo en la tarjeta destacada · Espaciado: escala 4·8·12·16·24·32·48·64
- EXCEPCIONES DE LA LANDING (marketing, decididas en Sesión 3): titular hasta 40px y cuerpo 15-17px (la escala de 24-30/13-14 es de la app); acento también en kickers, badges y ahorro; hairline degradada en mecanismo, plan recomendado y prueba (55); ilustraciones de línea (amanecer, atardecer) en Solución y cierre. Texto secundario de tokens: #5A645E (contraste ≥4.5 sobre hundido).
- Motion signature: easing cubic-bezier(0.22,1,0.36,1) · 340ms · stagger 60ms · firma: el círculo de energía "respira" (escala 1→1.03→1 cada 4s; se apaga con prefers-reduced-motion)

## Trazabilidad y vetos
- Protocolo A/B/C: ronda 1 = A Calma de salvia, B Hoja en limpio, C Un paso a la vez · ronda 2 = D Tinta y papel, E Noche tranquila, F Cielo despejado · elegida: combinación E (estructura) + A (paleta), versión clara · descartadas: B, C, D, F, A pura y E pura · comparativas: docs/revisiones/direcciones-abc.html, direcciones-abc-2.html, direcciones-fusion.html · screenshots: docs/revisiones/estilos-ABC.png, estilos-DEF.png, estilo-fusion-E-A.png
- Tour de la app: docs/revisiones/vista-previa-app.html + tour-app.png · vistas: onboarding, principal (Hoy), desglose IA, Sala de espera, cierre del día, paywall · aprobado por el usuario: SÍ 2026-11-21 (ajustes previos: importe anual claro, "$" en lugar de "US$", dibujos añadidos)
- Paleta derivada de: kit del SO (direcciones-abc) + elección del usuario. No tomada de un líder.
- Registro anti-repetición: paleta verde suave #EAF2EC + salvia #3F7461 y par Cormorant Garamond vetados para el próximo proyecto del SO.
- Modo claro derivado por: avatar (ansiedad al abrir la lista) + elección explícita del usuario.

## Idioma UI: español neutro con tuteo · Precios en la UI: solo "$" · Fecha de cierre: 2026-11-21 · Aprobada por el usuario: SÍ
