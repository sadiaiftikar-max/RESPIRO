# Auditoría de RESPIRO · 28 de noviembre de 2026

**Puntaje actual: 5/10 · Veredicto: NO lista para vender.**
Solo diagnóstico. No se cambió nada de la app.

## Cómo se revisó
- App recorrida a 375 px (móvil) con capturas reales en esta carpeta: página de ventas, recorrido de inicio, planes, entrada, app (con datos de ejemplo y vacía), legales, 404, sin conexión y 1440 px.
- Las 4 pantallas clave puntuadas por el revisor independiente (veredictos en `docs/revisiones/*-veredicto.md`).
- Código, base de datos de pruebas (consultas que se deshacen solas), ajustes públicos de acceso y la versión publicada.
- Comprobado hoy: revisión de tipos sin errores, compilación correcta, 4 avisos menores de estilo, 0 vulnerabilidades conocidas en librerías.

## Lo que ya está bien
- Cada persona solo ve lo suyo en la base (probado el 22-11 con dos usuarios); la clave de IA no aparece en el código del navegador ni en el historial de git.
- IA: se llama desde el servidor, modelo configurable, respuesta con formato obligado, reintentos y tiempo límite, 21 casos de prueba, coste ~0,00015 USD por uso (muy por debajo del 20 % del precio).
- Sin desplazamiento horizontal en ninguna pantalla; identidad propia y coherente; respeta "reducir movimiento".
- Página de ventas publicada, simulando móvil lento: carga principal 2,2 s, sin saltos de diseño, ~293 KB.

## Estado por dimensión
| Dimensión | Estado | Resumen |
|---|---|---|
| 1 · Producto, retención y cobro | ❌ | No hay cobro, recordatorios ni plan para conseguir clientes |
| 2 · Diseño y verificación visual | ⚠️ | Las 4 pantallas clave: NO LISTA |
| 3 · UX y diseño emocional | ⚠️ | Voz coherente; faltan estados de error y sin conexión |
| 4 · Backend, datos e infraestructura | ❌ | Dos fallos que pierden o dejan de guardar datos |
| 5 · Acceso y seguridad | ⚠️ | Aislamiento correcto; registro abierto y faltan protecciones web |
| 6 · IA | ⚠️ | Sólida; el detector de crisis es insuficiente |

### Puntajes del revisor (mínimo para aprobar: 36/40 y 16/20)
| Pantalla | Usabilidad | Diseño | Texto de venta |
|---|---|---|---|
| Página de ventas | 27/40 | 13/20 | 13/20 |
| Recorrido de inicio | 27/40 | 12/20 | 14/20 |
| Planes | 28/40 | 12/20 | 15/20 |
| Hoy | 27/40 | 12/20 | no aplica |

Las demás (entrada, desglose, Sala de espera, Semana, Perfil, cierre): revisadas con medición y capturas, sin revisor (pantallas secundarias).

## Crítico (bloquea vender)
| # | Hallazgo | Dónde | Mejora propuesta |
|---|---|---|---|
| C1 | No hay cobro: "Empezar mis 7 días gratis" lleva a la entrada y cualquiera puede crear cuenta y usar la app y la IA sin pagar | `app/paywall/contenido.tsx`, `app/entrar/contenido.tsx`, Supabase (registro abierto) | Pago con Hotmart: aviso de pago con firma verificada y sin duplicados, tabla de suscripciones, acceso e IA solo con suscripción vigente, cerrar el registro libre |
| C2 | Promesas que hoy no se cumplen: "te avisamos antes del cobro / por correo", aviso de la mañana, "cancelas cuando quieras" sin forma de cancelar, y Perfil muestra "te quedan 7 días" y una fecha de cobro fija para todo el mundo | landing, paywall, perfil, términos, reembolsos | Implementarlas o retirarlas; Perfil debe leer el estado real |
| C3 | La garantía (7 días) no supera la prueba (7 días): puede no cubrir nada | landing, paywall, Hotmart | Verificar desde cuándo cuenta; alargarla o acortar la prueba |
| C4 | Se promete "3 tareas" y la app entrega 1, 2 o 3 según la energía; el medidor de la landing muestra 3 siempre | `app/page.tsx`, `MedidorEnergia.tsx` | "Hasta 3, según tu energía" y medidor 1/2/3 |
| C5 | El detector de crisis deja pasar frases graves: de 7 probadas solo detectó 1 ("me quiero morir" no la detecta) y solo ofrece una línea de España | `lib/ia/guardias.ts`, `lib/ia/partir.ts` | Ampliar la detección, que la IA también pueda responder "cuidado", ayuda por país y casos en las pruebas |
| C6 | Pérdida de datos: si un dispositivo tiene cambios sin enviar, al volver puede **borrar las tareas creadas en otro dispositivo** (por lectura de código) | `lib/app-store.ts` (cargarEnNube), `lib/nube.ts` | Enviar solo los cambios pendientes; nunca borrar por ausencia |
| C7 | Al llegar a 500 tareas la app **deja de guardar todo**, sin avisar (comprobado en la base de pruebas) | función `limitar_tareas` (migración del núcleo) | Contar solo tareas nuevas y avisar con un mensaje claro |
| C8 | Los clientes no recibirán el correo de acceso: el correo estándar solo llega a tu equipo y con límite | Supabase | Dominio + Resend + plantilla con código |
| C9 | Legales publicados con "[pendiente]" y "borrador", proveedor de IA "por definir", sin correo de contacto y sin forma de borrar o descargar la cuenta | `lib/site.ts`, `app/privacidad` y demás | Tus datos legales, nombrar a Anthropic, borrar/exportar cuenta desde Perfil, revisión legal |
| C10 | Plan gratis de Vercel (no permite vender); la versión publicada usa la base de pruebas; sin copia de seguridad con restauración probada | Vercel, Supabase | Planes de pago, base de producción aparte, prueba de restauración (cuesta dinero: decides tú) |

## Importante
| # | Hallazgo | Dónde | Mejora propuesta |
|---|---|---|---|
| I1 | Marcar una tarea da por hechos sus 3 pasos; al desmarcar no se recuperan | `lib/app-store.ts` (alternarTarea) | Conservar el avance y ofrecer Deshacer |
| I2 | Hoy: "Cerrar el día" aparece con tareas pendientes; la energía ocupa media pantalla; el botón fijo tapa "RESPIRO notó" | `app/app/hoy.tsx` | "Seguir con la siguiente", energía compacta tras elegir |
| I3 | No se avisa si falla el guardado ni si no hay conexión; no se refrescan cambios de otro dispositivo; pasada la medianoche la app abierta sigue en "ayer" | `lib/app-store.ts`, `Shell.tsx` | Indicador de guardado/sin conexión, recargar al volver, cambio de día en caliente |
| I4 | La medición no sale del navegador del visitante: no sabrás dónde se pierde la gente | `lib/events.ts` | Enviar eventos al servidor, origen de la visita y panel del embudo |
| I5 | El límite de IA sin cuenta y el freno de gasto viven en memoria (se pueden saltar); no se registra el coste | `lib/ia/limites.ts`, `app/api/partir` | Límites y registro de coste en la base, protección contra robots |
| I6 | Faltan protecciones web (CSP, anti-incrustado, nosniff, referrer, permisos); solo está HTTPS forzado | `next.config.ts` | Añadir encabezados y verificarlos publicados |
| I7 | Página de ventas: capturas viejas con otra letra, "vista previa · beta", sin enlace "Entrar", planes con líneas repetidas, error técnico en el medidor | `app/page.tsx`, `components/landing/*` | Recapturar, "Así se ve por dentro", enlace Entrar, una sola lista, corregir el medidor |
| I8 | Recorrido: la frase del dolor se lee al revés, "atrás" se desincroniza, "Armando" parece terminado aunque espere hasta 15 s, el botón tapa "Tu día" | `app/onboarding/contenido.tsx` | Frases en positivo, atrás coherente, salida a los 6 s, reordenar resultado |
| I9 | Planes: la tarjeta de la prueba parece un tercer plan; el pie fijo ocupa 200 px y esconde los días 5 y 7 | `app/paywall/contenido.tsx` | Tarjeta sin borde de selección y titulada, pie de 2 líneas, ilustración |
| I10 | El mensaje de "enlace fallido" pide un código que el correo todavía no trae | `app/entrar/contenido.tsx` | Corregir el texto (se resuelve del todo con C8) |
| I11 | Al compartir el enlace no sale imagen ni texto de vista previa; faltan robots, sitemap y dirección canónica | `app/layout.tsx` | Metadatos para redes y buscadores |
| I12 | Sin pantallas propias de error: la 404 sale en inglés y un fallo puede dejar la pantalla rota | `app/` (faltan `not-found` y `error`) | Pantallas en español con salida |
| I13 | Sin pruebas automáticas, alertas de errores ni documentos de lanzamiento (promesas, pagos, privacidad, publicación) | repositorio, Vercel | Pruebas de los caminos críticos, vigilancia de errores, certificados |
| I14 | Nada trae a la persona de vuelta ni la recupera: sin recordatorios, primera semana, correos de pago fallido o regreso, ni plan para conseguir clientes | producto | Aviso de la mañana real, plan D1-D7, dunning y plan orgánico/afiliados |
| I15 | En el recorrido la tarea se envía a la IA sin decirlo en esa pantalla | `app/onboarding` | Una línea clara con enlace al aviso de IA |
| I16 | La misma clave de IA en todos los ambientes; falta confirmar que la clave vieja está desactivada | Vercel, Anthropic | Claves separadas, marcadas como sensibles |

## Pulido
| # | Hallazgo | Dónde | Mejora propuesta |
|---|---|---|---|
| P1 | Mucho texto de 12 px en la landing; puntos del carrusel de 24 px y enlaces legales de 16 px de alto | landing, entrada | Texto ≥14 px donde se lee; zonas táctiles ≥44 px |
| P2 | Demasiados tamaños de texto y faltan animaciones base (conteo, anillo, toque, entradas) | Hoy, recorrido, planes | Ajuste de jerarquía y movimiento |
| P3 | Avisos técnicos de navegación en todas las pantallas de la app (modo desarrollo) | `app/app/*` | Resolver la configuración |
| P4 | El tope de IA puede estirarse a 30 al día manipulando la fecha y se descuenta aunque la IA falle | función `reservar_ia` | Fecha por zona guardada y devolución segura |
| P5 | El contador de días de respiro se puede editar desde el navegador; protección de contraseñas filtradas apagada | base y ajustes de acceso | Calcularlo en el servidor; ajustar el acceso |
| P6 | La tarea escrita en el recorrido puede perderse si falla el primer guardado | `lib/app-store.ts` (estadoNuevo) | Copia local hasta confirmar |
| P7 | Recorrido, planes y app se dibujan solo en el navegador (instante en blanco en móviles lentos) | `SoloCliente` | Esqueleto desde el servidor |
| P8 | ESTADO.md tiene datos antiguos y líneas muy largas | `ESTADO.md` | Resumirlo |

## Las 3 mejoras de mayor impacto
1. **Que se pueda cobrar y entrar de verdad** (C1, C2, C3, C8): Hotmart, correo propio y acceso solo con suscripción.
2. **Que nunca falle lo delicado** (C5, C6, C7, I1, I3, I6): datos, crisis y guardado. No necesita tus cuentas ni dinero.
3. **Decir solo la verdad y subir las 4 pantallas al mínimo** (C4, C9, I7, I8, I9, I2).

## Orden propuesto si apruebas
1. Seguridad y datos: C5, C6, C7, I5, I6, P4, P5
2. Errores y estados: I1, I3, I10, I12, C4
3. Diseño y jerarquía: I2, I7, I8, I9, P1
4. Animación y detalle: P2, P7, P3
5. Cobro, correo, retención y medición: C1, C2, C3, C8, I4, I14, I15
6. Auditoría final y publicación: C9, C10, I11, I13, I16, P6, P8

## No verificado
Cobro, cancelación y reembolsos (Hotmart sin conectar); copia y restauración de la base; carga con 300-500 personas; análisis de código con semgrep; Lighthouse completo (solo se midió la landing); velocidad del recorrido y planes (la medición no devolvió datos); entrega de correos.

---

## Estado tras las correcciones (28-11-2026)

Probado en local: tipos, estilo (1 aviso menor), 4 pruebas automáticas, compilación, 0 vulnerabilidades conocidas, 25/25 casos de IA, recorrido a 375 px sin errores en consola, y una cuenta de prueba (ya borrada) para dos dispositivos, descarga y borrado. **Todavía no publicado.**

| Estado | Puntos |
|---|---|
| Corregido y probado | C4, C5, C6, C7, I1, I2, I3, I6, I8, I9, I10, I11, I12, I15, P3, P4, P7 |
| Corregido en parte | C2 (se retiraron las promesas sin respaldo; reponer cuando haya correo y cobro) · C9 (descargar y borrar cuenta, Anthropic nombrado; faltan tus datos legales y revisión) · I4 e I5 (listos; necesitan la clave secreta de la base) · I7 (capturas nuevas, enlace Entrar, planes sin repetir; el revisor aún pide mejoras) · I13 (pruebas y comprobación automática; faltan alertas y documentos de lanzamiento) · P1, P2 |
| Depende de ti | C1, C3, C8, C10, I14, I16 |
| Sin hacer | P5, P6 (la copia local ya cubre el caso principal), P8 |

### Puntajes del revisor (mínimo 36/40 y 16/20): ninguna aprueba todavía
| Pantalla | Usabilidad | Diseño | Texto de venta |
|---|---|---|---|
| Página de ventas | 27 → 29 | 13 → 12 | 13 → 13 |
| Recorrido de inicio | 27 → 28 | 12 → 14 | 14 → 15 |
| Planes | 28 → 28 | 12 → 12 | 15 → 14 |
| Hoy | 27 → 28 | 12 → 14 | no aplica |

Después de esa puntuación se corrigieron (sin volver a puntuar): color roto del bloque final, "3 toques" (falso), "quedan guardados" antes de entrar y capturas con barra de desplazamiento.
