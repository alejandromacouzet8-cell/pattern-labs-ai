# Investigación viral — analizar chats con IA, red flags, Wrapped de WhatsApp

**Estado:** BORRADOR para aprobación de Alejandro · **Fecha de corte:** 15 dic 2026 · **Nada de esto se ha publicado ni enviado.**

## 0. Lo importante primero

1. **El formato jala solo, no la cuenta, pero es un juego de volumen.** Una cuenta chiquita (sus otros videos traen entre 25 y 650 likes) metió 200 mil likes con "subí el chat de mi ex a una IA", y otra de 7.5 mil seguidores sacó 147 mil vistas con el tutorial. Al mismo tiempo, de 14 videos del tema que TikTok agrupa en su página de búsqueda, la mitad no pasa de unas 34 mil vistas y 3 pasan del millón. Hay que publicar mucho y medir.
2. **Es contenido de "mándaselo a tu amiga" y "lo guardo para hacerlo".** En los 3 videos que pude abrir directo en TikTok, los compartidos son entre 20% y 50% de los likes y los guardados entre 13% y 33%. El gancho no es la IA: es "yo también puedo hacer esto con MI chat en un minuto".
3. **El talón de Aquiles de la categoría son los números inventados.** WA Wrapped llegó a #1 de Lifestyle en el App Store alemán y dos medios lo tronaron porque mostraba datos que no existen en un chat exportado. "Todo sale de tu chat y te enseñamos cómo lo contamos" es posición ganadora.
4. **La objeción #1 en comentarios es privacidad.** Aparece en BuzzFeed, Business Insider y TV Azteca. Hay que contestarla antes de que la pregunten: arriba en la landing, en un post fijado y en el comentario fijado.
5. **Link en bio de TikTok: verificado en fuente oficial.** Se necesita 1,000 seguidores o una Cuenta de Empresa Verificada. México y España están en la lista de mercados con verificación de empresa. Detalle en la sección 5.
6. **Ojo con el timing del producto.** La auditoría que está en `docs/research/auditoria.md` dice que hoy producción todavía no tiene el Wrapped, las landings por modo ni la privacidad en el navegador (eso es la v2). Todo lo de este plan asume la v2 en vivo. Ningún video con promesa de privacidad debe salir antes de que sea cierto en producción.

## 1. Cómo se verificó (para que sepas qué tan firme está cada dato)

- **[DIRECTO]** Abrí el video en tiktok.com el 15 dic 2026 y leí likes, comentarios, guardados y compartidos en la página. La página de un video no enseña sus vistas; la página de búsqueda de TikTok sí. Por eso las vistas vienen de esa página (filas 3, 6 y 29 a 37) o de prensa.
- **[PRENSA]** El dato viene de una nota que leí completa. La cifra es la que el medio reportó en su fecha, no la de hoy.
- **[TITULAR]** Solo vi el titular y la URL en el buscador; no leí la nota. Sirve como evidencia de cobertura, no como dato.
- Las fechas marcadas "(ID)" salen del identificador del video (los IDs de TikTok traen la fecha de subida); coincide con la fecha visible en los videos que abrí.
- Los buscadores casi no indexan métricas de TikTok. Lo que no pude confirmar dice **no verificado**.

### Qué pasó con las cifras de los antecedentes

| Antecedente | Lo que decía | Lo que encontré |
|---|---|---|
| @albajimfe | ~1.7M vistas, 143K likes | Vistas: C5N reportó más de 1.7 M en julio 2025 [PRENSA]. Likes hoy: **265.6K** [DIRECTO]; los 143K eran una foto vieja. |
| @kytylover24 | +1M vistas | Vistas **no verificadas** (ninguna nota da cifra). Likes hoy: **200K** [DIRECTO]. |
| @mimiolivan | veredicto "hay interés romántico" | Confirmado por Chilevisión (abr 2024) [PRENSA]. El usuario @mimiolivan ya no carga datos; el video del 8 abr 2024 con ese mismo tema está hoy en @mimiworkbestie: **1.1 M de vistas y 69.8K likes** [DIRECTO]. Que sea la misma cuenta renombrada es muy probable, no confirmado. |
| "Terminé con mi pareja porque ChatGPT no lo quería" | viral en inglés | Es Katie Moran (@katieemorann). Yahoo reportó más de 218 mil vistas en sep 2025 [PRENSA]: viral mediano, no de millones. Ella no subió chats, solo platicó con ChatGPT. |
| WA Wrapped Alemania | #1 Lifestyle, datos "inventados" | Confirmado por GameStar y Netzwelt (ene 2025) [PRENSA]. La crítica concreta: mostraba capturas y reenvíos, que no vienen en el archivo exportado. |
| Prompt "científico cognitivo" | "lloré, acertó en todo" | Confirmado por Maldita (abr 2025): los 3 videos más vistos suman más de 1.6 M [PRENSA]. |

## 2. Tabla de ejemplos (37)

Las filas 29 a 37 y las cifras nuevas de las filas 3 y 6 salen de la página de búsqueda de TikTok ["Usando ChatGPT para ver los red flags de WhatsApp"](https://www.tiktok.com/discover/usando-chat-gpt-para-ver-los-red-flags-de-whatsapp), que sí enseña vistas. La abrí el 15 dic 2026.

| # | Creador / cuenta | Plataforma | País / idioma | Fecha aprox. | Métricas | Hook primeros 2 s (parafraseado) | Formato | Por qué funcionó | Fuente |
|---|---|---|---|---|---|---|---|---|---|
| 1 | @albajimfe | TikTok | España / es | 14 jun 2024 | 265.6K likes · 1,986 coment. · 53.6K guardados · 133.1K compartidos [DIRECTO]. +1.7 M vistas [PRENSA, jul 2025] | Texto POV: le pide a ChatGPT que saque las red flags de una conversación de WhatsApp | 48 s, celular grabando la laptop, texto fijo, música cómica libre; el paso a paso va en la descripción | Tutorial replicable + humor con "el chaval con más red flags". Compartidos = 50% de los likes. En la descripción aclara que se pueden pedir las red flags del chat, las tuyas o las suyas | [video](https://www.tiktok.com/@albajimfe/video/7380307185168928033) · [C5N](https://www.c5n.com/tecnologia/le-pidio-chat-gpt-que-analice-las-red-flags-una-conversacion-whatsapp-y-este-fue-el-impactante-resultado-n208132) · [A24](https://www.a24.com/trends/te-estan-manipulando-chatgpt-te-ayuda-detectar-red-flags-tus-chats-whatsapp-n1356343) |
| 2 | @kytylover24 | TikTok | LatAm / es | 9 abr 2024 | 200K likes · 1,346 coment. · 26.1K guardados · 39.8K compartidos [DIRECTO]. Vistas no verificadas | Texto POV: subes a ChatGPT el chat con tu ex para ver las red flags que dejaste pasar | 20 s, celular grabando la pantalla con el prompt y el PDF del chat a la vista, audio de tendencia | "Ex" + curiosidad + se ve el prompt (copiable). Remata con honestidad: las red flags pueden ser de ella también. Cuenta chica: lo cargó el formato | [video](https://www.tiktok.com/@kytylover24/video/7356012723685117190) · [Exitosa](https://www.exitosanoticias.pe/virales/chat-gpt-nueva-forma-detectar-red-flags-tus-relaciones-viral-tiktok-n124836) · [Pulzo](https://www.pulzo.com/virales/como-identificar-red-flags-su-ex-joven-uso-chatgpt-quedo-sorprendida-PP3575341) |
| 3 | @mimiworkbestie (la prensa la citó como @mimiolivan; misma cuenta muy probable) | TikTok | España / es | 8 abr 2024 (ID) | 1.1 M vistas · 69.8K likes [DIRECTO] | Texto fijo: le pide a ChatGPT que analice sus conversaciones de WhatsApp con el chico que le gusta | Selfie a cámara con texto encima; en la descripción dice que quiere ver las red flags antes de que sea tarde | Suspenso por el veredicto (la IA habló de conexión sólida e indicios de interés romántico) y una confesión con la que cualquiera se identifica: a una misma le cuesta verlas | [video](https://www.tiktok.com/@mimiworkbestie/video/7355420384268766496) · [Chilevisión](https://www.chilevision.cl/noticias/tendencias/tiktoker-le-pidio-a-chat-gpt-que-analizara-chats-del-chico-que-le-gusta-resultado-la-dejo-en-shock/amp/) |
| 4 | @celiaespaña | TikTok | España / es | sep 2024 (nota) | No verificado | No descrito. (Inferido) probó el truco y enseñó lo que salió | Prueba + resultado | Hallazgos cotidianos y reconocibles: respuestas lentas, cambios de plan, poca conexión | [A24](https://www.a24.com/trends/te-estan-manipulando-chatgpt-te-ayuda-detectar-red-flags-tus-chats-whatsapp-n1356343) [PRENSA] |
| 5 | "Los chicos del fondo" | Instagram | es | 2024 | No verificado | No descrito | Publicación explicando el truco | A24 la señala entre las primeras cuentas en difundirlo: las cuentas de humor/relaciones son las que riegan el formato | [A24](https://www.a24.com/trends/te-estan-manipulando-chatgpt-te-ayuda-detectar-red-flags-tus-chats-whatsapp-n1356343) [PRENSA] |
| 6 | @dianahuamant | TikTok | LatAm / es | 28 oct 2024 (ID) | 147.6K vistas · 3,205 likes · 47 coment. [DIRECTO]. Cuenta de 7.5 mil seguidores | Texto: analizando una conversación de WhatsApp con ChatGPT; el título promete el tutorial y cierra con "úsalo sabiamente" | Tutorial a cámara desde el coche | Cuenta chiquita con 147 mil vistas: otra prueba de que el formato carga. El "úsalo sabiamente" funciona como guiño y como aviso | [video](https://www.tiktok.com/@dianahuamant/video/7430917685455654149) |
| 7 | @alexweitzman (TextsFromMyEx) | TikTok | EE. UU. / en | 26 jul 2023 | 92.9K likes · 1,741 coment. · 30.6K guardados · 32.9K compartidos [DIRECTO]. +700 mil vistas [PRENSA, ago 2023] | Se pregunta por qué sigue soltera y decide que una IA analice los mensajes con su ex | 45 s, fundadora a cámara + resultados | Un número compartible (37% de compatibilidad), pide que la etiqueten y usen su hashtag, y contesta en comentarios las dudas de privacidad | [video](https://www.tiktok.com/@alexweitzman/video/7260270066212670766) · [BuzzFeed](https://www.buzzfeed.com/meganeliscomb/ai-texts-with-ex-tiktok) |
| 8 | @katieemorann | TikTok | EE. UU. / en | 27 abr 2025 (ID) | +218 mil vistas [PRENSA, sep 2025] | No descrito. (Inferido) confiesa que cortó con su novio después de platicarlo con ChatGPT | Confesión a cámara | Titular que divide opiniones; comentarios con historias propias. No subió chats | [Yahoo vía AOL](https://www.aol.com/lifestyle/she-asked-chatgpt-relationship-advice-090010864.html) · [YourTango](https://www.yourtango.com/node/385734) |
| 9 | Prompt del "científico cognitivo" (varias cuentas) | TikTok | España / es | abr 2025 | Top 3 videos: +1.6 M vistas sumadas [PRENSA] | Pídele a ChatGPT un análisis brutalmente honesto de tu personalidad y tus puntos ciegos | Prompt para copiar (captura, descripción o DM) | Copiar y pegar + curiosidad sobre uno mismo. Los comentarios de "lloré" hacen de prueba social. Psicólogos consultados advierten de diagnósticos equivocados | [Maldita](https://maldita.es/malditatecnologia/20250425/prompt-tiktok-traumas-chatgpt-ia-riesgos/) |
| 10 | @mimiworkbestie (misma creadora del #3) | TikTok | España / es | s/f | No verificado | Les habla a quienes usan ChatGPT diario: pregúntale qué sabe de ti que tú no | Prompt de una línea | Fácil de replicar. En comentarios unos lo comparan con un horóscopo y a otros "les pegó" | [El Universal](https://www.eluniversal.com.mx/tendencias/tiktoker-revela-secreto-en-chatgpt-responde-verdades-ocultas-sobre-uno-mismo/) [PRENSA] |
| 11 | "Red Flag Analyst" (GPT dentro de ChatGPT) | TikTok | México / es | nov 2024 | "Cientos de videos", sin cifra [PRENSA] | La función de IA que encuentra red flags en una conversación | Tutorial | Herramienta con nombre = buscable. La nota avisa que solo lee texto y que compartir chats expone datos | [TV Azteca](https://www.tvazteca.com/azteca7/azteca-7/la-funcion-la-ia-que-detecta-las-red-flags-en-una-conversacion) |
| 12 | WA Wrapped (Tenacity Labs UG) | TikTok → App Store | Alemania / de | ene 2025 | #1 Lifestyle en App Store [PRENSA]. Sin cifras de vistas | La tendencia jugaba con el miedo a que tu crush viera cuántas capturas le tomaste al chat | Slides tipo Wrapped, cobro semanal de unos 6 € | Justo después de Spotify Wrapped + miedo/curiosidad. Luego el rebote: en las pruebas de Netzwelt las capturas y reenvíos no cuadraban y no cambiaban | [GameStar](https://www.gamestar.de/artikel/whatsapp-wrapped-jahresrueckblick-falsch,3425507.html) · [Netzwelt](https://www.netzwelt.de/news/237839-whatsapp-wrapped-test.html) |
| 13 | Tendencia "Yo y ChatGPT" | TikTok | Global / en | dic 2024 | Un video con 12.4 M vistas y +2 M likes [PRENSA] | Montajes cariñosos o de broma de "yo y ChatGPT" | Meme / montaje | Clima cultural: la gente ya trata a la IA como confidente | [nss magazine](https://www.nssmag.com/en/lifestyle/39202/gen-z-tik-tok-trend-chat-gpt) |
| 14 | Ensayo en Business Insider | Prensa | en (país no indicado) | mar 2025 | n/a | Dejó que ChatGPT analizara 23,299 mensajes de WhatsApp con su novio | Ensayo en primera persona (la idea la sacó de un Reel) | Números concretos: él hizo 4,541 preguntas, ella 2,175. La autora admite que le preocupó la privacidad | [BI vía AOL](https://www.aol.com/let-chatgpt-analyze-chat-history-114702407.html) [PRENSA] |
| 15 | Yapd | Product Hunt | en | 2026 | Sin cifras | Wrapped para WhatsApp, privado y con IA | Web, 20+ slides, arquetipos, capa de pago con ensayo de IA | Mismo terreno que Pattern Labs: dice procesar en el navegador y vende identidad con arquetipos | [Product Hunt](https://www.producthunt.com/p/yapd/yapd) (lo que dice el creador, sin verificar) |
| 16 | Teletica | Prensa | Costa Rica / es | mar 2025 | n/a | Función de IA para detectar red flags al chatear con tu pareja | Nota | La tendencia ya es tema de televisión abierta en LatAm | [Teletica](https://www.teletica.com/calle-7/esta-funcion-de-ia-permite-detectar-red-flags-cuando-chatea-por-whatsapp-con-su-pareja_380296) [TITULAR] |
| 17 | NPR | Prensa | EE. UU. / en | ago 2025 | n/a | Una periodista usa ChatGPT como consejero de pareja | Reportaje | Cobertura de medio grande | [NPR](https://www.npr.org/2025/08/05/nx-s1-5490447/ai-chatgpt-couples-therapy-advice) [TITULAR] |
| 18 | Futurism | Prensa | EE. UU. / en | s/f | n/a | ChatGPT, matrimonios y divorcios | Reportaje crítico | El ángulo de riesgo también da clics; hay que estar del lado responsable | [Futurism](https://futurism.com/chatgpt-marriages-divorces) [TITULAR] |
| 19 | Bustle | Prensa | EE. UU. / en | s/f | n/a | "No eres tú, es la IA": rupturas influidas por ChatGPT | Reportaje | Igual que el anterior | [Bustle](https://www.bustle.com/wellness/ai-chatgpt-impact-on-relationships-causing-breakups) [TITULAR] |
| 20 | El Imparcial | Prensa | México / es | 22 may 2025 | n/a | Le pide ayuda a ChatGPT para ensayar cómo terminar con su pareja | Nota viral | Prensa mexicana recoge estos videos seguido | [El Imparcial](https://www.elimparcial.com/locurioso/2025/05/22/la-ia-lo-manipulo-le-pide-ayuda-a-chatgpt-para-practicar-como-terminar-con-su-pareja/) [TITULAR] |
| 21 | Peru21 | Prensa | Perú / es | s/f | n/a | Joven le pide ayuda a ChatGPT para cortar y sale mal | Nota viral | Misma familia de historias | [Peru21](https://peru21.pe/virales/joven-pide-ayuda-chatgpt-para-terminar-con-su-pareja-y-todo-termina-mal/) [TITULAR] |
| 22 | Panamericana | Prensa | Perú / es | s/f | n/a | ChatGPT como nuevo "terapeuta del amor" | Nota | Evidencia de público femenino joven | [Panamericana](https://panamericana.pe/internacionales/431930-chatgpt-nuevo-terapeuta-amor-chicas-consultan-ia-relacion-amorosa-futuro) [TITULAR] |
| 23 | Rolling Stone Brasil | Prensa | Brasil / pt | s/f | n/a | Tendencia que exhibe a quienes usan IA para justificar su mal comportamiento | Nota | Contratendencia: sirve para no caer del lado equivocado | [Rolling Stone](https://rollingstone.com.br/entretenimento/as-pessoas-usam-ia-para-justificar-mau-comportamento-esta-tendencia-do-tiktok-as-expoe/) [TITULAR] |
| 24 | Entrepreneur | Prensa | EE. UU. / en | s/f | n/a | La IA de Apple resume un mensaje de ruptura y se hace viral | Nota | "Una IA leyó mis mensajes" da nota aunque sea de rebote | [Entrepreneur](https://entrepreneur.com/industrial-news/apple-intelligence-ai-summarizes-breakup-texts-goes-viral/481181) [TITULAR] |
| 25 | Syfy Wire | Prensa | EE. UU. / en | 2023 | n/a | Texts From My Ex: una IA analiza tus relaciones | Nota | Segunda fuente del caso 7 | [Syfy](https://www.syfy.com/syfy-wire/texts-from-my-ex-lets-ai-analyze-your-romantic-relationships) [TITULAR] |
| 26 | Cybernews | Prensa | en | s/f | n/a | Experimento: una IA explica por qué mi ex me ghosteó | Reseña de app | Formato "lo probé por ti" | [Cybernews](https://cybernews.com/editorial/ai-dating-app-amori/) [TITULAR] |
| 27 | Búsquedas dentro de TikTok | TikTok | es / en / pt / tr | 2024–2026 | Sin volumen (TikTok solo genera la página) | Existen páginas de búsqueda para "red flags conversación de WhatsApp ChatGPT", "prompt para analizar conversaciones", "cómo hacer que ChatGPT analice una conversación", "is messages wrapped safe", "whatwrapped" | Páginas "discover" | La gente lo busca dentro de TikTok, incluida la duda de si es seguro. Hay que decir esas palabras en voz y texto | [ej. 1](https://www.tiktok.com/discover/usando-chat-gpt-para-ver-los-red-flags-de-whatsapp) · [ej. 2](https://www.tiktok.com/discover/prompt-para-analizar-conversaciones) · [ej. 3](https://www.tiktok.com/discover/is-messages-wrapped-safe) (solo URL; no se deja leer) |
| 28 | "ChatGPT Wrapped 2026" | TikTok | en | 4 dic 2026 | No medido | Un video muestra su Wrapped de ChatGPT con un tipo de personalidad | Wrapped + arquetipo | Este diciembre el "Wrapped con arquetipo" ya anda circulando; lo vi en la columna de sugeridos | Observado en tiktok.com el 15 dic 2026, sin URL guardada: **no verificado** |
| 29 | @chunix2 | TikTok | es | 14 sep 2024 (ID) | 2.4 M vistas · 203.2K likes [DIRECTO] | "¿Sabías que…?": si copias una conversación de WhatsApp y la pegas en ChatGPT, te busca las red flags | Persona a cámara con el truco escrito encima; descripción de dos palabras | Tip de una sola frase, cero producción. Es el video más visto que sí va con nuestro tono | [video](https://www.tiktok.com/@chunix2/video/7414499071219502341) |
| 30 | @_natabc | TikTok | es | 19 jul 2025 (ID) | 4.4 M vistas · 147.5K likes [DIRECTO] | "¿Quién necesita un detective si tienes ChatGPT?" | Storytime de una infidelidad descubierta revisando el historial | El más visto de la página es justo el ángulo de "cachar al infiel". **Pattern Labs no va por ahí**; lo dejamos fuera a propósito aunque cueste alcance | [video](https://www.tiktok.com/@_natabc/video/7528845012285541688) |
| 31 | @jacobowong | TikTok | México (probable) / es | 29 sep 2024 (ID) | 149.8K vistas · 10.6K likes [DIRECTO] | Pregunta: ¿ChatGPT te puede decir las red flags de tu pareja? | Clip de podcast | La pregunta como título jala conversación | [video](https://www.tiktok.com/@jacobowong/video/7419870703580695813) |
| 32 | @stephanobrooke | TikTok | es | 5 ago 2026 (ID) | 110.6K vistas · 1,885 likes [DIRECTO] | Texto: "ChatGPT analizó mi WhatsApp" | A cámara, al aire libre | La tendencia sigue viva en 2026 | [video](https://www.tiktok.com/@stephanobrooke/video/7670383070863822098) |
| 33 | @amonia.oficial | TikTok | México / es | 9 abr 2024 (ID) | 35K vistas · 296 likes [DIRECTO] | Reacciona a la tendencia y pide aprender a relacionarse mejor | Opinión a cámara | Las cuentas de opinión se suben al tema al día siguiente del viral | [video](https://www.tiktok.com/@amonia.oficial/video/7355973243750108422) |
| 34 | @omaremprendeoficial | TikTok | es | 27 feb 2026 (ID) | 33.4K vistas · 337 likes [DIRECTO] | "Ponle esto a ChatGPT para saber si tu pareja te engaña" | Prompt a cámara | Otro ejemplo del ángulo que no usamos | [video](https://www.tiktok.com/@omaremprendeoficial/video/7611428895761403158) |
| 35 | @chikiinews | TikTok | México / es | 30 sep 2024 (ID) | 7.5K vistas · 182 likes [DIRECTO] | ChatGPT te puede decir las red flags de una persona | Nota rápida de cuenta de noticias | Hasta cuentas de noticias lo retoman; sin gancho personal no levanta | [video](https://www.tiktok.com/@chikiinews/video/7420524130296024326) |
| 36 | @pixelshop.cl | TikTok | Chile (probable) / es | 18 oct 2024 (ID) | 3.9K vistas · 130 likes [DIRECTO] | Tip: pídele a ChatGPT las red flags de tus conversaciones | Tip a cámara | Aclara que no sustituye ir al psicólogo: el aviso responsable no estorba | [video](https://www.tiktok.com/@pixelshop.cl/video/7426924712397180165) |
| 37 | TRT Español | TikTok | es | 24 nov 2024 (ID) | 2.5K vistas · 57 likes [DIRECTO] | ¿Puede ChatGPT ser tu "doctor corazón"? | Explicador de medio | Un medio plantea la duda de privacidad; en formato noticia casi no se ve | [video](https://www.tiktok.com/@trtespanol/video/7440951771612171527) |

**Datos calculados por mí**
- Compartidos ÷ likes y guardados ÷ likes, con las cifras [DIRECTO]: #1 → 0.50 y 0.20 · #2 → 0.20 y 0.13 · #7 → 0.35 y 0.33.
- En esa página de búsqueda hay 14 videos del tema (quité dos de estafas). Sus vistas van de 1.8 mil a 4.4 millones: la mediana es de unas 34 mil y 3 pasan del millón. Es un juego de volumen: la mayoría de los intentos se queda abajo y unos pocos se disparan.

## 3. Los 4 formatos ganadores (con 3 hooks cada uno)

Regla para todos: la app enseña **datos y patrones**, no veredictos. Nada de "te dice si te engaña".

### Formato 1 — Ex con red flags ("¿quién la regó?")
Evidencia: #1, #2, #7. El remate que mejor cae es el honesto: "también salieron las mías".
- **1A.** "Le pasé el chat con mi ex a una IA para ver quién la regó. No fue quien yo creía."
- **1B.** "POV: por fin ves en números las red flags que dejaste pasar."
- **1C.** "Yo juraba que yo era la que más buscaba. Los datos dicen otra cosa."

### Formato 2 — ¿Le gusto o no?
Evidencia: #3 y las búsquedas de #27. Se promete "señales", nunca certeza.
- **2A.** "¿Le gustas o solo es amable? Mira lo que hace, no lo que dice."
- **2B.** "Yo contesto en 2 minutos. Él, en 4 horas. Ok, ya entendí."
- **2C.** "Antes de volver a escribirle, checa quién empieza siempre la conversación."

### Formato 3 — Mi Wrapped de relación
Evidencia: #12, #15, #28. Diciembre es la ventana.
- **3A.** "Spotify ya te dio tu Wrapped. Este es el de tu relación."
- **3B.** "Nuestro 2026 en WhatsApp, en 6 slides. La tercera me dolió."
- **3C.** "Etiqueta al que nunca contesta: ya salió el Wrapped del grupo."

### Formato 4 — La IA me dijo algo que nadie me había dicho
Evidencia: #9, #10, #14. Lo que pega es que se sienta personal, con evidencia del propio chat.
- **4A.** "Leyó 2 años de mi chat y me dijo algo que ninguna amiga se había atrevido."
- **4B.** "Le pregunté a mi propio chat por qué siempre peleamos por lo mismo."
- **4C.** "Pensé que yo era la intensa. Mi chat opina distinto."

### Patrones de producción que se repiten en los videos que sí vi
- Duran entre 20 y 48 segundos.
- El texto del hook se queda fijo todo el video.
- Los dos virales en español están grabados con el celular apuntando a la laptop, no con grabación de pantalla limpia. Se ve casero y creíble. Vale la pena probar las dos versiones.
- El "cómo se hace" va en la descripción o se alcanza a leer en pantalla.
- Audio: pista cómica libre de derechos (#1) o audio de tendencia (#2).
- El "¿sabías que…?" con el truco escrito encima y una persona a cámara (#29, 2.4 M de vistas) funciona sin enseñar ni la pantalla. Vale como quinta variación de hook para cualquier formato: "¿Sabías que tu chat de WhatsApp tiene su propio Wrapped?".
- Lo más visto de todo (#30, 4.4 M) es el ángulo de detective de infidelidades. Ese alcance se deja pasar a propósito.

## 4. Competidores: qué hacen en TikTok/IG

**Honestidad primero:** no pude abrir sus perfiles ni sus videos (TikTok bloquea a los lectores automáticos y las páginas de búsqueda piden sesión). Frecuencia de publicación y hooks exactos de WhatsWrapped, Decoded y Yapd quedan **no verificados**. Esto es lo que sí está documentado:

| Competidor | Qué es | Qué le funcionó (documentado) | Qué le salió mal / hueco | Fuente |
|---|---|---|---|---|
| WA Wrapped (Alemania) | App de iPhone, Wrapped del chat, cobro por semana | Subirse a la ola de Spotify Wrapped + un hook de miedo/curiosidad sobre las capturas | Prensa alemana demostró que parte de los números no podían salir del chat. La app no trae aviso legal y de la empresa hay poca información pública. Netzwelt terminó recomendando una alternativa web de pago único que solo muestra datos reales | [GameStar](https://www.gamestar.de/artikel/whatsapp-wrapped-jahresrueckblick-falsch,3425507.html) · [Netzwelt](https://www.netzwelt.de/news/237839-whatsapp-wrapped-test.html) |
| TextsFromMyEx (EE. UU.) | Web + app de Mac, compatibilidad con tu ex | Video de la fundadora contando su caso, un porcentaje fácil de presumir, hashtag propio y pedir que la etiqueten, contestar dudas de privacidad en comentarios | Comentarios preocupados por subir mensajes y fotos; la reseña notó resultados fuera de lugar | [BuzzFeed](https://www.buzzfeed.com/meganeliscomb/ai-texts-with-ex-tiktok) · [video](https://www.tiktok.com/@alexweitzman/video/7260270066212670766) |
| Yapd | Web, Wrapped de WhatsApp | Posicionamiento "privado": dice procesar en el navegador; arquetipos; capa de pago con ensayo de IA | Sin cifras de uso; lanzamiento chico en Product Hunt | [Product Hunt](https://www.producthunt.com/p/yapd/yapd) |
| WhatsWrapped, Decoded, ChatRecap, ChatRewind, WaRecap, Spilk, Red Flag Scanner y más de 10 parecidas | Apps de iPhone, casi todas en inglés | No verificado | El buscador devuelve una lista larga de apps casi iguales: categoría saturada en iOS y en inglés. No vi ninguna herramienta web en español en esos resultados | [WhatsWrapped](https://apps.apple.com/np/app/whatswrapped-ai-chat-analyzer/id6744784832) · [Decoded](https://apps.apple.com/us/app/decoded-chat-text-analyzer/id6759509185) (solo fichas, no leídas) |

**Dónde queda Pattern Labs:** web sin instalar, pago único, español primero, números que sí existen en el chat y privacidad explicada. Es la combinación que la prensa alemana echó de menos.

**Auditoría manual de 20 minutos (para Alejandro, con sesión iniciada):** busca en TikTok "whatsapp wrapped", "whatswrapped", "chat wrapped" y "analizar chat ia". De cada cuenta de marca anota: (1) texto del hook de sus 5 videos más vistos, (2) videos por semana en el último mes, (3) qué tiene fijado, (4) cómo piden el clic, (5) las 3 objeciones más repetidas en comentarios. Con eso se llena lo que aquí quedó sin verificar.

## 5. TikTok: enlace en bio, comentarios y límites del perfil

| Tema | Qué dice la fuente oficial | Estado |
|---|---|---|
| Link de sitio web en el perfil | Disponible con **al menos 1,000 seguidores** o con una **Cuenta de Empresa Verificada**. Ruta: Perfil → Editar perfil → Enlaces → Agregar | **Verificado** (15 dic 2026): [Centro de Ayuda de TikTok](https://www.tiktok.com/support/faq_detail?id=7581821550328896012) |
| Tipo de link | TikTok pide links directos. Su navegador interno limita las cadenas de redirecciones y puede pedir abrir en el navegador del teléfono. Ya no acepta links que abran otras apps sociales | **Verificado**, misma página |
| Verificación de empresa | Abierta a cuentas de cualquier tipo y tamaño; es opcional. México y España aparecen en la lista de mercados. La cuenta verificada puede poner link de destino en videos o en el perfil, además de analítica y captura de leads por mensajes | **Verificado**: [TikTok for Business](https://ads.tiktok.com/help/article?aid=10001428) (actualizado jun 2026) · [sobre el registro](https://ads.tiktok.com/help/article/about-business-registration?lang=en) |
| Documentos para verificar | Se pide un documento aceptable para verificar el negocio "como organización". La página no lista documentos por país ni dice si una persona física puede | **Parcial**: [documentos](https://ads.tiktok.com/resources/help/article/acceptable-documents-for-business-verification?lang=en) (actualizado ago 2026). Qué papel piden en México: **no verificado**, se ve dentro de la app |
| Cuenta personal con menos de 1,000 | No hay link | **Verificado** por la regla de arriba |
| Cuenta de empresa y música | Los blogs dicen que las cuentas de empresa solo usan la biblioteca comercial | **No verificado** en fuente oficial ([Stan](https://stan.store/blog/tiktok-link-bio-requirements-2026-guide/), terceros) |
| Fijar un comentario | Las páginas oficiales de Comentarios y de Administrar comentarios no hablan de fijar, y buscar "pin comment" en el Centro de Ayuda no da resultados | **No verificado** en fuente oficial. Práctica conocida: mantener presionado el comentario → Fijar |
| Links en comentarios | Los blogs dicen que no son clicables | **No verificado** en fuente oficial |
| Filtros de comentarios | Se pueden filtrar todos, por palabras clave o los ofensivos, y borrar hasta 100 de golpe | **Verificado**: [Administrar comentarios](https://www.tiktok.com/support/faq_detail?id=7636676985892739605) · [Comentarios](https://www.tiktok.com/support/faq_detail?id=7650867623608982036) |
| Nombre visible (nickname) | Máximo **30 caracteres**; se puede cambiar una vez cada 7 días | **Verificado**: [Centro de Ayuda](https://www.tiktok.com/support/faq_detail?id=7581821550014388748) |
| Bio | Máximo **80 caracteres** | **Verificado**: [Centro de Ayuda](https://www.tiktok.com/support/faq_detail?id=7096681482017692162) |
| Analítica | Solo se genera para videos subidos después de activarla; puede tardar 1 a 2 días en actualizar; casi todo se muestra en UTC | **Verificado**: [Centro de Ayuda](https://www.tiktok.com/support/faq_detail?id=7581827173913467448) |
| Consejos oficiales de crecimiento | Contestar comentarios, revisar analítica, subir seguido, probar videos de más de un minuto, usar TikTok Studio, colaborar con creadores parecidos (Dúo, Pegar) | **Verificado**: [Cómo hacer crecer tu audiencia](https://www.tiktok.com/support/faq_detail?id=7581821548806560267) |

**Qué significa para @patternlabsai (cero seguidores):**
1. El nombre que pediste, "Pattern Labs AI · Analiza tu chat", tiene 33 caracteres y **no cabe**. Usa "Pattern Labs · Analiza tu chat" (30 exactos). Decide antes de guardar: solo se cambia cada 7 días.
2. Para tener link desde el día 1 hay que pasar a Cuenta de Empresa y pedir la verificación. Si no la aprueban, no hay link hasta los 1,000.
3. El link tiene que ser directo a patternlabsai.com con sus UTM. Nada de Linktree ni acortadores.
4. Activa la analítica antes del primer video y lee los resultados a las 24–48 horas.

## 6. Oportunidades SEO (español, con variantes de España)

Sin herramienta de volumen: **todo el volumen está sin verificar**. Lo que sí vi: al buscar "analizar chat de whatsapp con ia red flags pareja" salen notas de prensa (Teletica, A24, C5N, Exitosa) y fichas de apps de iPhone en inglés; no apareció ninguna herramienta web en español.

| # | Búsqueda | Intención | Página que la ataca |
|---|---|---|---|
| 1 | analizar chat de whatsapp con ia | Usar una herramienta | Home |
| 2 | analizar conversación de whatsapp gratis | Usar una herramienta | Home |
| 3 | whatsapp wrapped / whatsapp wrapped 2026 | Hacerlo ya (estacional) | `/wrapped` (nueva) |
| 4 | cómo hacer el wrapped de whatsapp | Aprender | Guía con ejemplo → `/wrapped` |
| 5 | cómo exportar chat de whatsapp iphone / android | Aprender (el paso donde más gente se pierde) | `/guia/exportar-chat-whatsapp` (nueva) |
| 6 | cómo saber si le gusto por whatsapp | Resolver una duda | `/crush` + artículo |
| 7 | señales de que le gustas por chat | Resolver una duda | `/crush` |
| 8 | cómo saber si mi pareja me manipula por whatsapp | Preocupación seria | Artículo cuidadoso con recursos de ayuda → `/pareja`. Sin diagnóstico |
| 9 | red flags en una conversación de whatsapp | Aprender | Artículo → `/ex` |
| 10 | chatgpt analizar chat de whatsapp red flags | Comparar | `/vs-chatgpt` (nueva): privacidad y números reales |
| 11 | prompt para analizar conversaciones de whatsapp | Hacerlo uno mismo | `/vs-chatgpt`: da el prompt y la alternativa privada |
| 12 | es seguro subir mi chat de whatsapp a chatgpt | Miedo / privacidad | `/privacidad` (nueva) |
| 13 | quién escribe más en whatsapp / estadísticas de chat | Curiosidad | `/amistad` |
| 14 | estadísticas de grupo de whatsapp | Curiosidad | `/grupo` |
| 15 | test de compatibilidad de pareja por whatsapp | Estacional (San Valentín) | `/pareja` o `/san-valentin` (nueva) |
| 16 | por qué terminó mi relación / quién tuvo la culpa | Emocional | `/ex` |
| 17 | tarda en contestar whatsapp qué significa | Resolver una duda | Artículo → `/crush` |
| 18 | (España) cómo saber si le gusto a un chico por whatsapp | Resolver una duda | `/crush` con versión es-ES |
| 19 | (España) me deja en visto qué significa / un tío pasa de mí por whatsapp | Resolver una duda | Artículo es-ES → `/crush` |
| 20 | (España) exportar chat whatsapp móvil | Aprender | `/guia/exportar-chat-whatsapp` con "móvil" en el texto |
| 21 | wa wrapped es fiable / whatswrapped opiniones | Comparar | `/comparativa` (nueva): "solo números que existen en tu chat" |

Las mismas frases sirven dentro de TikTok: dilas en voz y ponlas en el texto y la descripción.

## 7. Hallazgos que cambian decisiones de producto o de landing

1. **Enseña cómo se calcula cada número.** Un "¿cómo lo contamos?" en cada slide y cero estadísticas que no salgan del archivo. Es la vacuna contra lo que le pasó a WA Wrapped.
2. **Privacidad arriba, no al fondo.** Una línea en el primer pantallazo y la misma en el comentario fijado y en un post fijado. Hoy producción no cumple esa promesa (ver auditoría), así que primero la v2 y luego el mensaje.
3. **"Las mías, las suyas, las de los dos."** La descripción del video #1 y el remate del #2 apuntan a lo mismo: la gente quiere ver su parte. Un selector así en el reporte y la frase "a veces fuiste tú" en `/ex` van con el tono de autoconocimiento.
4. **La exportación del chat es el producto de entrada.** Los videos más guardados son tutoriales. La guía de exportar, por sistema operativo y en 20 segundos, debe ser el primer paso del flujo y además un video fijo.
5. **La landing tiene que aguantar el navegador interno de TikTok y un link directo.** TikTok abre el link en su propio navegador y la auditoría ya vio que ahí se pierde el progreso al volver de WhatsApp. Hace falta detectar ese navegador y ofrecer "abrir en tu navegador". Y como al inicio puede no haber link, el dominio debe verse y decirse en cada video y en cada tarjeta compartida.
6. **La tarjeta compartida es el motor.** Con compartidos de 20% a 50% de los likes en este nicho, la imagen 9:16 con marca de agua es el canal. Conviene que lleve un hashtag propio (propuesta: #MiWrappedDeChat) y que la app invite a etiquetar a @patternlabsai.
7. **Un número fácil de presumir.** A TextsFromMyEx le funcionó un porcentaje. El Pattern Score y el arquetipo cumplen ese papel: deben ser la slide que más se antoje compartir.

## 8. Lo que no pude verificar

- Vistas actuales de los videos #1, #2, #7 y #8 (TikTok no las enseña en la página del video; solo las vi en la página de búsqueda, donde esos no aparecieron).
- Métricas de @celiaespaña, del video del prompt de @mimiworkbestie (#10) y de "Los chicos del fondo".
- Que @mimiolivan y @mimiworkbestie sean la misma cuenta (muy probable por fecha, tema y nombre; no confirmado).
- País de @kytylover24, @dianahuamant, @chunix2, @_natabc y @stephanobrooke.
- Cuentas, frecuencia y hooks de WhatsWrapped, Decoded, Yapd y demás en TikTok/IG.
- Volumen de búsqueda de todas las keywords.
- Qué documento pide TikTok en México para verificar la empresa y si acepta persona física.
- Que las cuentas de empresa pierdan la música de tendencia, y cómo se fija un comentario (no está en el Centro de Ayuda).
- Las notas marcadas [TITULAR]: no las leí.
