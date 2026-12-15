# Competencia: analizadores de chats de WhatsApp ("Wrapped" y "red flags")

**Fecha de investigación:** 15 de diciembre de 2026
**Para:** reconstrucción de Pattern Labs AI (Wrapped gratis + reporte Pro de pago + preguntas a la IA)
**Alcance:** 25 productos documentados + ChatGPT como competidor invisible. ~50 consultas web.

## Cómo leer este documento

- Cada dato trae su fuente (columna "Fuente" o link dentro de la celda). **"No verificado"** significa que no lo pude confirmar en una fuente; no es una suposición disfrazada.
- **Precios:** son los de la ficha consultada, con tienda y fecha de captura. Las fichas de App Store sin país en la URL muestran dólares de EE. UU.; las de México, pesos; las de Brasil, reales. Varias lecturas salieron de copias guardadas (la fecha de captura va en la celda); cuando no hay fecha, la consulta fue el 15-dic-2026.
- **Calificaciones de App Store:** son por país. Una app con pocas calificaciones en la tienda consultada puede tener más en otra.
- **"¿Dispositivo o servidor?":** es lo que declara el desarrollador; nadie lo auditó. Cuando la etiqueta de privacidad de Apple contradice la descripción, lo anoto.
- **Marketing:** Meta Ad Library y TikTok Creative Center **no se consultaron** (requieren navegación interactiva y no cabían en el presupuesto). Donde dice "anuncios: no verificado" es por eso, no porque no existan.
- **Reseñas:** parafraseadas. En todo el documento hay una sola cita textual.
- **Ventas reales:** ninguna fuente pública da ingresos. Uso como señales de tracción: número de calificaciones, rankings reportados por prensa, cobertura en medios y descargas en Google Play.

## Resumen en 8 líneas

1. El mercado es una cola larga de clones en iOS con suscripción semanal y casi sin reseñas. Tracción verificable solo en cuatro: **NARYA** (~1.6 mil calificaciones en Brasil), **WA Wrapped** (#1 de Estilo de vida en Alemania, enero 2025), **WhatsAnalyze** (web, prensa alemana, 11 idiomas) y **What Brandon Thinks** (web, prensa, tickets de hasta €44.99).
2. **Yapd** pone la vara del Wrapped gratis en web (20+ slides, sin cuenta, procesado en el navegador), pero su tracción pública es mínima (2 puntos y 6 seguidores en Product Hunt). No pude ver sus precios: la página de créditos exige sesión de Google.
3. El rival web que más se parece a lo que vamos a construir no es Yapd, es **WhatsAnalyze**: Wrapped 2026 + coach de IA + español (traducido) + Stripe. Y pasó de pago único (€5 en 2025) a suscripción (€9.99/mes en 2026).
4. Nadie es español-nativo. Lo que hay en español son traducciones; en la tienda de México hay fichas que siguen en inglés (RelatIQ, WaRecap).
5. El pago único existe pero es raro y casi siempre es un extra junto a la suscripción. Las quejas más repetidas en reseñas son de paywall, cancelación y fallas; del precio se quejó la prensa alemana (WA Wrapped).
6. Chat con IA: 8 de 25 lo ofrecen y casi todos lo cobran aparte (paquetes de mensajes, créditos o tope diario). Ninguna reseña que pude leer lo menciona como razón de compra.
7. ChatGPT funciona para esto y rápido. No nos van a pagar por "análisis con IA" genérico; nos pagarían por formato compartible, números reales, privacidad y un reporte ya armado.
8. Precio recomendado de arranque: **MX$149 / US$9.99 / €8.99** el Pro de 1 chat; **MX$229 / US$14.99 / €12.99** Pro + Coach 7 días ("más popular"); **MX$349 / US$24.99 / €21.99** el Pack 3 chats (ancla). El borrador de US$19 / €17 queda arriba de casi todas las referencias de pago único.

---

## Tabla A. Formato "Wrapped" (stats + recap compartible)

| Competidor | Plataforma | Idiomas | Gratis vs. paywall | Precio y modelo | ¿Dispositivo o servidor? | ¿Chat con IA? | Formato compartible | Tono | Calificación y reseñas | Marketing | Fuente |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Yapd** (yapd.in; maker: Rohit Swami) | Web | Interfaz: no verificado (la página consultada está en inglés). Dice aceptar chats en cualquier idioma y que la IA redacta en el idioma del chat (menciona hindi, español y árabe, entre otros) | Gratis: wrap de 20+ slides animados sin cuenta (emojis, patrones de respuesta, mapa de calor por hora, arquetipos, momentos clave) y 2 créditos de inicio sin registro. Con IA: dossier de personalidad por persona, diagnóstico del chat, 3 predicciones, una frase picante sobre el chat y Encore (ensayo largo de 7 capítulos). Guardar wraps exige iniciar sesión. No pude confirmar cuántos wraps salen gratis antes de gastar créditos | Créditos prepago. **Precio de los paquetes: no verificado** (la página /credits redirige a iniciar sesión con Google; 15-dic-2026). Pista: el maker dijo en Product Hunt que 5 créditos alcanzan para 3 wraps + 2 Encore | Wrap gratis: en el navegador (declara 0 mensajes subidos). Wraps guardados: cifrado AES-256 en el dispositivo. Encore: el chat pasa por la API de Anthropic según su FAQ, lo que choca con la promesa de portada de que el chat nunca sale del teléfono | No. La IA solo redacta (dossiers y ensayo) | Descarga de cada tarjeta, compartir el deck completo y link; tarjetas pensadas para Stories de Instagram. Video: no mencionado | Diversión (arquetipos tipo Yap Master, Night Philosopher, CEO of Reels) | Sin tienda. El sitio presume promedio de 4.9 con testimonios (autorreportado, no verificado). Product Hunt: 2 puntos y 6 seguidores a ~7 meses de lanzar | Instagram @yapd.in y X @yapd_in; sin TikTok enlazado. Lanzamiento en Product Hunt con código de 5 créditos. Gancho: Wrapped de WhatsApp, privado y con IA; demo sin subir nada (/upload?demo=1); promete el wrap en menos de 5 segundos. Anuncios: no verificado | [yapd.in](https://yapd.in/) · [Product Hunt](https://www.producthunt.com/products/yapd) |
| **WA Wrapped 2025** (Tenacity Labs UG, Berlín) | iOS (solo iPhone) | Inglés | La ficha promete funciones principales gratis para siempre (mensajes, chats más activos, emojis, palabras, canciones compartidas, momentos de la relación). En la prueba de Netzwelt (ene-2025) solo la primera mitad del primer Wrapped era gratis; el resto iba con WA Pro | Suscripción WA Pro; la ficha no muestra precio. Prensa alemana: €5.99 por el análisis completo (GameStar, 9-ene-2025); ~€6 por una semana (Netzwelt, 15-ene-2025) | No verificado. La etiqueta de Apple dice que no recopila datos; Netzwelt reporta que no queda claro qué pasa con el chat una vez cargado | No | Compartir resultados en redes | Diversión | 3.8/5 con 13 calificaciones (tienda sin país en la URL; captura sin fecha). Prensa: los conteos generales cuadran, pero las cifras de capturas de pantalla, reenvíos y archivados no, y un export ni siquiera trae esos datos, así que parecen inventadas. También critican el paywall caro y que no hay aviso legal visible | Llegó a #1 de Estilo de vida en el App Store alemán (ene-2025) empujada por una tendencia de TikTok: el miedo a que tu crush viera cuántas capturas le tomaste al chat. Cuentas y anuncios: no verificado | [App Store](https://apps.apple.com/app/id6739847325) · [Netzwelt](https://www.netzwelt.de/news/237839-whatsapp-wrapped-test.html) · [GameStar](https://www.gamestar.de/artikel/whatsapp-wrapped-jahresrueckblick-falsch,3425507.html) |
| **WhatStats: Chat Wrapped Recap** (Julian Beck) | iOS, Mac, Vision Pro | Inglés + 14 (incluye español, portugués, alemán y turco) | Gratis: el primer chat. Pro: análisis ilimitados, historia Wrapped completa y exportar el Wrapped en video | Pago único Pro US$14.99, o semanal US$4.99 con prueba de 3 días (App Store EE. UU., captura 21-nov-2026) | Dispositivo (declara que el contenido del chat nunca se sube) | No | Imágenes para compartir; video del Wrapped (Pro) | Diversión / estadística | 2.8/5 con 9 calificaciones (EE. UU.). Gusta: lo visual de las gráficas. Molesta: se traba después de un análisis y hay que reinstalar; que sin pagar no hace nada y la ficha no lo avisa | ASO: mete Wrapped, Recap y WA en el nombre; agregó el Wrapped en jul-2025 (v4.9). TikTok, IG y anuncios: no verificado | [App Store](https://apps.apple.com/app/id1481007233) |
| **Wrappedify – Wrapped Recap** (Yildirimhan Atcioglu) | iOS | No verificado | Gratis: 1 análisis al día (primer mensaje, totales, mensajes por día, quién habla más, palabras y emojis top). Premium: análisis ilimitados | Suscripción premium; precios no verificados (la ficha consultada no los lista) | Dispositivo (declara que los mensajes nunca se suben ni se guardan en servidor) | No | No verificado | Diversión / estadística | No verificado (la ficha no muestra calificación) | No verificado | [App Store](https://apps.apple.com/hn/app/wrappedify-wrapped-recap/id6743635896) |
| **WRecap – Wrapped for WA Chats** (Ozan Kilic) | iOS, iPad, Mac, Vision Pro | Inglés + 14 (incluye español, árabe, hindi, turco y alemán) | Gratis: recap base. Premium: insights más profundos y slides extra | Semanal US$4.99; anual US$14.99 (la ficha también lista un anual de US$7.99: inconsistente) (App Store EE. UU., captura sin fecha) | Dispositivo según la descripción (sin login, sin nube), pero la etiqueta de Apple marca identificadores y datos de uso para rastreo | No | Slides animados y recap para postear en redes | Diversión; avisa que los resultados pueden no reflejar el comportamiento real | 5.0 con 3 calificaciones; sin reseñas visibles | La nota de versión menciona SKAdNetwork (atribución de anuncios de Apple): indicio de campañas de instalación pagadas, no confirmado. Cuentas: no verificado | [App Store](https://apps.apple.com/us/app/-/id6740490199) |
| **WhatsWrapped AI Chat Analyzer** (Tech Bucharest) | iOS, Mac, Vision Pro | Inglés | No verificado (la ficha no dice qué queda gratis) | Semanal US$5.99; mensual US$17.99; anual US$49.99 (captura sin fecha) | Mixto: dice que el archivo no sale del teléfono, pero también que la IA corre local o en servidores cifrados | No | Exportar en un toque a Instagram, TikTok o Snapchat | Diversión con scores de relación (afecto, honestidad, curiosidad, balance) y medidor de coqueteo; aclara que son estimaciones heurísticas | No verificado (sin calificación visible) | ASO: WhatsApp Wrapped y Chat Recap en el subtítulo. Resto: no verificado | [App Store](https://apps.apple.com/np/app/whatswrapped-ai-chat-analyzer/id6744784832) |
| **Corpus: Wrapped Chat Recap** (Flux Yazılım; empresa turca según su razón social) | iOS, Mac, Vision Pro | Inglés + 20 (incluye español, portugués, árabe, hindi y turco) | Corte exacto no verificado; trae anuncios que se quitan pagando | Quitar anuncios US$1.99; semanal US$3.49; anual US$12.99; de por vida US$44.99 (la descripción dice US$16.79: inconsistente) (captura sin fecha) | Dispositivo según la descripción; la etiqueta de Apple declara rastreo (compras, identificadores, uso) y contenido del usuario no vinculado | No (habla de asistente de IA, pero no hay chat) | Visuales para redes e historias | Diversión + alertas de mensajes tóxicos, ghosting y roles | 5.0 con 1 calificación | No verificado | [App Store](https://apps.apple.com/us/app/-/id6749516540) |
| **WhatsAnalyze** (whatsanalyze.com; equipo en Múnich; código abierto) | Web | 11: inglés, alemán, español, francés, portugués, italiano, japonés, coreano, chino tradicional, hindi y hebreo | Gratis: estadísticas y gráficas, WhatsApp Wrapped 2026 (historia anual por toques), IA en el dispositivo, unas cuantas respuestas del coach al día y vista previa de las secciones de IA en la nube (1 o 2 elementos por sección). Pro: todas las secciones, hasta 10 lecturas o respuestas de IA al día y PDF ilimitados. Ultra: 100 al día | Suscripción mensual por Stripe: Pro €4.99 el primer mes y luego €9.99/mes; Ultra €9.99 y luego €29.99/mes. PDF del chat completo: €7.99 c/u sin Pro (15-dic-2026). En ene-2025 cobraba un pago único de €5 por el análisis completo (Netzwelt): **cambió de pago único a suscripción** | Stats en el navegador. A la IA en la nube solo va un extracto anonimizado (nombres pasan a Persona A/B; fuera teléfonos, correos, links e IBAN). El link para compartir guarda resultados cifrados, no el chat | **Sí**: coach de IA para preguntarle a tu chat o revisar un mensaje antes de mandarlo (gratis limitado; Pro 10 al día) | Historia Wrapped, link cifrado y PDF. Tarjetas de imagen: no mencionadas | Estadística + coach por dolor concreto (siempre escribo primero, la misma pelea, pierde interés, qué contestar) + usos serios (evidencia para juicio, prueba de relación para visa) | Sin tienda. La citan Chip, Giga y Netzwelt; Netzwelt la recomendó como la alternativa confiable frente a WA Wrapped. Cifras de usuarios: no verificado | SEO: una landing por intención (contador de mensajes, heatmap, chat a PDF, etc.) y páginas contra competidores (alternativa y códigos promo de What Brandon Thinks). También analiza Instagram, Telegram, Messenger, Signal, LINE y KakaoTalk. Redes y anuncios: no verificado | [Sitio](https://whatsanalyze.com/) · [Precios](https://whatsanalyze.com/subscribe/) · [Su comparativa](https://whatsanalyze.com/what-brandon-thinks-alternative/) · [Netzwelt](https://www.netzwelt.de/news/237839-whatsapp-wrapped-test.html) |
| **ZapZipped** (João Vitor Martins; su post trae bandera de Brasil) | No verificado (la ficha de Product Hunt no muestra el sitio oficial) | Inglés, portugués, alemán, italiano y español | No verificado | No verificado (le preguntaron el modelo de ingresos en Product Hunt y no contestó) | No verificado (solo dice privado por diseño) | No | Dice que es fácil de compartir; hay presentación en video (un usuario reportó que no abría) | Diversión para grupos: premios, ADN del grupo y mejores momentos del año | Comentarios en Product Hunt: gusta la idea y el diseño; piden no tener que exportar a mano | Lanzamiento en Product Hunt (hace ~12 meses); ángulo de grupos de familia y amigos | [Product Hunt](https://www.producthunt.com/p/zapzipped/zapzipped-3) |
| **NARYA: Wrapped & Coach de IA** (Modernist Yazılım; empresa turca según su razón social). Híbrido Wrapped + coach | iOS | Portugués + 11 (incluye español, inglés, turco, alemán y francés) | Gratis: muy poco; según reseñas solo se ven 3 historias y hay que pagar para desbloquear conversaciones. Pago: retrospectivas completas (pareja, chat, grupo) y coach | App Store Brasil (captura 23-nov-2026). Premium: semanal R$14.90, mensual R$23.99, anual R$129.90. Chat VIP: semanal R$24.90, mensual R$19.90, anual R$149.90; VIP Mega semanal R$29.90. Monedas: 200/500/1000 por R$4.90/12.90/19.90 | Declara que el análisis corre principalmente en el dispositivo | **Sí**: coach de relación que platica sobre red flags con base en tu historial; se vende aparte (paquetes Chat VIP y monedas) | Reportes compartibles tipo Stories | Diversión + psicología (roles como el dominante o el chismoso; señales de manipulación) | 4.5/5 con ~1.6 mil calificaciones (Brasil): el mayor volumen verificado de toda la muestra. Molesta: el paywall («Tem que pagar pra desbloquear as conversas», reseña en App Store Brasil), la vista gratis mínima y no encontrar cómo cancelar. A favor: una reseña le ve potencial si amplían lo gratis | ASO localizado al portugués (Wrapped, Coach de IA y análisis de la relación en nombre y subtítulo). Relanza cada año (Wrapped 2025 en una versión de enero) y fue sumando coach (jun–jul 2025) y retrospectiva de grupos (oct-2025). Cuentas y anuncios: no verificado | [App Store BR](https://apps.apple.com/BR/app/id6740577449) |
| **Chat Recap Statistics & Analysis** (Wideapp, Varsovia) | Android | No verificado | No verificado | No verificado (la ficha consultada no muestra precios) | Dice que los datos se quedan en el teléfono, sin servidores; pero su sección de seguridad de datos declara que puede recopilar ubicación | No descrito | Exportar estadísticas (formato no especificado) | Pareja: calculadora de amor y compatibilidad | 4.0 con ~231 reseñas y 5 mil+ descargas (Google Play, 15-dic-2026). Quejas: información tapada por imágenes; piden soporte para Instagram | Descripción cargada de palabras clave. Resto: no verificado | [Google Play](https://play.google.com/store/apps/details?id=chat.analysis.ai) |

## Tabla B. Formato "red flags / coach de relación"

| Competidor | Plataforma | Idiomas | Gratis vs. paywall | Precio y modelo | ¿Dispositivo o servidor? | ¿Chat con IA? | Formato compartible | Tono | Calificación y reseñas | Marketing | Fuente |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **What Brandon Thinks** (whatbrandonthinks.com; L4Forge SAS, Francia). Sitio oficial no consultado directamente | Web; la suscripción incluye escribirle a Brandon por WhatsApp | No verificado | Gratis: el arranque del primer reporte (enseña entre una quinta y una cuarta parte antes de cobrar). Pago: reportes completos. Entrada: export o grabación de pantalla; eliges el tipo de chat (pareja, grupo de amigos, familia, trabajo) | Reportes de pago único con precio según país y chat; Ultimate Report €44.99; suscripción €26.99/mes (4 reportes, 1 Ultimate al mes y mensajes con Brandon). Datos de la comparativa de WhatsAnalyze (competidor), que cita el sitio de Brandon leído el 8-dic-2026. Precio de entrada por país: no verificado | Servidor: sube el chat, usa modelos de Anthropic, Google u OpenRouter y borra los chats a los 7 días del último reporte | **Sí**: 30 mensajes al día por WhatsApp dentro de la suscripción (en despliegue desde nov-2026); también puedes pedir más profundidad en la misma conversación | No verificado | Diversión / roast con personaje: Brandon lee tu chat y te lo dice en punchlines | ThePrint (India, 6-nov-2026) lo describe como chistoso y distinto a ChatGPT, y advierte del riesgo de subir chats. Cifras de usuarios: no verificado | Personaje con nombre propio; referidos (reporte gratis por cada amigo que desbloquea el suyo); comparte correo hasheado y compras con plataformas de anuncios, o sea que mide conversiones de publicidad (inferido). Un competidor ya le pelea el SEO de marca | [Comparativa de WhatsAnalyze](https://whatsanalyze.com/what-brandon-thinks-alternative/) · [ThePrint](https://theprint.in/feature/brandon-private-chats-decodes-relationships/3092659/) |
| **Decoded: AI Chat Analyzer** (Pierre Muller) | iOS | Inglés, francés, alemán, hebreo, italiano, español y turco | Descarga gratis; lo premium se paga (corte exacto no verificado). Acepta export de WhatsApp, capturas o texto pegado | Premium US$4.99 y US$14.99 (periodos no etiquetados); anual US$29.99; 20 mensajes de chat con IA US$1.99; reporte psicológico profundo US$3.99 (App Store EE. UU., captura 27-nov-2026) | No lo declara; la etiqueta de Apple indica que recopila contenido del usuario (no vinculado) | **Sí**, por paquete de mensajes (20 por US$1.99) | Botón de compartir; formato no verificado | Psicología (leer entre líneas, pareja distante, pérdida de interés); avisa que no es consejo profesional | Sin calificaciones suficientes | Las notas de versión muestran que itera paywall (v1.4) y onboarding (v1.5). Cuentas y anuncios: no verificado | [App Store](https://apps.apple.com/us/app/decoded-chat-text-analyzer/id6759509185) |
| **Red Flag AI: Chat Analyzer** (Egor Luchin) | iOS | Inglés y ruso | Gratis: límite de 5 mensajes y prueba de 3 días. Entrada: hasta 6 capturas o texto pegado (no acepta export) | Premium US$0.99; plan de 3 meses US$1.99, que sustituyó al anual (App Store EE. UU., captura 13-nov-2026) | No lo declara; dice que no guarda chats; etiqueta de Apple: no recopila datos | No como chat; sugiere respuestas asertivas | Insights como capturas con diseño o como texto | Psicología / autoayuda: 20+ red flags (gaslighting, love bombing) | Sin calificaciones | Subtítulo con Relationship Coach y Text Check. Resto: no verificado | [App Store](https://apps.apple.com/app/id6757958823) |
| **Reliva AI Chat Analyzer** (Oguz Erdem) | iOS, iPad, Mac, Vision Pro | Inglés | Corte gratis no verificado. Entrada: capturas o una descripción en texto | Semanal US$10.00 (3 análisis al día); paquete único de 5 análisis extra US$5.00 (App Store EE. UU., captura 3-nov-2026) | Dice que no guarda datos ni capturas; la etiqueta de Apple declara contenido del usuario vinculado a ti, así que procesa en servidor (inferido) | No | No | Psicología: 8 módulos (gaslighting, celos y control, empatía…) con base en Gottman y teoría del apego; subtítulo de relación tóxica | 5.0 con 1 calificación | No verificado | [App Store](https://apps.apple.com/us/app/-/id6748850050) |
| **Chat Reflect – Chat Analysis** (desarrollador individual; copyright Tqtifnypmb) | iOS | Inglés, japonés, coreano, chino simplificado y tradicional | No verificado | Semanal US$3.99; mensual US$8.99; anual US$33.00 (App Store EE. UU., captura 29-oct-2026) | No lo declara; etiqueta de Apple: no recopila datos | Parcial: simulador de conversaciones para practicar pláticas difíciles | No | Autoayuda / psicología; se anuncia como número 1 y como consejero de bolsillo | Sin calificaciones | ASO: Red Flag y número 1 en el subtítulo; categoría Salud y fitness. Resto: no verificado | [App Store](https://apps.apple.com/app/id6670521559) |
| **WhatsAnalyse: Análisis IA** (Philipp Storz / Bottwarbytes GbR; alemana según su razón social) | iOS (y Mac con chip M1) | Español, alemán, francés, hindi, inglés, japonés, portugués, ruso y árabe | Gratis: estadísticas básicas del chat importado. Suscripción: análisis avanzado con IA y chat con IA para preguntas de seguimiento | Plus US$8.99 y Premium US$17.99 (periodo no etiquetado); tokens: 5 por US$3.99, 15 por US$11.99, 30 por US$22.99, 100 por US$79.99 (App Store Paraguay en USD, captura 27-oct-2026) | Dice que nunca guarda los chats; no aclara dónde procesa. La etiqueta de Apple declara contacto, contenido, identificadores e información sensible vinculados a la identidad | **Sí**, dentro de la suscripción | No mencionado | Coach de comunicación y reflexión personal; aclara que no reemplaza consejo profesional | Sin calificaciones. Última versión: feb-2025, parece sin mantenimiento | Ficha traducida al español (subtítulo sobre mejorar conexiones). Resto: no verificado | [App Store PY](https://apps.apple.com/py/app/whatsanalyse-ai-chat-insights/id6657985261) |
| **RelatIQ** (Kostadin Kostadinov) | iOS | Solo inglés, aunque está en la tienda de México | Corte gratis no verificado. Entrada: texto pegado; notas de voz en Pro | App Store México (15-dic-2026): Plus MX$149/mes o MX$999/año; Pro MX$299/mes o MX$1,999/año | Ambiguo: dice que analiza localmente y no guarda, pero también que su IA lee los mensajes y luego los olvida | Parcial: sugerencias de respuesta del coach y modo pareja | No mencionado | Psicología: 25+ patrones tóxicos (gaslighting, love bombing, future faking); aclara que no te dice qué hacer | Sin calificaciones (México) | La etiqueta de Apple declara ID de dispositivo para publicidad de terceros: indicio de adquisición pagada, no confirmado | [App Store MX](https://apps.apple.com/mx/app/relatiq/id6756531279) |
| **WaRecap – Chats Analyzer** (Mustafa Butun) | iOS, iPad, Mac, Vision Pro | Español + 23; la descripción en la tienda de México sigue en inglés | Gratis: app base (balance de mensajes, tiempos de respuesta, palabras, emojis, horarios). Pago: módulos de análisis y créditos de IA | App Store México (captura 4-oct-2026): módulos Ghosting, Balance y Flujo de conversación MX$89 c/u; anual con todo MX$399; créditos de IA: 50 por MX$39, 100 por MX$69, 250 por MX$119, 500 por MX$199, 1,000 por MX$349 y 2,500 por MX$599 | Dice que solo analiza en el dispositivo y que no lee ni guarda mensajes; la etiqueta de Apple declara datos de uso y de publicidad para rastreo | **Sí**: AI Coach, consume créditos | No mencionado; trae generador de chats falsos para compartir | Pareja con sospecha: el gancho pregunta si de verdad te quiere; detecta mensajes pasivo-agresivos | Sin calificaciones (México) | Gancho en forma de pregunta sobre si te quiere. Resto: no verificado | [App Store MX](https://apps.apple.com/mx/app/warecap-chats-analyzer/id6744057957) |
| **DateFlag AI** (Aquarel Labs) | iOS, iPad, Mac, Vision Pro | Inglés | Gratis: app base. Premium: análisis completo, detección de flags, score de compatibilidad y hasta 10 capturas por análisis; hay prueba gratis (duración no verificada) | Mensual US$8.99; anual US$49.99 (captura sin fecha) | No lo declara (habla de cifrado y procesamiento seguro); la etiqueta de Apple declara muchos datos vinculados (contenido, contacto, compras) | No | Guardar reportes | Psicología / bienestar emocional (gaslighting, breadcrumbing, estilos de apego) | Sin calificaciones | Tiene ficha en Product Hunt (no revisada). Resto: no verificado | [App Store](https://apps.apple.com/app/id6755314941) |
| **ChatRecap AI – Chat Analysis** (Uros Mijajlovic) | iOS, Mac, Vision Pro | Inglés (las notas dicen que agregó traducciones en la v1.6) | Corte gratis no verificado; lo premium (tono emocional, tiempos de respuesta, compatibilidad) requiere pago. Analiza WhatsApp, Instagram, Messenger, iMessage y Snapchat | Análisis premium suelto US$4.99; acceso semanal US$4.99 y US$11.99; semanales con cupo de 1/3/7 análisis a US$6.99/7.99/5.99 (App Store Uganda en USD, 15-dic-2026) | No verificado | No verificado | No verificado (gráficas y reportes interactivos) | Psicología: red flags, estilos de apego, compatibilidad; promete que dejes de adivinar | Sin calificaciones visibles; última versión ago-2025 | Se anuncia como número 1 en la ficha. Resto: no verificado | [App Store](https://apps.apple.com/ug/app/chatrecap-ai-chat-analysis/id6738325645) |
| **Aynen AI: Couple Chat Analyzer** (ZipoApps) | iOS, Mac, Vision Pro | Inglés, turco, azerí, español, portugués, francés, alemán e italiano | Corte gratis no verificado; trae publicidad. Entrada: chat exportado | Semanal US$2.99; mensual US$3.99; acceso ilimitado en muchos SKU de US$8.99 a US$49.99; descuento especial US$5.99 (App Store EE. UU., captura 27-oct-2026) | Dice que analiza en el dispositivo y sin internet; la etiqueta de Apple declara rastreo y publicidad de terceros | No | No mencionado | **Detective de infieles**: preguntas del tipo si hay alguien más, si es leal o si piensa casarse (100+ análisis) | 3.9 con 8 calificaciones (EE. UU.). Una reseña en turco: pagó para reabrir el mismo chat y no abrió | Muchos SKU de precio: indicio de pruebas de precio y descuentos. Resto: no verificado | [App Store](https://apps.apple.com/app/id6740404126) |
| **empatha** (Empatha AI LLC) | iOS | Inglés | Descarga gratis; el análisis con IA exige suscripción, compra única o créditos. Entrada: capturas | Semana US$3.99 (hay semanal con prueba de 3 días); mes US$19.99; 12 meses US$99.99 (la descripción dice US$119.99); extras: 15 preguntas Ask Empatha US$4.99 y 30 conversaciones US$9.99 (App Store EE. UU., captura 30-nov-2026) | No lo declara (habla de capturas cifradas); etiqueta de Apple: no recopila datos | **Sí**: preguntas Ask Empatha vendidas por paquete | Botón de compartir genérico | Psicología directa, sin endulzar; aclara que es entretenimiento y no terapia | 5.0 con 4 calificaciones. Una reseña de 5 estrellas la describe como sorprendentemente útil y fácil de usar | Categoría Educación. Resto: no verificado | [App Store](https://apps.apple.com/us/app/empatha/id6743860355) |
| **RelAI – Relationship Insights** (Scriptstash Limited) | iOS | Inglés + 20 (incluye español, portugués, árabe y turco) | Gratis: 3 análisis al mes. Pro: ilimitado, coach, preguntas y modo para enfriar mensajes. Premium: capturas, audio y kit de reparación | Pro US$5.99/mes o US$49.99/año; Premium US$11.99/mes o US$99.99/año (App Store EE. UU., captura 31-oct-2026) | Guarda local, pero procesa por API sin estado, o sea en servidor | **Sí** (Pro): Ask Your Relationship y Conversation Coach | No mencionado | Psicología seria: score 0–100 con Gottman, apego, comunicación no violenta y CBT; aclara que no es terapia | Sin calificaciones | Actualiza muy seguido (2 versiones en una semana). Resto: no verificado | [App Store](https://apps.apple.com/app/id6759607587) |
| **Red Flag: Cringe Chat Analyzer** (Ilkay Kisayol). Híbrido red flags + Wrapped | iOS | Inglés + 43 (incluye español y árabe) | Descarga gratis; el análisis completo, todos los scores y el Chat Wrapped completo exigen pago. Entrada: capturas, texto pegado o exports (WhatsApp, Instagram, Tinder, Hinge, Bumble…); también grupos | Semanal US$8.99; anual US$34.99; 1 análisis de chat US$1.99 (pago único); canciones con IA 3 por US$1.99 o 5 por US$2.99; película de momentos US$9.99 o 3 por US$24.99 (App Store EE. UU., captura 29-oct-2026) | No lo declara; la etiqueta de Apple declara contenido del usuario vinculado a ti | No | Tarjetas de resultado, Chat Wrapped compartible y arte, canciones y videos generados con IA | Diversión / roast: score de cringe, rizz, test del ex y medidor de toxicidad | 3.7 con 12 calificaciones (EE. UU.); sin reseñas visibles | ASO: recap, rizz y ex en el subtítulo; ranking y premios para grupos. Resto: no verificado | [App Store](https://apps.apple.com/app/id6779944411) |

### Cobertura por mercado (lo que salió al buscar fuera del inglés)

- **Portugués / Brasil:** NARYA está localizada y es la de más calificaciones de toda la muestra; ZapZipped tiene maker brasileño. Hay otra ficha en la tienda de Brasil (AI Wrapped – Chat Analysis) que no revisé.
- **Alemán:** WA Wrapped (Berlín), WhatsAnalyze (Múnich) y WhatsAnalyse (razón social alemana). Es el mercado donde hay prensa que ya probó y criticó el género.
- **Turco:** Corpus y NARYA son de empresas turcas (según su razón social); Aynen AI tiene turco y azerí, y su única reseña visible está en turco.
- **Hindi / India:** Yapd (dominio .in; menciona hindi), cobertura de ThePrint sobre What Brandon Thinks; WhatsAnalyze, WRecap, Corpus y WhatsAnalyse listan hindi.
- **Árabe:** solo como idioma listado (WRecap, Corpus, WhatsAnalyse, RelAI, WaRecap, Cringe). No encontré un producto árabe-nativo.
- **Android:** solo documenté una app (Chat Recap Statistics & Analysis, 5 mil+ descargas). El resto es iOS o web.
- **Español:** ninguno nativo. Ver sección de huecos.

### No revisados en esta ronda

Aparecieron en las búsquedas pero no los abrí, o la lectura falló. No hay datos de ellos en este documento.

| Nombre | Estado | URL |
|---|---|---|
| ChatReel: Wrapped for WhatsApp | La ficha no cargó | https://apps.apple.com/us/app/-/id6472614574 |
| Spilk (Wrapped, Chat Trends) | No abierta | https://apps.apple.com/us/app/-/id6627342798 |
| WaVibe Wrapped | No abierta | https://apps.apple.com/app/id6743984541 |
| Chat Wrapped – Message Recap (¿"ChatWrapped"?) | No abierta | https://apps.apple.com/us/app/chat-wrapped-message-recap/id6745941671 |
| Wrapp: Chat Recap | No abierta | https://apps.apple.com/us/app/-/id6745177108 |
| Red Flag AI (detect red flags) | La ficha no cargó; sí revisé la otra Red Flag AI (tabla B) | https://apps.apple.com/app/red-flag-ai-detect-red-flags/id6744955271 |
| Relationship AI: Chat Analyzer | No abierta | https://apps.apple.com/us/app/-/id6757682149 |
| AI Wrapped – Chat Analysis (tienda Brasil) | No abierta | https://apps.apple.com/br/app/id6749957753 |
| WhatsAnalyzer: Couple Chats | No abierta | https://apps.apple.com/us/app/id6744703917 |
| ChatRewind AI | No apareció en las búsquedas | no verificado |
| Clarity Chat | No apareció con ese nombre (salió Deep Conversations: Clarity, sin confirmar que sea la misma) | https://apps.apple.com/app/id6740494653 |
| Lucen, ChatVisor, SiteGPT, MosaicChats | ThePrint las nombra como herramientas parecidas; no revisadas | https://theprint.in/feature/brandon-private-chats-decodes-relationships/3092659/ |

---

## El competidor invisible: ChatGPT

**Lo que está verificado**

- La receta es pública y de tres pasos: exportas el chat (.txt o PDF), lo subes a ChatGPT y le pides que marque conductas tóxicas. Se viralizó en TikTok; A24 nombra a la cuenta de Instagram Los chicos del fondo entre las primeras en difundirla y a dos usuarias que lo probaron ([A24, 24-sep-2024](https://www.a24.com/trends/te-estan-manipulando-chatgpt-te-ayuda-detectar-red-flags-tus-chats-whatsapp-n1356343)).
- Medios de Argentina, Colombia, Costa Rica y Chile cubrieron lo mismo. Solo vi los titulares en los resultados de búsqueda, no leí las notas: [C5N](https://www.c5n.com/tecnologia/le-pidio-chat-gpt-que-analice-las-red-flags-una-conversacion-whatsapp-y-este-fue-el-impactante-resultado-n208132), [Pulzo](https://www.pulzo.com/virales/como-identificar-red-flags-su-ex-joven-uso-chatgpt-quedo-sorprendida-PP3575341), [Teletica](https://www.teletica.com/calle-7/esta-funcion-de-ia-permite-detectar-red-flags-cuando-chatea-por-whatsapp-con-su-pareja_380296), [Chilevisión](https://www.chilevision.cl/noticias/tiktoker-le-pidio-a-chat-gpt-que-analizara-chats-del-chico-que-le-gusta).
- **Funciona y es rápido.** Una periodista de Business Insider subió todo su historial con su novio (23,299 mensajes) y recibió el análisis en menos de cinco segundos, con conteos por persona y citas del chat. No reporta errores ni límites de archivo. Tampoco verificó los números que le dio ([Business Insider vía AOL, mar-2025](https://www.aol.com/let-chatgpt-analyze-chat-history-114702407.html)).
- Los dos artículos señalan lo mismo como costo: estás entregando tu conversación privada a un tercero.
- What Brandon Thinks ya se diferencia justo contra esto: personaje y humor en vez de respuesta genérica ([ThePrint](https://theprint.in/feature/brandon-private-chats-decodes-relationships/3092659/)).

**¿Por qué alguien nos pagaría en vez de hacerlo gratis ahí?**

La respuesta honesta: por "análisis con IA" a secas, no nos pagaría. ChatGPT ya lo hace bien para quien sabe usarlo. Lo que ChatGPT no da:

1. **Formato compartible.** ChatGPT regresa texto. No hay slides, ni tarjetas 9:16, ni nada que subas a Stories. En el género Wrapped, lo compartible es el producto (todas las fichas de la tabla A lo ponen al frente).
2. **Números que se pueden defender.** Nuestras stats salen del archivo, calculadas, no redactadas por un modelo. El antecedente pesa: a WA Wrapped la prensa la tumbó por mostrar cifras que un export no puede contener. Que ChatGPT se equivoque al contar en chats largos es **no verificado en esta ronda**: hay que probarlo con tres chats propios (corto, ~20 mil y ~100 mil mensajes) antes de usarlo como argumento de venta.
3. **Privacidad.** El Wrapped corre en el navegador y no sube nada. Para el reporte Pro, copiar a WhatsAnalyze: anonimizar antes de mandar a la IA y decir exactamente qué sale del dispositivo.
4. **Reporte ya armado.** La mayoría no sabe qué preguntar. Ocho patrones con evidencia, fortalezas y riesgos es el prompt ya hecho, con estructura repetible.
5. **Ritual de pareja o de amigos.** El Wrapped se ve y se presume entre dos; ChatGPT es consulta a solas.

**Lo que no pude verificar:** límites de tamaño de archivo y de mensajes en el plan gratis de ChatGPT, y qué tanto falla con exports grandes o .zip de iPhone. La fricción de exportar el chat es la misma para ellos y para nosotros; su ventaja es que la app ya está instalada.

---

## Mapa de precios (normalizado)

| Modelo | Rango encontrado | Ejemplos (fuente: tablas A y B) |
|---|---|---|
| Suscripción semanal | US$2.99–11.99; lo más común US$3.99–5.99 | Aynen 2.99 · Corpus 3.49 · Chat Reflect 3.99 · empatha 3.99 · WhatStats 4.99 · WRecap 4.99 · WhatsWrapped 5.99 · Cringe 8.99 · Reliva 10.00 · ChatRecap 4.99–11.99 · WA Wrapped ~€6 · NARYA R$14.90 |
| Suscripción mensual | US$3.99–19.99 · €9.99–29.99 · MX$149–299 | Aynen 3.99 · RelAI 5.99 y 11.99 · DateFlag 8.99 · Chat Reflect 8.99 · WhatsWrapped 17.99 · empatha 19.99 · WhatsAnalyze €9.99 (Ultra €29.99) · Brandon €26.99 · RelatIQ MX$149 y MX$299 · NARYA R$23.99 |
| Suscripción anual | US$12.99–99.99 · MX$399–1,999 | Corpus 12.99 · WRecap 14.99 · Decoded 29.99 · Chat Reflect 33.00 · Cringe 34.99 · DateFlag 49.99 · WhatsWrapped 49.99 · RelAI 49.99 y 99.99 · empatha 99.99 · WaRecap MX$399 · RelatIQ MX$999 y MX$1,999 · NARYA R$129.90 |
| Pago único por análisis o reporte | US$1.99–4.99 · €5–7.99 · MX$89 · tope €44.99 | Cringe 1.99 · Decoded reporte 3.99 · ChatRecap 4.99 · Reliva 5 análisis por 5.00 · WaRecap módulo MX$89 · WhatsAnalyze PDF €7.99 (y €5 el análisis completo en 2025) · Brandon Ultimate €44.99 |
| Desbloqueo de por vida | US$14.99–44.99 | WhatStats 14.99 · Corpus 44.99 |
| IA por paquete | US$1.99–4.99 por 15–20 mensajes · créditos MX$39–599 | Decoded 20 mensajes por 1.99 · empatha 15 preguntas por 4.99 · WaRecap créditos · WhatsAnalyse tokens 3.99–79.99 · NARYA monedas R$4.90–19.90 |

---

## 1. Los 5 patrones que se repiten en los que más venden

Aviso: "los que más venden" no se puede medir con fuentes públicas. Estos patrones salen de los que muestran tracción (NARYA, WA Wrapped, WhatsAnalyze, Brandon) y se repiten en el resto.

1. **Producto: probadita gratis y corte a media experiencia.** Te enseñan lo suficiente para engancharte y cobran justo cuando ya viste tu chat adentro: WA Wrapped daba la mitad del primer Wrapped, NARYA tres historias, Brandon entre una quinta y una cuarta parte del reporte, WhatsAnalyze uno o dos elementos por sección, WhatStats el primer chat. El corte funciona para cobrar, pero es también la queja número uno en reseñas (NARYA, WhatStats).
2. **Paywall: la suscripción semanal es el default.** 12 de las 20 apps de iOS documentadas tienen plan semanal, casi siempre entre US$3.99 y US$5.99, con un anual barato al lado para que la semana se vea cara. El pago único aparece como extra (un análisis suelto, un reporte, un paquete), no como oferta principal. La excepción que cobra caro por pieza es Brandon.
3. **Precio: la IA se cobra aparte.** Mensajes, preguntas, créditos, tokens o monedas: Decoded, empatha, WaRecap, WhatsAnalyse, NARYA y Yapd venden la IA por consumo; WhatsAnalyze y Brandon la meten en la suscripción con tope diario (10, 30 o 100 al día). Nadie regala IA ilimitada.
4. **Promesa: privacidad en la primera línea, aunque no siempre se sostiene.** Casi todos dicen que el chat se queda en tu teléfono. Varias fichas se contradicen con su propia etiqueta de privacidad (Corpus, WRecap, Aynen, WaRecap) y Yapd con su FAQ. La promesa ya es requisito de entrada; lo escaso es poder comprobarla (WhatsAnalyze publica su código y explica qué manda a la nube).
5. **Marketing: palabra clave en el nombre + momento de TikTok + relanzamiento anual.** Los nombres son listas de keywords (Wrapped, Recap, Red Flag, Chat Analyzer, número 1). El único salto a #1 documentado (WA Wrapped) vino de una tendencia de TikTok con gancho de curiosidad y miedo, no de anuncios verificados. WA Wrapped, NARYA y WhatsAnalyze ponen el año en el nombre o en la función (Wrapped 2025, Wrapped 2026) y relanzan con él. En web, WhatsAnalyze gana con SEO: una página por cada pregunta que la gente busca.

## 2. Huecos que nadie cubre

| Hipótesis | Veredicto | Evidencia |
|---|---|---|
| Web sin instalar nada | **Refutada a medias.** No está vacío, pero está poco poblado | Hay 3 web confirmados (WhatsAnalyze, Yapd, What Brandon Thinks) contra 20 apps de iOS y 1 de Android. Ninguno de los 3 es español-nativo |
| Español nativo LatAm / España | **Validada.** Es el hueco más claro | Lo que existe son traducciones: WhatsAnalyze (uno de 11 idiomas), WhatsAnalyse (ficha traducida, sin actualizar desde feb-2025), WaRecap (lista español pero su descripción en la tienda de México está en inglés) y RelatIQ (en la tienda de México, solo inglés). Ninguno muestra tono, ejemplos o precios pensados para México o LatAm en web |
| Pago único | **Validada con asterisco.** Es raro como oferta principal | Sueltos que sí existen: WhatStats Pro US$14.99, Corpus de por vida US$44.99, Cringe US$1.99 por chat, Decoded US$3.99 por reporte, ChatRecap US$4.99, WaRecap MX$89 por módulo, PDF de WhatsAnalyze €7.99, reportes de Brandon. El asterisco: WhatsAnalyze dejó el pago único de €5 y se fue a €9.99/mes. No sé por qué (no verificado), pero es la señal de que el pago único solo no les alcanzó |
| Reporte serio + recap viral en el mismo producto | **Refutada a medias.** Ya lo intentan cuatro | NARYA (Wrapped + coach, y es la de más tracción: la combinación tiene demanda), Red Flag: Cringe (red flags + Chat Wrapped), WhatsAnalyze (Wrapped + analizador con IA + coach) y Yapd (wrap + ensayo Encore). Ninguno lo hace en español ni con un reporte que cite evidencia del chat patrón por patrón |
| Privacidad con procesamiento en el navegador | **Refutada como diferenciador único.** | Yapd y WhatsAnalyze ya procesan en el navegador y casi todas las apps dicen procesar en el dispositivo. El hueco real es la privacidad **comprobable y sin letra chiquita**: decir qué se queda y qué se va a la IA, y no contradecirse |

**Huecos adicionales que salieron de la evidencia**

- **Números confiables como promesa explícita.** El caso WA Wrapped dejó prensa negativa sobre cifras inventadas. Nadie vende "todo lo que ves sale de tu archivo, y te enseñamos de dónde".
- **Android sin tienda.** Solo documenté una app Android con 5 mil+ descargas. La web cubre a ese usuario sin pasar por Google Play. (Qué tan grande es ese público en nuestros países: no investigado aquí.)
- **Sin suscripción tramposa.** Las reseñas castigan no poder cancelar y los paywalls no avisados. Un pase de 7 días que no se renueva solo ataca esa queja de frente.
- **Tono.** El género se divide en diversión (Wrapped) y psicología pop (red flags), con un extremo de "detective" (Aynen). Falta el punto medio en español: divertido para compartir, serio para leer a solas.

## 3. Recomendación de precio y empaquetado

**Veredicto sobre la escalera propuesta:** sí, con dos ajustes. (1) Que el Pack 3 chats incluya el Coach, para que cada escalón contenga al anterior. (2) Que el Coach de 7 días sea un pase que **no se renueva solo**, con opción de comprar otra semana.

| Escalón | Qué incluye | Por qué |
|---|---|---|
| **Wrapped gratis** | Todos los slides, sin cuenta, tarjetas 9:16, Pattern Score y 3 patrones | Yapd ya da 20+ slides gratis sin cuenta; dar menos es perder. A NARYA la castigan por enseñar solo 3 historias |
| **Pro (1 chat)** | Reporte completo: 8 patrones con evidencia, fortalezas y riesgos, 3 preguntas a la IA | Pago único es el hueco validado. Las 3 preguntas son la probadita del Coach |
| **Pro + Coach 7 días** ("más popular") | Pro + preguntas a la IA por una semana, con tope diario | Es el equivalente a la "semana premium" que domina el mercado, pero sin renovación. Tope sugerido: 20–30 al día (Brandon da 30; WhatsAnalyze Pro, 10) |
| **Pack 3 chats** (ancla) | 3 reportes Pro + Coach 7 días | Sube el ticket y hace ver barato el escalón de en medio. Caso de uso: comparar pareja, ex y mejor amiga |

**Precios propuestos**

| Región | Pro (1 chat) | Pro + Coach 7 días (más popular) | Pack 3 chats (ancla) | Coach 7 días extra |
|---|---|---|---|---|
| México (MXN) | **MX$149** | **MX$229** | **MX$349** | MX$99 |
| EE. UU. hispano y Canadá (USD) | **US$9.99** | **US$14.99** | **US$24.99** | US$5.99 |
| España y zona euro (EUR, IVA incluido) | **€8.99** | **€12.99** | **€21.99** | €4.99 |
| LatAm sin México (USD) | US$6.99 | US$9.99 | US$16.99 | US$3.99 |
| Brasil, cuando salga portugués (BRL) | R$24.90 | R$39.90 | R$69.90 | R$14.90 |
| Resto del mundo | Igual que USD | Igual que USD | Igual que USD | Igual que USD |

Ancla honesta para el Pack: mostrar tachado lo que costaría por separado (3 Pro + 1 Coach). En México: MX$546 contra MX$349. Es una suma real, no un descuento inventado.

**Justificación por región**

- **México.** MX$149 es el único precio de toda esta investigación con ventas reales comprobadas (las nuestras). Coincide con lo que RelatIQ cobra **al mes** por analizar texto en inglés, y queda entre el módulo suelto de WaRecap (MX$89) y su anual (MX$399). No lo movería al relanzar: el ticket promedio se sube con el escalón de MX$229, no encareciendo la entrada. El Coach a +MX$80 está en línea con los paquetes de créditos de IA de WaRecap (MX$69–119). El Pack a MX$349 se queda debajo del anual de WaRecap (MX$399) y muy lejos del anual de RelatIQ (MX$999).
- **EE. UU. hispano.** La norma del mercado es US$4.99 a la semana y los análisis sueltos van de US$1.99 a US$4.99; el desbloqueo de por vida de WhatStats cuesta US$14.99. US$9.99 por un reporte completo es el doble de una semana típica pero sin cobro recurrente, y se puede defender. US$14.99 con Coach iguala a WhatStats de por vida y cuesta menos que dos semanas de Cringe o Reliva.
- **España.** La referencia web es WhatsAnalyze: €9.99 al mes por todo (primer mes €4.99) y €7.99 por un PDF suelto. Un pago único por un chat tiene que quedar debajo del mes de WhatsAnalyze: €8.99. La prensa alemana llamó caro a un Wrapped de €6 por semana; un reporte serio aguanta más, pero no el doble.
- **LatAm sin México y resto.** Aquí la evidencia es delgada. El dato duro es propio: ya pagaron MX$149 desde Honduras, España y Canadá, que ronda US$7–9 según el tipo de cambio (no verificado aquí). Por eso US$6.99 para LatAm y US$9.99 para el resto. Brasil: NARYA cobra R$14.90 la semana y R$23.99 el mes; un reporte único a R$24.90 queda a la altura de su mensual.

**Sobre el borrador MX$179 / US$19 / €17**

- **MX$179:** razonable, pero no lo conectaría el mismo día del relanzamiento. Cambiar producto y precio a la vez impide saber qué movió la conversión. Probarlo contra MX$149 unas semanas después.
- **US$19 y €17 por un chat:** quedan de 4 a 10 veces arriba de los análisis sueltos de las apps (US$1.99–4.99), arriba del desbloqueo de por vida de WhatStats (US$14.99) y casi al doble del mes completo de WhatsAnalyze (€9.99). No los pondría como precio de entrada. Sirven como variante B del escalón Pro + Coach.
- **Evidencia en contra de mi recomendación:** Brandon cobra hasta €44.99 por su reporte más completo y tiene prensa y competidores persiguiendo su marca. Hay gente que paga caro por un reporte profundo con personalidad. No conozco su precio de entrada por país ni su conversión, así que lo tomo como razón para probar precios más altos después, no para arrancar ahí.

**Qué medir las primeras 4 semanas:** conversión de Wrapped a pago, reparto entre los tres escalones, cuánta gente con Coach de verdad hace preguntas después del día 1, reembolsos, y cuántos compradores suben un segundo chat (eso valida o mata el Pack 3; la demanda de multi-chat no tiene evidencia externa fuerte, solo que varios competidores venden paquetes de análisis).

**Pendientes fuera de esta investigación:** tipo de cambio del día, IVA en la Unión Europea (el precio al consumidor lo incluye; confirmarlo con contador o con la herramienta de impuestos de Stripe) y métodos de pago locales.

## 4. ¿El chat con IA jala?

**Cuántos lo ofrecen.** De 25 productos documentados: **8 tienen chat o preguntas a la IA sobre tu conversación** (WhatsAnalyze, What Brandon Thinks, NARYA, WaRecap, Decoded, WhatsAnalyse, empatha y RelAI), **3 tienen algo parcial** (Chat Reflect simula conversaciones; RelatIQ y Red Flag AI sugieren respuestas) y **14 no lo tienen**. En el formato Wrapped puro no lo ofrece ninguno; aparece en los híbridos y en el formato red flags.

**Cómo lo cobran.**

| Forma | Quién | Precio |
|---|---|---|
| Paquete de mensajes o preguntas | Decoded · empatha | 20 mensajes por US$1.99 · 15 preguntas por US$4.99 |
| Créditos, tokens o monedas | WaRecap · WhatsAnalyse · NARYA | MX$39–599 · US$3.99–79.99 · R$4.90–19.90 |
| Dentro de la suscripción con tope diario | WhatsAnalyze · Brandon · RelAI | 10 al día en Pro de €9.99/mes (100 en Ultra de €29.99) · 30 al día en €26.99/mes · incluido en Pro de US$5.99/mes |
| Suscripción aparte solo para el chat | NARYA (Chat VIP) | R$24.90 semanal · R$19.90 mensual · R$149.90 anual |

**¿Las reseñas lo mencionan como razón de compra?** No. En las reseñas que pude leer (NARYA, WhatStats, Aynen, empatha y la app de Android) nadie habla del chat con IA, ni a favor ni en contra. Las quejas son de paywall, cancelación y fallas. La muestra es chica: la mayoría de estas apps no tiene reseñas visibles.

**Lectura.** Del lado de la oferta hay convicción: un tercio lo vende, casi siempre como SKU aparte, y NARYA (la de más tracción) lo agregó a mitad de 2025 y le armó su propia línea de suscripciones. Del lado de la demanda no hay prueba pública. Conclusión: tratarlo como **complemento que sube el ticket, no como gancho**. Dejar 3 preguntas dentro del Pro, vender la semana de Coach como escalón de en medio y decidir con datos propios. Umbral sugerido (a ajustar): si menos de uno de cada cinco compradores elige el escalón con Coach, o si casi nadie pregunta después del primer día, se simplifica a paquetes de preguntas.

## 5. Qué copiaríamos mañana y qué evitaríamos

**Qué copiaríamos mañana**

- **De Yapd:** Wrapped completo gratis y sin cuenta, botón de demo para ver un Wrapped de ejemplo antes de exportar nada, descarga de cada tarjeta por separado más compartir el deck, y arquetipos con nombre chistoso (en español y con referencias locales).
- **De WhatsAnalyze:** anonimizar antes de mandar a la IA (nombres a Persona A/B, fuera teléfonos, correos y links) y una sección que diga en claro qué sale del dispositivo. Y su SEO: una landing por pregunta real (por qué siempre escribo primero, contador de mensajes, la misma pelea otra vez).
- **De Brandon:** enseñar el arranque del reporte Pro con datos reales del usuario antes de cobrar, selector de tipo de chat (pareja, amigos, familia, trabajo) y referidos: un reporte gratis por cada amigo que desbloquee el suyo.
- **De NARYA:** relanzar cada enero con el año en el nombre y tener versión de grupos con roles (ellos usan el dominante y el chismoso; aquí cabrían los nuestros, como el que deja en visto).
- **De Red Flag: Cringe y Decoded:** una opción barata de pago único junto a la oferta principal, y vender la IA como extra con precio propio.
- **De WhatStats:** exportar el Wrapped como video para TikTok y Reels.
- **De Red Flag AI:** que cada hallazgo del reporte se pueda compartir como imagen con diseño.
- **De los de psicología (Reliva, RelAI):** nombrar el marco en el que se basa cada patrón y dejar claro que no es terapia.

**Qué evitaríamos**

- **Datos inventados.** Mostrar una cifra que el export no puede contener fue lo que hundió a WA Wrapped en prensa. Regla: cada número del Wrapped se calcula del archivo y se puede rastrear.
- **Suscripción semanal con renovación automática y sin salida clara.** Es la queja más dura en reseñas (NARYA). También el paywall que no se avisa antes de descargar o subir el chat (WhatStats).
- **Vista gratis raquítica.** Tres historias y muro de pago genera reseñas de una estrella.
- **Promesas de privacidad que se contradicen.** Decir que el chat nunca sale del teléfono y mandar el reporte de pago a una API (Yapd), o decir que no recopilas nada con una etiqueta que declara rastreo (Corpus, WRecap, Aynen, WaRecap).
- **Tono de detective de infieles.** Aynen vende respuestas a si hay alguien más; un chat no puede probar eso y el propio género se llena de avisos de que los resultados son estimaciones.
- **Anonimato.** Sin aviso legal ni responsable visible, la prensa desconfió de WA Wrapped. Poner quién está detrás.
- **Fichas a medio traducir y precios que no cuadran.** Descripciones en inglés en la tienda de México, o precios distintos entre la descripción y la lista de compras (Corpus, WRecap, empatha).
- **Fallar después de analizar.** En WhatStats una reseña reporta que la app deja de abrir tras un análisis, y sus notas de versión hablan de acelerar los chats grandes. El Wrapped en navegador tiene que aguantar exports pesados.

---

## Datos importantes que no se pudieron verificar

1. **Precios de Yapd.** La página de créditos exige iniciar sesión con Google; solo confirmé 2 créditos de inicio sin registro.
2. **Precio de entrada de What Brandon Thinks por país**, su volumen de usuarios y su sitio oficial (lo documenté con una comparativa de un competidor y una nota de prensa).
3. **Anuncios pagados** de cualquier competidor: Meta Ad Library y TikTok Creative Center no se consultaron. Lo que hay son indicios en etiquetas de privacidad y notas de versión.
4. **Cuentas de TikTok e Instagram** de los competidores, salvo las de Yapd.
5. **Ingresos, descargas y conversión** de todos. Las calificaciones de App Store son por país y casi todas vienen de la tienda de EE. UU.
6. **Fallas de ChatGPT con exports grandes** (límites de archivo, conteos equivocados): hipótesis razonable, sin fuente. Requiere prueba propia.
7. **Por qué WhatsAnalyze dejó el pago único.** Solo está verificado el cambio.
8. **Varias apps de la lista inicial** (ChatReel, Spilk, WaVibe Wrapped, ChatWrapped, ChatRewind AI, Clarity Chat) quedaron sin revisar; ver tabla de no revisados.
9. **Tipo de cambio e IVA** usados en la recomendación de precios: no se verificaron aquí.

## Fuentes consultadas (15-dic-2026)

**Sitios y páginas de producto**
- Yapd: https://yapd.in/ · https://yapd.in/credits (redirige a inicio de sesión) · https://www.producthunt.com/products/yapd · https://www.producthunt.com/p/yapd/yapd
- WhatsAnalyze: https://whatsanalyze.com/ · https://whatsanalyze.com/subscribe/ · https://whatsanalyze.com/what-brandon-thinks-alternative/
- ZapZipped: https://www.producthunt.com/p/zapzipped/zapzipped-3

**Fichas de App Store y Google Play**
- WA Wrapped 2025: https://apps.apple.com/app/id6739847325
- WhatStats: https://apps.apple.com/app/id1481007233
- Wrappedify: https://apps.apple.com/hn/app/wrappedify-wrapped-recap/id6743635896
- WRecap: https://apps.apple.com/us/app/-/id6740490199
- WhatsWrapped: https://apps.apple.com/np/app/whatswrapped-ai-chat-analyzer/id6744784832
- Corpus: https://apps.apple.com/us/app/-/id6749516540
- NARYA (Brasil): https://apps.apple.com/BR/app/id6740577449
- WaRecap (México): https://apps.apple.com/mx/app/warecap-chats-analyzer/id6744057957
- Decoded: https://apps.apple.com/us/app/decoded-chat-text-analyzer/id6759509185
- Red Flag AI: Chat Analyzer: https://apps.apple.com/app/id6757958823
- Reliva: https://apps.apple.com/us/app/-/id6748850050
- Chat Reflect: https://apps.apple.com/app/id6670521559
- WhatsAnalyse (Paraguay): https://apps.apple.com/py/app/whatsanalyse-ai-chat-insights/id6657985261
- RelatIQ (México): https://apps.apple.com/mx/app/relatiq/id6756531279
- DateFlag AI: https://apps.apple.com/app/id6755314941
- ChatRecap AI: https://apps.apple.com/ug/app/chatrecap-ai-chat-analysis/id6738325645
- Aynen AI: https://apps.apple.com/app/id6740404126
- empatha: https://apps.apple.com/us/app/empatha/id6743860355
- RelAI: https://apps.apple.com/app/id6759607587
- Red Flag: Cringe Chat Analyzer: https://apps.apple.com/app/id6779944411
- Chat Recap Statistics & Analysis (Android): https://play.google.com/store/apps/details?id=chat.analysis.ai

**Prensa**
- Netzwelt, prueba de WA Wrapped (15-ene-2025): https://www.netzwelt.de/news/237839-whatsapp-wrapped-test.html
- GameStar, WA Wrapped (9-ene-2025): https://www.gamestar.de/artikel/whatsapp-wrapped-jahresrueckblick-falsch,3425507.html
- ThePrint, What Brandon Thinks (6-nov-2026): https://theprint.in/feature/brandon-private-chats-decodes-relationships/3092659/
- A24, ChatGPT y red flags en WhatsApp (24-sep-2024): https://www.a24.com/trends/te-estan-manipulando-chatgpt-te-ayuda-detectar-red-flags-tus-chats-whatsapp-n1356343
- Business Insider vía AOL, ChatGPT con historial de WhatsApp (mar-2025): https://www.aol.com/let-chatgpt-analyze-chat-history-114702407.html
