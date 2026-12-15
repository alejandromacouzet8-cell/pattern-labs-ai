# Auditoría de patternlabsai.com (Fase 2)

**Fecha:** 15 dic 2026 · **Código auditado:** `origin/main` @ `2a6722b` (1 may 2026), que es lo que está en producción.

**Cómo se hizo**
- Recorrido en vivo de `https://patternlabsai.com` como usuario nuevo, con navegador en la nube. "Móvil" = **500×900** (es el ancho mínimo que permite la herramienta; no pude bajar a 390 px, así que en un teléfono real todo queda todavía más largo). Escritorio = 1366×800. No se subió ningún chat ni se inició ningún pago.
- Lectura del código de `origin/main` y pruebas ejecutadas sobre una copia temporal: las funciones de estadísticas originales corridas contra chats **sintéticos** en 5 formatos, `tsc`, `eslint` y `next build`.
- Lo que no pude medir lo marco como **pendiente** o **por verificar**.

---

## 1. Resumen ejecutivo (ordenado por impacto en dinero)

1. **El Pro se regala.** `/api/analyze` entrega el reporte completo a cualquiera que mande `mode=full`; el navegador decide el modo con una bandera de `localStorage`. No hay ninguna verificación de pago en el servidor.
2. **Se cobra por algo que no existe.** La landing vende las "preguntas a la IA" en 17 lugares del código, pero el chat con IA no está en el producto: el componente está comentado y **no tiene implementación en todo el repo** (ni en los backups), y `/api/chat` exige una cuenta de Supabase que el invitado que pagó no tiene. Cada venta desde al menos el 1 de mayo de 2026 incluye una promesa incumplida → riesgo de reembolsos y disputas.
3. **El parser falla con el formato de 12 horas, que es el que trae por defecto un teléfono en México, LatAm y EE. UU.** Android 12 h → **0 mensajes** leídos. iPhone 12 h → cada persona se parte en dos ("p.m.] Ana" y "a.m.] Ana"), el chat 1-a-1 se trata como grupo y las horas salen mal. El mercado principal recibe el peor reporte.
4. **Los chats largos (los mejores clientes) truenan o se analizan a medias.** Arriba de ~4.5 MB la subida falla con "Error de red" (el cliente dice aceptar 50 MB). Si pasa, la IA solo ve los últimos 80–100 mil caracteres (≈1,300–1,700 mensajes). "La IA lee TODO tu chat" no es cierto.
5. **El paywall promete cosas que no salen del chat.** Los "patrones bloqueados" llegan completos al navegador (solo se tapan con blur). El Pro se genera en otra llamada distinta, así que los títulos que se usaron de gancho pueden no aparecer en lo que se paga. Hay teasers fijos iguales para todos ("3 Fortalezas", "2 Áreas de atención", "y 2 patrones más", la respuesta borrosa del "73%").
6. **Prueba social y precios ancla inventados**: 12,483 chats/semana, 47K+, 132K+ preguntas, 4.9★, +2,000 usuarios, "847 análisis hoy", 6 testimonios, "Total valor $299", y un "$99" tachado debajo del precio real de $149. Riesgo legal (publicidad engañosa), de cuenta de Stripe/anuncios y de marca.
7. **Privacidad: el copy dice una cosa y el código hace otra.** Los logs guardan pedazos del chat y nombres; el chat viaja a OpenAI con nombres reales mientras la página dice "0 datos compartidos"; hasta 100 mil caracteres del chat se quedan guardados en el navegador. No hay aviso de privacidad, términos ni contacto.
8. **El embudo es largo y ciego.** ~11–13 interacciones y 2–4 minutos hasta el primer "wow"; nada de feedback instantáneo al elegir el archivo; guía de exportación con recuadros vacíos; y **cero eventos de analytics**, así que no se puede saber dónde se cae la gente.
9. **Endpoints abiertos que cuestan dinero o exponen cuentas**: voz con ElevenLabs sin login, alta de cuentas con correo auto-confirmado (+5 créditos cada una), creación de créditos con service role, y `/api/analyze` sin límite de uso.
10. **Peso y deuda técnica**: 1.1 MB de JavaScript inicial (299 KB gzip) con JSZip y Supabase cargando para todos; página de ~13,500 px en móvil; un archivo de 3,779 líneas; dos backups de ~230 KB dentro de `app/`; `node_modules` de 1.3 GB por Remotion.

---

## 2. Recorrido móvil (500×900)

- **Redirección** `patternlabsai.com` → `www.patternlabsai.com` (un salto extra antes de pintar).
- **Above the fold:** badge "100% privado · Tu chat no se almacena", H1 "Descubre qué tan sana es tu relación en 30 segundos", subtítulo, "by Pattern Labs AI", contador "🔥 12,483 chats analizados esta semana", CTA verde "Analiza tu chat ahora — es gratis", microcopy, links "¿Cómo exportar?" y "Privacidad", tarjeta "+2K · 4.9 · +2,000 usuarios satisfechos" y **una barra fija inferior** con otro CTA ("Empezar"). Resultado: dos CTAs iguales en la misma pantalla y **ninguna imagen del producto**; no se ve qué vas a recibir. No hay logo ni navegación.
- **La barra fija aparece desde el segundo 0** (no al hacer scroll: el estado `showStickyCTA` se declara en `page.tsx:130` y nunca se usa) y tapa contenido durante toda la página.
- **Segunda sección = lo que no existe:** "Después del reporte, pregúntale lo que quieras" con 6 preguntas de ejemplo y un botón de pago **"Desbloquear análisis pro · MX$149"** antes de haber probado nada. Ese botón manda directo a Stripe sin chat subido; quien paga ahí regresa a una pantalla de "¡Felicidades!" y apenas entonces tiene que exportar y subir.
- Siguen: 4 cifras (47K+, 132K+, 4.9★, 30s), 3 testimonios "Historias reales", "Nuestro diferenciador: es una conversación con IA", un "Ejemplo de conversación **real**" que es inventado (47,832 mensajes, "73% de probabilidad de que sí te quiere genuinamente", "Índice de amor genuino 7.3/10", "Mi predicción honesta… El próximo mes es crítico"), tabla Demo vs Pro, privacidad, guía de exportación, cómo funciona y footer.
- **Largo:** ≈13,500 px ≈ 15 pantallas. El orden es prueba social → promesa del chat → precio → más promesa → planes → privacidad → y hasta el final **cómo exportar**, que es justo lo que necesita quien sí quiere probar.
- **CTAs:** al menos 5 de "demo" y 3 de pago directo, con los colores intercambiados entre secciones (a veces el verde es gratis y el morado es pago, a veces al revés).
- **Modal de subida** (se abre con un toque, tipo bottom sheet): título "Sube tu chat de WhatsApp", texto "Arrastra el archivo .txt o .zip, o haz clic" (lenguaje de escritorio en un teléfono), zona punteada, y la guía con tabs.
  - La tab **Android viene seleccionada siempre** (`useState('android')`, `page.tsx:116`); no detecta el sistema.
  - Guía solo en texto, 4 pasos por sistema. iPhone: "Toca el nombre del contacto arriba → Exportar chat → Sin archivos → Guarda en Archivos y súbelo aquí". No avisa que iPhone entrega un **.zip**, ni que hay que salir a WhatsApp y volver.
  - Al elegir archivo solo muestra nombre y KB, y pide **otro toque** ("Analizar ahora"). No hay validación instantánea tipo "leímos 12,340 mensajes entre A y B".
  - No hay detección de navegador in-app (TikTok/Instagram) ni botón para abrir en Safari/Chrome.
- **Guía de exportación de la página:** 5 pasos con **recuadros vacíos** donde iban capturas (solo un ícono gris). El paso final dice "sube tu archivo en **'Generar reporte'**", botón que no existe (`page.tsx:3022`).
- **Legibilidad y táctil:** 46 usos de texto de 9–11 px y 33 de gris tenue sobre fondo oscuro; links de ayuda del hero con área táctil chica; en el ejemplo de conversación el titular se rompe feo ("73% de probabilidad de **que** / sí te quiere"). La clase `safe-area-inset-bottom` de la barra fija no está definida en el CSS (no hace nada).
- **Pop-ups:** ninguno (tampoco banner de cookies ni aviso legal).
- **Carga:** en el navegador en la nube pinta rápido, pero es una conexión de centro de datos. En 4G manda lo medido en §10: 299 KB gzip de JS antes de poder interactuar.

## 3. Recorrido escritorio (1366×800)

- Hero a dos columnas: izquierda igual que en móvil; derecha **tres testimonios** (Ana 26, Carlos 31, Valentina 24) que arrancan a media pantalla, dejando vacío el cuadrante superior derecho, que es donde debería ir el producto.
- Bajo el CTA: 47K+ / 132K+ y "Por qué elegirnos" con **"Chat con IA · ÚNICO"** como tarjeta destacada y **"Casos reales — Mira análisis de otros usuarios"** (son inventados, y además contradice "nadie más verá tu reporte").
- Largo ≈ 9,200 px (≈11.5 pantallas). Sin header. Los links del footer ("Privacidad", "Cómo funciona") son botones de scroll, no páginas. Footer "© 2025" y en inglés ("All rights reserved").
- Rutas públicas sobrantes: `/report` (placeholder con typo "emostrar") y `/auth` (login/registro que ya no lleva a nada útil).

## 4. Embudo: pasos hasta el primer "wow"

| # | Paso | Interacciones | Notas |
|---|---|---|---|
| 1 | Llegar desde TikTok/IG | 0 | Sin imagen del producto; promesa "30 segundos" |
| 2 | Tocar el CTA | 1 | Abre el modal |
| 3 | Descubrir que necesitas un archivo → salir a WhatsApp | 1 (cambio de app) | Aquí se pierde la mayoría: no hay nada que ver mientras tanto |
| 4 | Exportar el chat | 5–6 | Chat → nombre/⋮ → Exportar → Sin archivos → elegir destino → guardar |
| 5 | Volver al navegador | 1 | El in-app browser suele recargar: el modal se cierra y hay que tocar el CTA otra vez |
| 6 | Elegir el archivo | 2–3 | Zona punteada → selector del sistema → archivo |
| 7 | "Analizar ahora" | 1 | Toque extra de confirmación |
| 8 | Esperar | 0 | Barra de progreso con tiempos **simulados** hasta 92–95% (`page.tsx:384–467`); la respuesta real depende de OpenAI |
| 9 | Ver score + 3 patrones | — | **Primer wow** |

**Total: ~11–13 interacciones y 2–4 minutos realistas** para alguien que nunca ha exportado un chat (objetivo v2: < 60 s y un wow inmediato al elegir el archivo). Antes del paso 9 no hay ni un dato del propio chat.

**Dónde se cae la gente (inferencia, no dato):** pasos 3–5. No hay forma de confirmarlo: en todo el código no existe una sola llamada a `track()`; Vercel Analytics solo registra páginas vistas. El 71% de rebote no se puede descomponer hasta instrumentar el embudo.

## 5. Hallazgos de seguridad y pagos

Severidad: 🔴 crítico · 🟠 alto · 🟡 medio · ⚪ bajo.

| # | Hallazgo | Evidencia | Sev. | Arreglo |
|---|---|---|---|---|
| 1 | Pro sin pagar: el servidor confía en `mode` | `app/api/analyze/route.ts:457,469`; `app/page.tsx:524` | 🔴 | Verificar la sesión de Stripe en el servidor en cada análisis Pro |
| 2 | Acceso y créditos viven en `localStorage` | `page.tsx:152–195` | 🔴 | El navegador solo guarda el `session_id`; el servidor decide |
| 3 | `session_id` reutilizable sin límite; cada visita suma +3 créditos; no valida `metadata` (sirve cualquier sesión pagada de la misma cuenta de Stripe) | `app/api/stripe/confirm/route.ts:17–20`; `page.tsx:221–273` | 🔴 | Contador de uso por compra en el servidor; validar producto y reembolso |
| 4 | Patrones "bloqueados" enviados completos al cliente | `analyze/route.ts:655` (devuelve los 6); `page.tsx:1603–1651` (blur por CSS) | 🟠 | El servidor recorta: solo título y categoría |
| 5 | `/api/chat` descuenta el crédito **antes** de validar el cuerpo y de llamar a la IA; sin reembolso si falla; lectura-escritura no atómica | `app/api/chat/route.ts:183–222` | 🟠 | Descontar después del éxito, con operación atómica |
| 6 | `/api/auth/signup` crea cuentas con correo **auto-confirmado** y 5 créditos, sin límite → preguntas a la IA gratis por API (si el proyecto de Supabase sigue vivo) y registro con correos ajenos | `app/api/auth/signup/route.ts:28–49` | 🟠 | Quitar el endpoint |
| 7 | `/api/credits/create` sin autenticación y con service role: inserta créditos para cualquier `userId` | `app/api/credits/create/route.ts:4–27` | 🟠 | Quitar |
| 8 | `/api/generate-voice` sin autenticación gasta la cuenta de ElevenLabs con cualquier texto (y luego falla al escribir en disco en Vercel) | `app/api/generate-voice/route.ts:8–45,72` | 🟠 | Quitar |
| 9 | `/api/render-video` sin autenticación; apunta a `remotion/index.ts`, que no existe; mete Remotion al bundle del servidor | `app/api/render-video/route.ts:35–38` | 🟡 | Quitar; Remotion fuera de la app |
| 10 | `/api/analyze` sin límite de uso ni tope propio de tamaño: cada llamada manda hasta 100k caracteres a OpenAI | `analyze/route.ts:453–512` | 🟡 | Rate limit + tope de tamaño |
| 11 | Se imprime el inicio de la secret key de Stripe (15 y 10 caracteres) y el price ID | `app/api/lib/stripe.ts:13`; `stripe/checkout/single/route.ts:9–11` | 🟠 | Borrar |
| 12 | Logs con contenido íntimo: primeros 300 caracteres del chat, salida cruda de la IA (nombres y citas), primeras 5 líneas, nombres y conteos, la pregunta del usuario | `analyze/route.ts:479–493,588,608`; `chat/route.ts:73–74,145–151,241–244,523` | 🟠 | Loggear solo tamaños y tiempos |
| 13 | `success_url`/`cancel_url` armados con el header `Origin`/`Referer` que manda el cliente | `stripe/checkout/single/route.ts:26–44,59–60` | 🟡 | Origen fijo o lista blanca |
| 14 | `payment_method_types: ["card"]` fijo: sin OXXO ni métodos dinámicos; sin `metadata` útil, sin `locale`, sin códigos | `stripe/checkout/single/route.ts:49–65` | 🟡 | Métodos dinámicos + metadata de plan/UTM |
| 15 | Sin webhook de Stripe: no queda registro propio de compras ni manejo de reembolsos o pagos diferidos | no existe `app/api/stripe/webhook` | 🟡 | Agregar webhook |
| 16 | Se puede pagar antes de subir un chat (3 botones de pago directo en la landing) | `page.tsx:2088,2501,2697` | 🟡 | Paywall solo después del valor gratis |
| 17 | Auth del servidor con `getSession()` (lee la cookie sin revalidar) | `chat/route.ts:175`; `credits/*` | ⚪ | Desaparece al quitar cuentas del flujo |
| 18 | Errores internos devueltos al cliente (`err.message`, tipo y código de Stripe, mensajes de la base) | `analyze/route.ts:684–689`; `stripe/checkout/single/route.ts:73–76` | ⚪ | Mensajes genéricos |
| 19 | Los botones "[DEV]" (simular pago, reset) sí están protegidos con `isDev` | `page.tsx:803,1020` | ✅ | Nada; borrarlos en el refactor |

**Sobre Supabase:** el hilo principal no encontró ningún proyecto de Pattern Labs en la organización de Supabase conectada. La home importa el cliente de Supabase al cargar (`page.tsx:5,137–150`), así que las variables existen en Vercel, pero **hay que verificar que ese proyecto siga vivo**. Ningún flujo de dinero debe depender de él.

## 6. Privacidad y confianza

| La página dice | El código hace |
|---|---|
| "No vendemos ni compartimos tus chats con terceros. Nunca." · "0 datos compartidos" (`page.tsx:2765,2774`) | Manda hasta 80–100k caracteres del chat a OpenAI **con nombres reales** (el prompt del chat incluso exige "USA NOMBRES REALES", `chat/route.ts:424`). OpenAI nunca se menciona. |
| "Tu chat se procesa y se elimina. No almacenamos nada." (`page.tsx:3543`) | El servidor regresa `fullChat` (`analyze/route.ts:668`) y el navegador guarda el resultado completo, con ese texto y los nombres, en `localStorage` sin fecha de caducidad (`page.tsx:197–207`). En una compu compartida, el siguiente usuario lo ve. |
| "No almacenamos tus chats en nuestros servidores" (`page.tsx:2856`) | Pedazos del chat quedan en los logs de Vercel (hallazgo 12). |
| "La IA leyó tu conversación completa" (`page.tsx:1730`) · "analizar los millones de caracteres de tu chat completo" con Pro (`page.tsx:1410`) | Demo: últimos 80,000 caracteres. Pro: últimos 100,000 (solo 25% más). |
| "Satisfacción garantizada" (`page.tsx:2707`) | No hay política de reembolso, términos ni contacto. |
| "Historias reales de personas que usaron Pattern Labs AI" (`page.tsx:2143`) | Texto fijo en el código, con "hace 2 días" eterno. |

Faltan por completo: aviso de privacidad (obligatorio en México; RGPD para los clientes de España), términos, disclaimer de "no es terapia ni diagnóstico", filtro de +18, datos de contacto y **cualquier manejo de señales de violencia o riesgo**. Además el ejemplo de la landing promete "probabilidad de que sí te quiere" e "Índice de amor genuino", justo el tipo de veredicto que el propio prompt prohíbe.

## 7. Parser, formatos y chats grandes

Probé las funciones originales (`calculateChatStats` y `calculateBaselineScore`, `analyze/route.ts:59–276`) con el mismo chat sintético de 8 mensajes en 5 formatos:

| Formato de exportación | Mensajes leídos | Participantes detectados | Score base |
|---|---|---|---|
| iPhone 24 h (España) | 8/8 ✅ | Ana, Luis | 9.0 |
| **iPhone 12 h (México, "p.m.")** | 8/8 | **4**: "p.m.] Ana", "p.m.] Luis", "a.m.] Ana", "a.m.] Luis"; las 7 p. m. cuentan como "7am" | 5.0 ("Chat grupal") |
| Android 24 h | 8/8 ✅ | Ana, Luis | 9.0 |
| **Android 12 h (México, "p.m.")** | **0/8** ❌ | ninguno | 5.0 ("Chat grupal") |
| **Android 12 h (EE. UU., "PM")** | **0/8** ❌ | ninguno | 5.0 ("Chat grupal") |

- **Por qué importa:** WhatsApp exporta con el formato regional del teléfono. Según CLDR (el estándar que usan iOS y Android; lo confirmé con `Intl` de Node), `es-MX`, `es-US`, `es-419`, `es-CO`, `es-AR`, `es-HN` y `en-US` usan **12 horas por defecto**; solo `es-ES` y `pt-BR` usan 24. O sea: España recibe el producto bueno y México el roto.
- Con 0 mensajes parseados la IA igual recibe el texto, pero también un bloque que dice "Total de mensajes: 0 · USA ESTOS NÚMEROS EXACTOS" (`analyze/route.ts:550–566`). Contradicción servida: o inventa cifras o reporta ceros.
- **Tampoco soporta:** fechas tipo `2024-12-15`; **líneas de continuación** (un mensaje con saltos de línea pierde todo menos su primera línea); distinguir `dd/mm` de `mm/dd` (se guarda la fecha como texto, nunca se interpreta); horas 12 h → 24 h. Los puntos (`15.12.24`) y pt-BR sí pasan.
- El contador de mensajes del cliente usa otra regex distinta (`page.tsx:499–502`): no cuenta líneas con puntos ni las que empiezan con el carácter invisible de iOS.
- **Chats grandes**
  - El cliente acepta hasta 50 MB (`page.tsx:304`) pero manda el archivo entero a una Function de Vercel, cuyo límite de cuerpo es ~4.5 MB (**por verificar** en `tecnico-ia-stripe.md`). Arriba de eso la respuesta no es JSON, `res.json()` truena y el usuario ve "Error de red o del servidor" (`page.tsx:531,543–545`). 4.5 MB son aprox. 60–70 mil mensajes: una pareja de 3+ años.
  - Si pasa, se corta con `text.slice(-MAX_CHARS)` (`analyze/route.ts:510`): solo lo más reciente, cortando a media línea. El principio de la relación, que es donde está la historia, nunca se analiza.
  - El comentario del código asume 1 carácter ≈ 1 token; en español son ~3–4 caracteres por token, así que cabe 3 veces más contexto del que se manda.
  - Rendimiento: las estadísticas recorren el archivo 32 veces (una por frase a contar). 300 mil mensajes (23 MB) tardaron 7.1 s de CPU aquí. No es el cuello de botella, porque ese archivo ni siquiera llega al servidor.
  - No hay `maxDuration` en las rutas. **Por verificar** en los logs de Vercel si los análisis largos se cortan por timeout.
- **ZIP:** se extrae en el navegador con JSZip y toma el primer `.txt` (bien). La validación de extensión distingue mayúsculas (`.TXT`/`.ZIP` se rechazan, `page.tsx:297`).

## 8. IA y prompts

- **Modelo:** `gpt-4o-mini`, temperatura 0.2, sin `response_format` JSON ni `max_tokens` (`analyze/route.ts:524–526`). El JSON se "repara" con regex; si falla, error 500 "La IA devolvió una respuesta inválida".
- **Demo y Pro son dos llamadas independientes.** El demo pide 6 patrones; el Pro pide 8 desde cero. Nada garantiza que el Pro contenga los 3 títulos que se enseñaron bloqueados como gancho, ni el mismo score.
- **El "score base objetivo" tiene bugs:** usa `.find()` donde debería sumar (`analyze/route.ts:242–250`), así que solo cuenta la frase más frecuente de cada grupo. Un chat de 8 mensajes con un solo "te amo" saca 9/10: no hay tamaño mínimo de muestra y premia el volumen. El rango ±1.5 solo se le *pide* al modelo; el servidor no lo aplica. Si el modelo no manda número, se inventa un **7.5** (`analyze/route.ts:649`).
- **Citas sin verificar:** se piden "citas textuales" pero nadie comprueba que existan en el chat.
- **Marketing vs. prompt:** la landing vende "¿Hay manipulación emocional? · Red flag" y el prompt prohíbe decir "tóxico", "red flags" o "manipulación" (`analyze/route.ts:363–367`). Quien llega por red flags recibe lenguaje suave.
- **Prompt del chat** (560 líneas, hoy sin uso): se contradice. Prohíbe hablarle de "tú" al usuario y luego da ejemplos y formatos en segunda persona (`chat/route.ts:288–302` vs `428`, `455–472`).
- **Sin anonimizar:** nombres reales, teléfonos y links viajan tal cual al proveedor.
- **Costo:** ~25–30 mil tokens de entrada por análisis; centavos de dólar. El margen no es el problema; la calidad y la cobertura sí. (Tabla de costos en `tecnico-ia-stripe.md`.)

## 9. Chat con IA: ¿jala o no?

**No. Hoy no existe en el producto.**

- En `page.tsx:1968–1991` el `<ChatBox>` está dentro de un comentario "Temporarily disabled", y al final del archivo (`3778–3779`) dice: *"ChatBox component temporarily disabled during auth refactoring · TODO: Integrate ChatBox with new auth system"*.
- El componente `ChatBox` **no está definido en ningún archivo del repo**, tampoco en `page_backup.tsx` ni en `page.tsx.backup`. Ningún código del cliente llama a `/api/chat`.
- `/api/chat` exige sesión de Supabase y saldo en la tabla `credits` (`chat/route.ts:173–199`). Quien paga como invitado (todos los clientes reales) no tiene ninguna de las dos. Ironía: una cuenta gratis recién creada sí tendría 5 preguntas vía API, y quien pagó tiene 0.
- Lo que sí ve el usuario es una simulación: escribe su pregunta, espera 2.5 s de "Analizando N caracteres…" (`page.tsx:661–681`) y aparece una respuesta borrosa **idéntica para todos** ("73% de inversión emocional detectada", `page.tsx:1822–1835`) con la etiqueta "Tu respuesta está lista". Tras pagar, el flujo borra la pregunta, pide volver a subir el chat y no hay dónde preguntar. El contador "Preguntas: 3/3" nunca baja porque no hay cómo usarlo.

**Qué implica**
- Los clientes que pagaron compraron "reporte + 3 preguntas" y recibieron solo el reporte. Hay que compensarlos: el correo que ya está planeado debería regalar el análisis nuevo **con** preguntas.
- Mientras la v2 no salga, la landing en vivo sigue vendiendo algo que no se entrega. Si la v2 tarda, lo responsable es quitar esa promesa del sitio actual.
- **¿La gente lo usa? Pendiente de datos.** No hay eventos de analytics y nadie ha podido usarlo, así que el uso real hoy es cero por construcción. Falta revisar: Vercel Analytics (clics, fuentes), Stripe (¿reembolsos o disputas por esto?) y, si aparece el proyecto de Supabase, la tabla `transactions` (filas `usage`). ← _hueco para el hilo principal_
- **Lectura de producto:** es el diferenciador #1 de la landing y replica lo que la gente ya hace gratis en ChatGPT, así que tiene sentido que exista de verdad dentro del Pro (créditos ligados a la compra, en el servidor). Si es núcleo, add-on o escalón "Coach" se decide con la comparación de `competencia.md`.

## 10. Deuda técnica (medida)

- **Peso de `/`:** 10 archivos de JS, **1,097 KB sin comprimir / 299 KB gzip**; HTML 86 KB; CSS 115 KB. JSZip y el cliente de Supabase (con auth) van en los chunks iniciales aunque el visitante nunca suba nada (`page.tsx:5–6`). Medido con `next build` sobre `origin/main` (sin la fuente Geist, ver nota al final).
- **Un solo componente** de 3,779 líneas, todo `'use client'`, 27 estados, 15 llamadas a `console` que van a producción.
- **Backups dentro de `app/`:** `page.tsx.backup` (234 KB) y `page_backup.tsx` (224 KB), con precios viejos (MX$49).
- **TypeScript:** `ignoreBuildErrors: true`, pero solo hay **6 errores**, todos en archivos muertos (`_remotion/Root.tsx` ×2, `page_backup.tsx`, `lib/utils/auth.ts`, `lib/utils/middleware.ts`) y en `next.config.ts`. Reactivar el chequeo es barato.
- **ESLint:** 136 problemas (106 errores). La opción `eslint` de `next.config.ts` ya no existe en Next 16 (el build avisa "no longer supported").
- **Código muerto:** `components/Dashboard.tsx` y `ProtectedPage.tsx` (nadie los importa; enlazan a `/dashboard`, que no existe), `lib/utils/auth.ts`, `lib/utils/middleware.ts`, `lib/utils/currency.ts` (geo-pricing sin conectar, con MX$179 vs los $149 reales), `/api/subscription` (responde `ok` y ya), `/api/credits/*`, `/api/auth/check`, `/report`.
- **Dependencias sin uso:** `react-markdown`, `ffprobe-static`, `dotenv`, `ts-node`, `@remotion/player`, `@remotion/google-fonts`, `@remotion/media-utils`. Remotion infla `node_modules` a 1.3 GB.
- **Scripts rotos:** los 12 scripts de video (11 de Remotion y `generate-video`) apuntan a `remotion/index.tsx` y `scripts/generate-video.ts`; la carpeta real es `_remotion/` y `scripts/` no existe.
- **`vercel.json`** corre `npm ci` dos veces (install + build).
- **SEO:** solo `title` y `description`. Sin Open Graph, imagen para compartir, canonical, sitemap, robots ni páginas de contenido.
- **Accesibilidad:** 0 `aria-label`, modales sin `role="dialog"` ni manejo de foco, 46 textos de 9–11 px, 18 capas `blur-3xl` y 30 animaciones, la mayoría en bucle.
- **Detalles que restan confianza:** "$99" tachado bajo un precio de $149 (`page.tsx:1897,3279`, residuo de cuando costaba $49); chip "caracteres analizados (demo)" que sale también en el Pro y trae "80,000" fijo (`page.tsx:1281–1283`); scroll a un id que no existe (`analysis-results`, `page.tsx:515`); footer 2025.

## 11. Hoy vs. objetivo v2

| Sección | Hoy | Objetivo v2 |
|---|---|---|
| Hero | Promesa "en 30 segundos", cifra falsa, 2 CTAs, sin imagen del producto | Promesa clara, un CTA, demo visual del Wrapped marcado como ejemplo |
| Prueba social | Cifras y testimonios inventados | Solo datos reales; mientras no haya: privacidad, ejemplo de reporte y garantía |
| Exportar chat | Al final de la página, texto, recuadros vacíos, Android por defecto | Primer paso del flujo, animado, según el sistema detectado, avisa del .zip de iPhone |
| Subida | Modal con texto de escritorio, toque extra, sin validar, truena >4.5 MB | Parseo en el navegador, validación instantánea ("leímos N mensajes entre A y B"), in-app browser detectado |
| Espera | Barra con tiempos simulados | Datos reales del chat apareciendo mientras la IA trabaja |
| Reporte gratis | Página larga: gauge + 3 tarjetas de texto | Slides tipo Stories con números calculados por código, score y arquetipo |
| Números | Regex frágil en el servidor; la IA puede inventar | Todo por código en el cliente; 12 h/24 h, iOS/Android, multilínea; la IA solo interpreta |
| Paywall | Blur por CSS con contenido filtrado, teasers fijos, pregunta falsa | Después de 3–4 slides, teaser real, contenido de pago que nunca sale del servidor sin pagar |
| Pago | Solo tarjeta, MXN, sin registro, verificación en el cliente | Verificación en servidor, uso por compra, métodos dinámicos, moneda local lista para activar, webhook |
| Post-pago | Borra todo y pide volver a subir el chat | El análisis Pro corre solo al volver de Stripe |
| Chat con IA | No existe; se vende | Real, con créditos en servidor ligados a la compra |
| Compartir | Nada | Tarjetas 9:16 sin nombres, con marca de agua y código de referido |
| Privacidad | Copy que el código contradice; chat con nombres a OpenAI; logs con contenido | Stats en el navegador, muestra anonimizada (Persona A/B), cero contenido en logs, copy honesto |
| Cuidado | Sin +18, sin disclaimer, sin recursos de ayuda | +18, "no es terapia", recursos por país ante señales de riesgo |
| Legal | Nada | Aviso de privacidad, términos y política de reembolso |
| Medición | Solo páginas vistas | Eventos visita → subida → demo → paywall → pago → compartir, por país y fuente |
| Rendimiento | 299 KB gzip de JS inicial, página de 15 pantallas | Landing estática ligera; la app se carga aparte; LCP < 2 s |
| Idiomas y precio | Español, MX$149 para todos | es/en/pt; precio por región detrás de un interruptor |

## 12. Quick wins (por si algo se quiere adelantar a la v2)

1. Verificar el pago en el servidor (hallazgos 1–3) y recortar los patrones bloqueados (4).
2. Quitar `/api/generate-voice`, `/api/render-video`, `/api/auth/signup`, `/api/credits/create` y los logs de los hallazgos 11–12.
3. Quitar de la landing en vivo "3 preguntas a la IA", las cifras, los testimonios, el "$99"/"$299" tachados y "Ejemplo de conversación real".
4. Arreglar el parser para 12 h (afecta a casi todo México).
5. Corregir "0 datos compartidos": decir que una IA externa procesa el chat y que no se guarda.
6. Instrumentar 5 eventos: abrir modal, archivo elegido, demo listo, clic en pagar, pago confirmado.
7. Poner la guía de exportación dentro del flujo, con iPhone/Android detectado.

---

**Nota para quien compile localmente:** `app/layout.tsx` usa `next/font/google` (Geist). En este entorno `fonts.googleapis.com` está bloqueado y `next build` falla por eso; para compilar y hacer QA aquí hay que usar fuentes locales. No afecta a Vercel.
