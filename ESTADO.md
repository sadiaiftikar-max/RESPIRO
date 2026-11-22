# ESTADO — RESPIRO
Última actualización: 2026-11-21 | Sesión actual: 4 (onboarding, paywall y entrada)

⏸️ CHECKPOINT (2026-11-22, SESIÓN 6 · CUENTAS Y DATOS REALES): P1 GitHub y P2 Vercel hechos (ver Inventario). Supabase de PRUEBAS (rnpuamelfdeanqpmybvp): migración supabase/migrations/20261122180000_nucleo.sql aplicada (profiles, tareas, dias, uso_ia con RLS por (select auth.uid()); reservar_ia() atómica con tope de 10/día por persona; perfil automático por trigger; advisors sin pendientes salvo el aviso esperado de reservar_ia). Aislamiento verificado por SQL con 2 usuarios (A no ve ni toca lo de B; anon sin acceso). Código: lib/supabase/{cliente,servidor,tipos}.ts, lib/nube.ts (sincronización por diff + reintentos + copia local si falla la red), lib/app-store.ts con modos "nube" y "demo" (?demo=1 o ?qa=1), app/auth/callback/route.ts, entrada real por correo (enlace + código de 6 dígitos) en app/entrar/contenido.tsx, /app exige sesión, cerrar sesión en Perfil, /api/partir exige sesión en modo app y cuenta el tope en la base. Probado con cuenta de prueba (ya borrada): cuenta nueva sin datos de ejemplo, cambios guardados y conservados al recargar, IA real con tope exacto de 10, cerrar sesión y /app→/entrar. Variables NEXT_PUBLIC_SUPABASE_* puestas en Vercel (públicas por diseño). PENDIENTE: el dueño configura en el panel de Supabase la URL del sitio y la plantilla del correo (con {{ .Token }}) y prueba el acceso real; Resend (SMTP propio) antes de abrir al público; proyecto Supabase de PRODUCCIÓN aparte antes de vender; acceso solo con compra (webhook Hotmart → suscripción); cuotas anónimas del onboarding siguen en memoria. Antes (IA real VERIFICADA con la clave del dueño): 23 llamadas reales, 21 tareas de prueba sin observaciones (docs/revisiones/ia-eval.md), coste medio ~0,00015 USD y ~1,4 s por llamada, clave NO aparece en el código del navegador. Tope mensual de gasto en un espacio propio "RESPIRO" del proveedor: el dueño lo confirmó el 2026-11-22 (clave nueva probada). Pendiente: desactivar la clave vieja, cuotas persistentes en Supabase y publicar. Antes: servidor de IA construido y probado con proveedor falso: ruta app/api/partir/route.ts + lib/ia/* (configuracion, limites, guardias, partir, cliente), modelo claude-haiku-5-5 en AI_MODEL, salida estructurada + validación + reintento con el error, tarea como dato, cuotas (app 10/día por sesión; onboarding 3 por sesión y 6/hora por IP), freno de gasto diario/mensual, crisis -> mensaje de cuidado, respaldo SIEMPRE a plantillas. Conectado en el desglose de tarea y en la primera victoria del onboarding; los pasos pasan del onboarding a la app. FALTA: el dueño crea la cuenta del proveedor, fija tope de gasto y escribe ANTHROPIC_API_KEY en .env.local (nombres en .env.example); luego probar generación REAL y correr node scripts/evaluar-ia.mjs (docs/evals/ia-partir-casos.json). Cuotas en memoria: en la Sesión 6 pasan a Supabase (atómicas por usuario) con tabla ai_calls. Antes (2026-11-22, saludo): saludo animado "¡Hola!" al abrir la app añadido (components/app/Saludo.tsx; ver FICHA-ARTE). Antes (isotipo): el isotipo del dueño ya es la marca en toda la web (ver FICHA-ARTE; archivos en public/brand/). Pendiente del dueño: el logotipo profesional completo (lockup con tipografía propia) si lo encarga. Antes (2026-11-22): celebración Lottie al completar tareas añadida (components/app/Celebracion.tsx + lib/animaciones/tarea-hecha.json, paquete lottie-web 5.12.2 fijado; ver FICHA-ARTE). Antes (2026-11-21, tras Sesión 5): TIPOGRAFÍA CAMBIADA a DM Sans en toda la página, funnel y app (pedido del dueño; escala recalibrada) y más espacio entre cajas (16px entre tarjetas, 24px entre bloques); ver FICHA-ARTE. Los veredictos de revisor previos se hicieron con Cormorant: conviene re-medirlos en la Sesión 7. el dueño pidió botones en píldora flotantes (referencia visual) y animación entre secciones: HECHO en landing, funnel y app (ver FICHA-ARTE). La app interna usa un marco permanente (app/app/layout.tsx + components/app/Shell.tsx) con barra flotante animada y template.tsx para la entrada de cada sección. Antes (Sesión 5) — App interna CONSTRUIDA y probada: /app (Hoy = ritual M0), /app/espera, /app/semana, /app/perfil, /app/tarea?id= (desglose) y /app/cierre; estado local en lib/app-store.ts, pasos en lib/pasos.ts. Vista previa interactiva: https://claude.ai/artifact/RBZ8Nwjc6wJFN5PEkmryat. Hoy: revisor NO LISTA 26/40·12/20 → corregido y re-lanzado (ver docs/revisiones/hoy-veredicto.md). Pendiente: veredicto de la 2ª ronda de Hoy, leerlo y cerrar la etapa con el usuario. Después: Sesión 6 (servicios reales). Estado previo (Sesión 4): en pulido. Onboarding v2 aplicado (a partir de la propuesta Gemini): dolor → sentimiento → espejo → energía → tarea → aviso de la mañana (con "Elegir después") → armando (ruleta sincronizada) → primera victoria en vivo (primer paso con halo, marcable) → paywall → entrar. Decisiones no anotadas antes: "check-in" → "aviso de la mañana"; "descansa en paz" → "descansa sin culpa"; chip "Empieza aquí" sustituido por halo; plantillas de pasos por verbo (llamar, estudiar, entregar, limpiar, ejercicio). Prototipo del artefacto (docs/vista-previa-funnel.html) actualizado y probado. Siguiente acción exacta: leer el veredicto del revisor-visual sobre el onboarding v2 (docs/revisiones/onboarding-veredicto.md); si no llega a LISTA, exponer notas al usuario y ofrecer pulir una vez más o pasar a Sesión 5 (no iterar en bucle).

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

## Inventario de publicación (P0 de 62; solo datos públicos, sin secretos)
- Supabase: proyecto ya creado por el dueño — URL https://rnpuamelfdeanqpmybvp.supabase.co (project-ref rnpuamelfdeanqpmybvp). Se trata como DESARROLLO/PRUEBAS; el de producción se crea aparte antes de vender (no mezclar datos reales con pruebas). Pendiente de confirmar con el dueño.
- GitHub (P1 PASS, 2026-11-22): repo privado https://github.com/sadiaiftikar-max/RESPIRO.git, rama `main`, commit 82c8d87 (SHA local = remoto verificado), commits con la identidad noreply de GitHub.
- Vercel (P2 PASS, 2026-11-22): equipo "respiro2" (team_JeTGUgGw7LbDo3c2JQhXPlac), proyecto `respiro` (prj_wngcJ3jSGkHn4qAa1NgZXhzRCTs1), Next.js, enlazado a GitHub (rama de producción `main`). Despliegue de producción READY desde Git con SHA 82c8d87 (coincide con GitHub). URL: https://respiro-gray.vercel.app. ANTHROPIC_API_KEY la pegó el dueño en Vercel (sin pasar por el chat). Verificado en producción: / , /onboarding y /app responden 200; /api/partir con IA real devuelve origen "ia". Supabase rnpuamelfdeanqpmybvp confirmado ACTIVO (eu-west-1), tratado como DESARROLLO.
- Acceso real PROBADO por el dueño (2026-11-22) en https://respiro-gray.vercel.app: enlace del correo → app con su cuenta, datos guardados tras recargar y cierre de sesión. URL Configuration de Supabase ya puesta. ⚠️ Supabase (plan gratis) bloquea editar las plantillas de correo mientras use su correo estándar (cambio de junio 2026): el correo llega sin el código de 6 dígitos y solo sirve el enlace en el MISMO navegador; el copy de /entrar ya no promete el código. Se desbloquea al conectar SMTP propio (Resend) y pegar supabase/plantilla-correo-acceso.html en las plantillas Magic link y Confirm signup. Con el correo estándar solo se envía a miembros del equipo y con límite bajo.
- Vercel pendiente: ⚠️ plan Hobby no permite uso comercial (pasar a Pro antes de vender); variables por ambiente (la clave quedó en todos los ambientes: crear clave distinta para Preview/Development y limitar la de producción); comprobar que quedó marcada Sensitive; cuotas de IA en memoria NO son fiables en serverless (cada instancia tiene su contador) → el tope de gasto del proveedor es hoy la defensa real hasta migrarlas a Supabase.
- Dominio / Hotmart / Resend: no iniciados.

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
- veredicto Hoy (app interna): NO LISTA en la 2ª revisión (29/40, 14/20; 1ª: 26/40, 12/20). Corregido tras la 2ª: toque del dial solo en el anillo, aviso con temporizador cancelable de 9 s. Pendiente: pie fijo de ~145 px (el insight y el enlace a la Sala de espera quedan bajo el pliegue), 6 tamaños de texto en vez de 4, animaciones (conteo, transición entre pestañas, entrada del aviso, celebración al completar el cupo), CTA con 1 de 2 hechas, pantalla sin check-in con ~195 px de vacío, tarea invisible con energía media. Resto de la app interna (Espera, Semana, Perfil, desglose, cierre): sin revisor (pantallas secundarias), medidas y probadas a 375/360 px.
- veredicto onboarding v3: NO LISTA en la 5ª revisión (31/40, 15/20, 15/20); la energía ya cambia el plan (baja 1, media 2, alta 3), ruleta tocable, atrás del navegador, escalonado. Pendientes: plan "Tu día" queda bajo el pliegue, reglas de pasosPara mal ordenadas (finanzas antes de enviar) y paso genérico "y para", atrás de la UI sin history.back(), campo "Otra cosa" tras el pie fijo, demasiados tamaños de texto en el resultado. veredicto paywall v3: NO LISTA (32/40, 13/20, copy 16/20); pendientes: dibujo propio (brote), precio vs titular, borde del plan elegido, pie fijo de 4 líneas, "te avisamos por correo" y tarjeta de la prueba para la Sesión 6. Antes: onboarding v2 NO LISTA en la 4ª revisión (30/40, 15/20, 15/20). Pendientes: energía no cambia el plan ("Tus 3 de hoy" siempre 3), regex de pasosPara() sin límites de palabra, aviso de la mañana sin nada detrás (solo se guarda `momento`), ruleta del paso 4 no tocable, sin stagger/celebración animada, "¡Listo!" con exclamación, autoFocus en "Otra cosa", atrás del navegador sale del onboarding. Antes: veredicto onboarding NO LISTA en la 2ª revisión (usabilidad 31/40, craft 14/20, copy 14/20); veredicto paywall: NO LISTA (31/40, 12/20, 14/20); veredicto login: NO LISTA (32/40, 13/20). Pendientes: CTA del resultado con "7 días gratis", atrás en el resultado, alturas iguales del plan al elegir Anual, pomo de la ruleta tipo lupa, escena de dolor en el paywall. El dueño decide si se pule o se avanza a la Sesión 5; la etapa NO se da por aprobada.
- Datos NO ENCONTRADOS en las fichas (Meta Ads Library, onboarding real de Tiimo, medios de pago Hotmart, plazos de garantía): se verifican con navegador en Sesión 3/4/6.
- VoC del avatar sin enlaces: cotejar con reseñas reales en Sesión 3.
- garantía: el usuario confirmó (2026-11-21) que la garantía de Hotmart es de 7 días y se publica en la landing como "garantía de 7 días de Hotmart" sin fijar fecha de inicio. ⚠️ Iguala la prueba de 7 días (regla 18 pide mayor): verificar en el panel de Hotmart si cuenta desde el cobro (Sesión 6). Si cuenta desde la adhesión, la cobertura real es cero y hay que alargarla o acortar la prueba.

## Pendientes del usuario
- [ ] Responder la pregunta de referencia visual (Sesión 2).

## Notas para la próxima sesión
- Usuario no técnico. Español neutro, tuteo. Sesión 2 arranca con LA PREGUNTA DE REFERENCIA (¿propongo yo estilos o tienes capturas?).
