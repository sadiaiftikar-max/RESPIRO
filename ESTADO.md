# ESTADO — RESPIRO
Última actualización: 2026-11-21 | Sesión actual: 4 (onboarding, paywall y entrada)

⏸️ CHECKPOINT — Última acción completada: Sesión 4 maquetada en código (rutas /onboarding, /paywall, /entrar, /app marcador) y capturada a 375px; veredicto del revisor pendiente / Siguiente acción exacta: leer veredictos, corregir y pedir OK al usuario para cerrar la Sesión 4

## Qué es esta app
Planificador diario minimalista en español: adapta tus 3 prioridades a tu energía (Baja/Media/Alta), desglosa tareas bloqueadas con IA en micro-pasos de 2 min y archiva lo no hecho en una "Sala de espera" sin rojo ni culpa. Suscripción con prueba de 7 días. Idea completa: `IDEA-VALIDADA.md`.

## Promesa central
"Ayudo a freelancers y trabajadores remotos abrumados a organizar sus prioridades según su energía real sin arrastrar la culpa paralizante del 'debería haber hecho más'."
Nombre: RESPIRO. "Cero Rojo" queda como tagline/ángulo.

## Reporte de validación
- Veredicto: idea ya validada por el usuario (no se revalida). App modelo: Tiimo (ver FICHA-MODELO.md).
- Brecha: ⚠️ Tiimo ya existe en español; la brecha real es el ÁNGULO anticulpa/cero rojo + energía, no el idioma.
- Precio de referencia: ~US$8-10/mes en la categoría (FICHA-MERCADO §1).

## Dirección de Arte — CERRADA 2026-11-21 (NO cambiar sin OK del usuario)
- FICHA-ARTE.md: SÍ, aprobada 2026-11-21 · tokens: docs/tokens-salvia-clara.css
- Referencia del usuario: NO (brief: minimalista, sencilla, intuitiva). Ruta: propuesta propia → fusión E (círculo de energía) + A (paleta), versión clara "Salvia clara".
- Resumen: fondo #EAF2EC (verde suave) · acento #3F7461 · Display Cormorant Garamond · Body Cormorant Garamond · radio 18/16px · sin rojo jamás (aviso #9A5B1F)
- Personalidad: Sereno · Cálido · Minimal (voz: mentor sereno, 0 exclamaciones, sin confetti)
- Dispositivo ownable: círculo de energía que "respira" + ilustraciones de línea salvia (atardecer, amanecer, brote, nube, camino de piedras)
- REGISTRO ANTI-REPETICIÓN: crema #F6F3EC + salvia #3F7461 y par Cormorant Garamond + Wix Madefor Text vetados para el próximo proyecto.

## Avatar y venta
- FICHA-AVATAR.md: APROBADA por el usuario 2026-11-21 (VoC a cotejar en Sesión 3).
- Avatar Lucía, 28, freelance · dolor #1: lista en rojo → ansiedad/parálisis · deseo #1: pizarra limpia · consciencia 3 · sofisticación 3-4.
- Landing: placeholders en el carrusel hasta que exista la app · páginas legales: pendientes.

## Estrategia de monetización (decidida 2026-11-21)
- Modelo: onboarding-first con preview sin cuenta → paywall con prueba → login (Modelo 2 de 02C; matriz: Productividad/Bienestar → suscripción con trial). Justificación: el valor se demuestra en 60 s (energía → 3 prioridades → desglose IA) y el hard/trial convierte más que freemium permanente (2,1%).
- Cambio vs idea del usuario: SIN plan gratis permanente. Lo "gratis" es el preview del onboarding + 7 días de prueba. ⚠️ El usuario puede pedir freemium; se revisa.
- Trial: 7 días (aha en minutos). Aviso de fecha y monto antes del cobro. Garantía: 7 días de Hotmart (dato del usuario 2026-11-21), publicada sin fecha de inicio; ver Problemas conocidos (iguala la prueba).
- Pricing: $4,99/mes · $39,99/año. En la landing y el paywall el MENSUAL va primero y el ANUAL después, con el mismo peso visual, sin badge ni "oferta"/ahorro (decisión del usuario 2026-11-21; desvía la regla "anual primero/recomendado" de 02C/55, asumido por el dueño: se mide y se revisa con datos). El plan anual se muestra SOLO como $39,99 al año (sin equivalente mensual; decisión del usuario 2026-11-21). En la UI y el copy se escribe solo "$" (decisión del usuario 2026-11-21; la moneda de cobro sigue siendo USD). Desvío -38% vs mediana, razón en FICHA-MERCADO §1.
- Puente del trial D1-D7: pendiente de diseñar en Sesión 4.

## Gate de viabilidad unitaria (ESTIMADO — verificar en Sesión 6)
- Supuestos: Hotmart+impuestos ~20% del precio (NO verificado), costo IA por desglose ~US$0,002 con modelo pequeño (NO verificado, calcular con 30 y precios reales), infra ~US$0,10/usuario/mes.
- Cupo IA = (4,99 × 0,20) / 0,002 ≈ 500 → límite de producto: 10 desgloses/día (≈300/mes).
- Margen bruto directo ≈ 85%; con afiliado 30% ≈ 80%. Pasa ≥70% con esos supuestos. ⚠️ Si Hotmart/IA cuestan más, se vuelve a correr.
- Suelo 3 (canal): US$4,99/mes casi nunca paga Meta Ads → canal inicial = orgánico (TikTok/Reels/Shorts) y afiliados; ads se evalúan después con el anual.

## Secuencia maestra
- Hero de la landing (2026-11-21): la captura estática se reemplazó por el MEDIDOR DE ENERGÍA interactivo (components/landing/MedidorEnergia.tsx): ruleta de 270° con marcas y perilla que respira; al tocar Baja/Media/Alta cambia el arco y las 3 tareas de ejemplo. Fondo de la app/landing: verde suave #EAF2EC (decisión del dueño). Vista previa publicada como artefacto privado (docs/vista-previa-landing.html).
- DESVIACIÓN DE LA ESTRUCTURA CANÓNICA (19), pedida por el dueño el 2026-11-21: se añade la sección "Lo que vas a conseguir" (components/landing/Resultados.tsx) entre Solución y La app por dentro, más bandas de CTA repetido (CtaBand) tras Resultados y tras la Garantía. Motivo: el dueño quiere que la página muestre explícitamente los resultados; el kit no la trae y no se resolvía con props.
- Estado: ninguna pantalla iniciada. Ruta de pantallas: /, onboarding, paywall, login y app.
- Etapas de venta y producto: no iniciadas (pendiente todo).

## Puertas de etapa
- Todas no iniciadas. Servicios externos bloqueados.

## Tipografía (decidida 2026-11-21)
- El dueño APROBÓ Cormorant Garamond para TODA la página (títulos y texto corrido, una sola familia). FICHA-ARTE.md actualizada; la landing y las capturas de la app por dentro usan Cormorant. Pendiente de confirmar en Sesión 5 la legibilidad de las etiquetas más pequeñas de la app. Wix Madefor Text queda descartada. Números con lnum.

## Sesión 4 — decisiones del funnel (2026-11-21)
- Flujo v2 (2026-11-21, a partir de una propuesta externa analizada contra 02B/50): /onboarding = 1 dolor (4 opciones + Otra cosa) → 2 culpa/fricción → 3 ESPEJO sin pregunta que devuelve sus dos respuestas → 4 energía (ruleta) → 5 tarea que pospone → 6 "armando" (~4 s) → 7 PRIMERA VICTORIA EN VIVO (3 pasos de 2 min que se marcan ahí mismo) → 8 aviso de la mañana (pregunta de anclaje de 02B) → /paywall → /entrar → /app (marcador, Sesión 5). Estado en localStorage; sin backend hasta Sesión 6.
- Adoptado de la propuesta: diagnóstico del dolor primero, pantalla espejo, carga de personalización, primera victoria antes del paywall, regla cero rojo. DESCARTADO: pantalla de bienvenida (la landing ya la cubre, message-match), emojis (el SO los prohíbe: íconos Lucide), registro/paywall antes de la victoria. AÑADIDO por el SO: aviso de la mañana (anclaje contextual, d≈0,65) y "Cambiar mi tarea".
- Un paso = una decisión, auto-avance, barra de progreso desde 8 %, atrás desde el paso 2, escape "Otra cosa (escribe la tuya)". Los pasos de la tarea son PLANTILLAS por tipo de tarea rotuladas "Pasos de ejemplo" (IA real en la Sesión 6).
- Paywall: promesa con la respuesta del usuario → planes (mensual primero, anual después, mismo peso, decisión del dueño) → timeline del trial con fechas calculadas (hoy, día 5, día 7) → CTA fijo "Empezar mis 7 días gratis" + garantía de Hotmart. Salida limpia: X arriba y "Ahora no" sin culpa.
- Entrada: enlace por correo sin contraseña + Google (outline) con estados reposo/enviando/enviado/error y aviso visible de MODO DEMOSTRACIÓN (quitar al conectar Supabase).
- Eventos sembrados (lib/events.ts): onboarding_iniciado, onboarding_paso_completado, resultado_visto, paywall_visto, plan_elegido, checkout_iniciado, login_enlace_solicitado; modo ?qa=1 los marca para excluirlos.
- Loop de retención (24, a construir en Sesión 5): gatillo = aviso suave de la mañana (energía) y de la noche (cierre); acción = check-in de energía + 3 tareas; recompensa = cierre con atardecer y pizarra limpia; inversión = tareas guardadas en la Sala de espera e historial. SIN rachas que castigan; contador acumulativo "días de respiro" que no se reinicia.
- Promesas del paywall que hay que CUMPLIR en Sesión 6: correo el día 5 antes del cobro, cancelación en un toque, enlace al portal de Hotmart.

## Decisiones técnicas (NO re-discutir)
- Framework: Next.js App Router — landing con SEO + rutas de servidor para IA (clave fuera del navegador). 2026-11-21.
- Datos/auth (diseño, se ejecuta en Sesión 6): Supabase con RLS por usuario; Google + email. Mientras tanto, datos locales en el navegador.
- IA: modelo pequeño por servidor (BFF), desglose en 3 micro-pasos, 10 usos/día, salida validada. Se elige modelo exacto en Sesión 6.
- Modelo de datos: tasks (id, user_id, title, energy, status [hoy|sala_de_espera|hecha], archived_at, steps[]), checkins (user_id, date, energy), ai_calls (log de costo). Estado "sala_de_espera" sin fecha de vencimiento visible.
- Features MVP: 1 check-in de energía · 2 máx. 3 prioridades por energía · 3 desglose IA · 4 Sala de espera (+ revisión de viernes) · 5 cierre de día.
- Reglas de producto: nunca rojo ni contadores de castigo; nunca borrar (solo archivar); nunca culpar para retener; fuera: calendarios externos, Kanban, widgets, colaboración.

## Sesiones completadas ✅
- Paso 0: SO instalado, git activo.
- Sesión 2: identidad visual Salvia clara — FICHA-ARTE + tokens + tour aprobado 2026-11-21.
- Sesión 1: fichas de modelo, avatar y mercado + monetización/arquitectura decididas — aprobada por el usuario 2026-11-21.

## Próximas sesiones 📋
- 3 Landing · 4 Onboarding+paywall+login · 5 App interna · 6 Integraciones · 7 Pulido · 8 Adquisición

## Problemas conocidos ⚠️
- veredicto onboarding: NO LISTA en la 2ª revisión (usabilidad 31/40, craft 14/20, copy 14/20); veredicto paywall: NO LISTA (31/40, 12/20, 14/20); veredicto login: NO LISTA (32/40, 13/20). Pendientes: CTA del resultado con "7 días gratis", atrás en el resultado, alturas iguales del plan al elegir Anual, pomo de la ruleta tipo lupa, escena de dolor en el paywall. El dueño decide si se pule o se avanza a la Sesión 5; la etapa NO se da por aprobada.
- Datos NO ENCONTRADOS en las fichas (Meta Ads Library, onboarding real de Tiimo, medios de pago Hotmart, plazos de garantía): se verifican con navegador en Sesión 3/4/6.
- VoC del avatar sin enlaces: cotejar con reseñas reales en Sesión 3.
- garantía: el usuario confirmó (2026-11-21) que la garantía de Hotmart es de 7 días y se publica en la landing como "garantía de 7 días de Hotmart" sin fijar fecha de inicio. ⚠️ Iguala la prueba de 7 días (regla 18 pide mayor): verificar en el panel de Hotmart si cuenta desde el cobro (Sesión 6). Si cuenta desde la adhesión, la cobertura real es cero y hay que alargarla o acortar la prueba.

## Pendientes del usuario
- [ ] Responder la pregunta de referencia visual (Sesión 2).

## Notas para la próxima sesión
- Usuario no técnico. Español neutro, tuteo. Sesión 2 arranca con LA PREGUNTA DE REFERENCIA (¿propongo yo estilos o tienes capturas?).
