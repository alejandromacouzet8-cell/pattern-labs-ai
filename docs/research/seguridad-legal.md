# Investigación: seguridad del usuario, privacidad/legal y navegadores in-app

- **Fecha de consulta:** 15 de diciembre de 2026. Todas las fechas "verif." de este documento son de 2026.
- **Método:** se priorizaron fuentes oficiales (gobiernos, la organización que opera cada línea, texto legal, documentación de la plataforma). La URL va junto a cada dato. Todo está parafraseado.
- **Frescura:** la herramienta de lectura devolvió, en muchos casos, copias almacenadas de las páginas (casi todas del 1 al 15-dic-2026). Cuando la copia es más vieja se indica ("copia del …").
- **Sitios que bloquean la lectura automática:** `gob.mx`, `gob.pe`, `chileatiende.gob.cl`, `gob.cl` y `faq.whatsapp.com` (este último sí se pudo leer con navegador). Para México y Perú la verificación es **indirecta**: título y URL oficiales que devuelve el buscador + otra fuente oficial que sí abrió. Se marca caso por caso.
- **Convención de estado:** `[OK]` = confirmado en fuente oficial que se pudo leer · `[INDIRECTO]` = confirmado por título/URL oficial + segunda fuente · `[COMUNIDAD]` = solo fuentes no oficiales (parsers, foros, prensa) · `[NO VERIFICADO]` = no se pudo confirmar; **no mostrar al usuario** hasta confirmarlo.
- **Esto no es asesoría legal.** Al final de la sección B hay una lista de lo que debe revisar un abogado (México y España).
- No se modificó ningún otro archivo. Único comando git ejecutado: un `git status` de solo lectura, por error, sin commits ni cambios.

---

## Resumen ejecutivo (10 puntos)

1. **Recursos de ayuda: 12 países cubiertos, con huecos reales.** España, EE. UU., Colombia, Argentina, Chile y Brasil tienen los tres recursos confirmados en fuente oficial. México y Perú quedan con verificación indirecta porque sus portales bloquean la lectura automática (en México, la Red Nacional de Refugios sí se confirmó directo). Canadá no tiene línea nacional de violencia (hay directorio por provincia). **Honduras no tiene línea de crisis emocional verificada; Guatemala y Ecuador tienen datos incompletos** (ver A.15). El JSON trae un campo `verified` para que el código no muestre lo dudoso.
2. **México cambió de línea de violencia:** hoy la línea federal es la **Línea de las Mujeres 079, opción 1** (opera desde mayo de 2025, 24/7); la **Línea de la Vida 800 911 2000** sigue vigente para crisis emocional, y la **Red Nacional de Refugios 800 822 4460** sigue vigente y ya tiene WhatsApp.
3. **Las líneas de violencia son casi todas "para mujeres"** (079, 016, 144, 155, 180, 1455). La pantalla debe ofrecer siempre emergencias + apoyo emocional para cualquier persona y no asumir género.
4. **México, datos personales:** rige la **nueva LFPDPPP (DOF 20-mar-2025)**; la autoridad ya no es el INAI sino la **Secretaría Anticorrupción y Buen Gobierno**. El aviso debe listar los datos tratados **señalando los sensibles**, separar finalidades que requieren consentimiento, y el **simplificado** (web) debe traer identidad, datos, finalidades y opciones para limitar uso + liga al integral. Los datos sensibles exigen consentimiento **expreso y por escrito** (casilla/firma electrónica).
5. **RGPD sí aplica si se vende a España** (precios por país, idioma, clientes allá). El usuario queda cubierto por la exención doméstica, **pero la app no**: Pattern Labs es responsable del tratamiento. El punto débil es el **tercero del chat** (no consiente) y las **categorías especiales**; se mitiga con seudonimización en el navegador, muestra mínima, cero almacenamiento y una sección pública "si alguien subió un chat donde apareces". Probable obligación de **representante en la UE (art. 27)**: revisar con abogado.
6. **Banner de cookies: no hace falta** mientras solo haya Vercel Web Analytics (sin cookies, hash que se descarta a las 24 h) y almacenamiento local funcional. Sí hay que **informarlo** en el aviso/política. En cuanto se instale un pixel (Meta, TikTok, GA) el banner con consentimiento previo se vuelve obligatorio para la UE.
7. **Consumo:** en México, precio total con impuestos visible, datos de contacto y domicilio antes de comprar, publicidad veraz y cláusulas que no pueden renunciar derechos ni mandar a tribunales extranjeros (LFPC arts. 7 Bis, 76 Bis, 90). En la UE, para no deber el desistimiento de 14 días hay que recabar **consentimiento expreso de ejecución inmediata + reconocimiento de que se pierde el derecho + confirmación por correo** (Directiva 2011/83, arts. 8.7 y 16).
8. **Stripe prohíbe en México** los servicios psíquicos y de adivinación, los investigadores privados y la telemedicina, además de cualquier negocio que facilite violar la privacidad de terceros. El copy no puede sonar a adivinación ("descubre si te va a dejar"), espionaje ("revisa el chat de tu pareja") ni terapia/diagnóstico.
9. **Anuncios:** Meta prohíbe afirmar o insinuar atributos personales del espectador, incluida la salud mental ("¿La ansiedad por tu ex no te deja dormir?" no pasa); TikTok prohíbe resultados exagerados/garantizados, antes-y-después engañosos, exige etiquetar contenido generado con IA y prohíbe exponer o humillar a personas identificables. Usar siempre chats ficticios, sin nombres ni teléfonos reales.
10. **Navegadores in-app:** `navigator.share` **no existe en WebView de Android** (sí en iOS); el selector de archivos en Android depende de que la app anfitriona lo implemente; `x-safari-https://` funcionaba desde iOS 17 pero hay reportes de 2026 de que Instagram ya lo intercepta. Conclusión: detectar el in-app browser y ofrecer "Abrir en el navegador" con instrucciones manuales como plan seguro. **WhatsApp cambió el flujo de exportación en iPhone** (ahora ofrece "con todo / con seleccionados / sin archivos") y **ya permite exportar desde WhatsApp Web/Windows/Mac**.

---

## A) Recursos de ayuda por país

### A.0 Reglas de uso de estos datos

- Mostrar solo entradas con `verified: true` y `phone` no nulo. Si falta alguno de los tres recursos, mostrar emergencias + el directorio internacional.
- Elegir país por: (1) selección explícita del usuario, (2) país del navegador/IP como sugerencia editable. Nunca inferirlo del contenido del chat.
- Volver a verificar cada trimestre y guardar la fecha en pantalla ("revisado en diciembre de 2026"). Los números de gobierno cambian con las administraciones (México y Argentina cambiaron en 2024–2025).
- "Gratuita" y el horario solo se muestran si están verificados.

### A.1 México

- **Emergencias: 911.** `[INDIRECTO]` La página federal (`gob.mx/911`) bloquea lectura automática; confirmado en páginas de gobiernos estatales que listan "911 Emergencias". Fuentes: https://www.yucatan.gob.mx/saladeprensa/ver_nota.php?id=11367 · https://www.morelos.gob.mx/codigo-violeta · verif. 15-dic.
- **Crisis emocional: Línea de la Vida — 800 911 2000.** 24 horas, 365 días; gratuita y confidencial; opera la Comisión Nacional de Salud Mental y Adicciones (Conasama); atiende salud mental, consumo de sustancias, intervención en crisis y riesgo suicida. Correo: `lalineadelavida@salud.gob.mx`. `[INDIRECTO]` Fuentes: guía del IMSS con el número, horario y gratuidad https://www.imss.gob.mx/sites/all/statics/salud/mental/GuiaAutoayuda.pdf · OPS (operador y 24/365) https://www.paho.org/es/noticias/18-6-2024-celebran-25-anos-linea-vida · página oficial (no abrió, título "La Línea de la Vida, te escucha") https://www.gob.mx/conasama/articulos/linea-de-la-vida-800-911-2000 · verif. 15-dic.
  - WhatsApp o chat de la Línea de la Vida: **no verificado**.
- **Violencia de género: Línea de las Mujeres — 079, opción 1.** 24 horas, 7 días; orientación jurídica, apoyo psicológico y acompañamiento; puede enlazar al 911; opera a nivel nacional desde el 1-may-2025 (Secretaría de las Mujeres). Gratuita y confidencial según la Secretaría, citada por prensa. `[INDIRECTO]` Fuentes: comunicado oficial (no abrió; el título incluye "079, opción 1") https://www.gob.mx/mujeres/prensa/si-vives-violencia-de-genero-no-estas-sola-llama-a-la-linea-de-las-mujeres-079-opcion-1-y-recibe-acompanamiento-integral?idiom=es · horario 24/7 en comunicado del Gobierno de Yucatán (3-jul-2026) https://www.yucatan.gob.mx/saladeprensa/ver_nota.php?id=11367 · gratuidad, confidencialidad y fecha de inicio (prensa, 24-sep-2026) https://www.publimetro.com.mx/noticias/2026/09/24/como-funcionara-la-linea-de-las-mujeres-079-desde-tiktok-aqui-te-explicamos/ · uso vigente al 10-dic-2026 (prensa) https://www.cronica.com.mx/nacional/2026/12/10/gobierno-lanza-aqui-no-estas-sola-red-de-apoyo-para-mujeres-victimas-de-violencia/ · verif. 15-dic.
- **Violencia / refugios: Red Nacional de Refugios, A.C. — 800 822 4460.** Lada nacional gratuita; atención 24 horas, 365 días; CDMX: 55 5674 9695 y 55 5243 6432; correo `apoyointegral.rnr@gmail.com`; **WhatsApp 55 6473 3004** (enlace `wa.me/5564733004` en su sitio). Atiende a mujeres y a sus hijas e hijos. `[OK]` Fuente (sitio propio, "última actualización agosto 2026"): https://rednacionalderefugios.org.mx/linea-de-ayuda/ · verif. 15-dic (leído en vivo).
  - El enlace de WhatsApp del sitio no lleva el prefijo 52; al construir el `wa.me` usar `525564733004` y probarlo antes de publicar.

### A.2 España

- **Emergencias: 112.** `[OK]` La página del 024 remite al 112 ante riesgo vital inminente. Fuente: https://www.sanidad.gob.es/linea024/home.htm · verif. 14-dic.
- **Crisis emocional: 024 — Línea de atención a la conducta suicida** (Ministerio de Sanidad). 24 horas, 365 días; gratuita y confidencial. Chat (lo opera Cruz Roja): https://www2.cruzroja.es/web/cruzroja/chat-linea024 · Lengua de signos: https://linea024.svisual.org/ `[OK]` Fuente: https://www.sanidad.gob.es/linea024/home.htm · verif. 14-dic.
- **Violencia de género: 016** (Ministerio de Igualdad, Delegación del Gobierno contra la Violencia de Género). Información y apoyo psicosocial 24 h todos los días; asesoría jurídica de 8:00 a 22:00; gratuito y confidencial; atiende en 53 idiomas. **WhatsApp 600 000 016** · correo `016-online@igualdad.gob.es` · chat en https://violenciagenero.igualdad.gob.es/informacion-3/recursos/telefono016/ · las emergencias se derivan al 112. `[OK]` Fuente (nota oficial del 1-abr-2026): https://www.lamoncloa.gob.es/serviciosdeprensa/notasprensa/igualdad/paginas/2026/telefono-016-que-es.aspx · verif. 14-dic.
  - Dato de seguridad que conviene mostrar: la llamada no sale en la factura, pero sí puede quedar en el registro de llamadas del teléfono (misma fuente).

### A.3 Estados Unidos (con opciones en español)

- **Emergencias: 911.** `[OK]` Fuente: https://www.thehotline.org/ (remite al 911 ante peligro inmediato) · verif. 14-dic.
- **Crisis emocional: 988 Suicide & Crisis Lifeline / Línea 988 de Prevención del Suicidio y Crisis.** 24/7/365, gratis y confidencial. **Español:** llamar al 988 y oprimir 2; por texto, escribir al 988 y responder "Ayuda"; chat en español https://chat.988lifeline.org/?lang=es · intérprete para 240+ idiomas solo por voz. `[OK]` Fuentes: https://988lifeline.org/es/ · https://988lifeline.org/faq/calling-the-988-lifeline/faq-is-the-988-lifeline-available-in-other-languages-for-non-english-speakers/ · verif. 14–15-dic.
- **Violencia doméstica: National Domestic Violence Hotline / Línea Directa Nacional contra la Violencia Doméstica — 1-800-799-7233 (SAFE).** 24/7/365, gratis y confidencial; texto: enviar START al 88788; chat en vivo en el sitio; videoteléfono para personas sordas 855-812-1001. Sitio en español: https://espanol.thehotline.org/ `[OK]` Fuentes: https://www.thehotline.org/ · https://espanol.thehotline.org/ · verif. 14–15-dic.
  - Opción de español dentro de la llamada (tecla): **no verificado**; el sitio en español existe y da el mismo número.

### A.4 Colombia

- **Emergencias: 123** (línea única nacional; gratuita, 24 h todos los días). `[OK]` Fuente (Policía Nacional, 12-mar-2023): https://www.policia.gov.co/noticia/policia-nacional-sensibiliza-comunidad-sobre-uso-las-lineas-emergencia-123-155 · verif. 14-dic.
- **Crisis emocional: Línea 106** (orientación en salud mental, Ministerio de Salud). Gratuita, confidencial, 24/7; primeros auxilios psicológicos e intervención en crisis. Además existen líneas territoriales por departamento. `[OK]` Fuente: https://minsalud.gov.co/salud/publica/salud-mental/Paginas/linea-106.aspx · verif. 14-dic.
- **Violencia de género: Línea 155.** Orientación jurídica y primeros auxilios psicológicos a víctimas de violencias basadas en género; gratuita, 24 h, cobertura nacional. `[OK]` Fuentes: documento de la Policía (ago-2025) https://www.policia.gov.co/sites/default/files/2025-08/linea-155-orientacion-a-personas-victimas-de-violencias-basadas-en-genero.pdf · https://www.policia.gov.co/contenido/linea-155-orientacion-mujeres-victimas · verif. 14–15-dic.

### A.5 Argentina

- **Emergencias: 911** (Central de Emergencias Nacional). SAME 107 para ambulancia en CABA y parte de la provincia de Buenos Aires. `[OK]` Fuente: https://www.argentina.gob.ar/tema/emergencias · verif. 14-dic.
- **Crisis emocional: Línea Nacional de Orientación y Apoyo en la Urgencia de Salud Mental — 0800 999 0091.** 24 h, 365 días; gratuita y confidencial; puede activar emergencias. `[OK]` Fuente (modificada el 10-sep-2026): https://www.argentina.gob.ar/dispositivo-0800 · verif. 15-dic.
  - Alternativa ONG: **Centro de Asistencia al Suicida, línea 135** (gratuita desde CABA y Gran Buenos Aires) y **(011) 5275-1135** desde todo el país. `[OK]` número: https://www.asistenciaalsuicida.org.ar/ · verif. 14-dic. Horario: **no verificado en el sitio del CAS** (Befrienders indica todos los días de 8:00 a 2:00: https://befrienders.org/pt-br/find-support-now/centro-de-asistencia-al-suicida). El 135 también figura en la lista oficial de emergencias de argentina.gob.ar.
- **Violencia de género: Línea 144** (hoy bajo el Ministerio de Justicia). 24 h, 365 días, gratuita. **WhatsApp +54 9 11 2771-6463**; app "Línea 144"; videollamada para personas sordas. `[OK]` Fuente (modificada el 2-jun-2026): https://argentina.gob.ar/linea-144 · verif. 14-dic.

### A.6 Chile

- **Emergencias: 133 Carabineros · 131 SAMU (ambulancia) · 134 PDI · 132 Bomberos.** `[OK]` Fuente (Ministerio de Salud): https://degreyd.minsal.cl/informacion-esencial/ · verif. 15-dic.
- **Crisis emocional: *4141 — Línea Prevención del Suicidio** (Ministerio de Salud). 24 h, todos los días; gratuita; se marca desde celulares; atiende un psicólogo. Salud Responde: 600 360 7777. `[OK]` Fuentes: https://www.crececontigo.gob.cl/noticias/no-estas-solo-no-estas-sola-ministerio-de-salud-tiene-disponible-el-fono-4141-linea-prevencion-del-suicidio/ · https://diprece.minsal.cl/prevencion-del-suicidio/ · verif. 14–15-dic.
- **Violencia de género: Fono 1455 — SernamEG Te Orienta.** Todos los días, incluidos festivos, de 8:00 a 24:00. **WhatsApp +56 9 9700 7000**, mismo horario. `[OK]` Fuente: https://www.sernameg.gob.cl/sernameg-te-orienta/ · verif. 15-dic.
  - **Discrepancia:** la página de ACNUR Chile dice lunes a viernes de 8:00 a 24:00 y que es gratuito y confidencial (https://help.unhcr.org/chile/violencia-contra-la-mujer-y-poblacion-lgtbiq/). Se toma el horario del sitio oficial de SernamEG; conviene confirmarlo por teléfono.
  - Fuera de ese horario o en urgencia: **149 Fono Familia de Carabineros**, 24 h (misma fuente SernamEG).

### A.7 Perú

- **Emergencias: 105 Policía Nacional · 106 SAMU · 116 Bomberos.** `[INDIRECTO]` `gob.pe` bloquea lectura automática; números confirmados en un directorio del MIMP: https://www.mimp.gob.pe/intranet/ogrh/Directorio_telefonico_en_casos_de_emergencias.pdf (copia sin fecha) · página oficial (no abrió): https://www.gob.pe/547-telefonos-de-emergencia · verif. 15-dic.
- **Crisis emocional: Línea 113 Salud, opción 5** (Ministerio de Salud). Orientación y apoyo psicológico las 24 h; gratuito. `[INDIRECTO]` Fuentes: agencia estatal Andina (13-ene-2026) https://andina.pe/agencia/noticia-dia-contra-depresion-linea-113-del-minsa-brinda-apoyo-psicologico-gratuito-1059079.aspx · títulos oficiales en gob.pe (no abrieron): https://www.gob.pe/institucion/minsa/noticias/1332478-minsa-recuerda-que-la-linea-113-brinda-orientacion-y-apoyo-psicologico-gratuito-las-24-horas · https://www.gob.pe/555-recibir-informacion-y-orientacion-en-salud · verif. 15-dic.
- **Violencia familiar y sexual: Línea 100** (Ministerio de la Mujer y Poblaciones Vulnerables). Gratuita, confidencial, 24 h. `[INDIRECTO]` Fuente (título oficial; no abrió): https://www.gob.pe/institucion/mimp/noticias/1244703-mimp-recuerda-que-la-linea-100-brinda-atencion-gratuita-y-confidencial-las-24-horas · ficha del servicio: https://www.gob.pe/481-ayuda-contra-la-violencia-familiar-y-sexual-linea-100 · verif. 15-dic.
  - **Chat 100:** existe como servicio (hay protocolo oficial), pero su URL y horario actuales están **no verificados**. No enlazar todavía.

### A.8 Brasil

- **Emergencias: 190 Polícia Militar · 192 SAMU · 193 Bombeiros.** Llamadas gratuitas. `[OK]` Fuente (Anatel): https://www.gov.br/anatel/pt-br/regulado/numeracao/codigos-nacionais/servicos-de-utilidade-publica-e-de-emergencia · copia del 27-oct.
- **Crisis emocional: CVV — Centro de Valorização da Vida — 188.** 24 horas, llamada sin costo. Chat: https://cvv.org.br/chat/ · correo: https://cvv.org.br/e-mail/ (horarios de chat: **no verificado**). `[OK]` Fuente: https://cvv.org.br/ · verif. 15-dic.
- **Violencia contra la mujer: Ligue 180 — Central de Atendimento à Mulher.** 24 horas, todos los días, gratuito. **WhatsApp (61) 9610-0180** · correo `central180@mulheres.gov.br` · en emergencia, 190. `[OK]` Fuente: https://www.gov.br/mulheres/pt-br/ligue180 · verif. 8-dic.

### A.9 Honduras

- **Emergencias: 911** (Sistema Nacional de Emergencias). `[INDIRECTO]` El sitio oficial https://www.911.gob.hn/ aparece en el buscador pero no se pudo abrir; el 911 figura en el encabezado del sitio de la Policía Nacional (https://policianacional.gob.hn/linea-114/) · verif. 15-dic.
- **Crisis emocional: no hay línea nacional verificada.** `[NO VERIFICADO]` La prensa reporta que el 911 recibe unas 170 llamadas diarias de apoyo psicológico (El Heraldo, 16-oct-2025: https://www.elheraldo.hn/honduras/al-menos-170-llamadas-diarias-recibe-911-por-apoyo-psicologico-2025-DF27774403), pero no encontré una página oficial que describa el servicio, su horario o cómo pedirlo. La OPS documenta acciones de prevención en 2026 sin publicar un número (https://www.paho.org/es/noticias/10-8-2026-fortalecer-redes-apoyo-para-salvar-vidas-honduras-impulsa-acciones-para-prevenir). **En pantalla: mostrar 911 + directorio internacional.**
- **Violencia doméstica: Línea 114** (Policía Nacional / Secretaría de Seguridad). Atención 24/7 a mujeres y menores víctimas de violencia; creada en 2005, integrada al 911 en 2015 y relanzada en enero de 2024. `[OK]` Fuente (reportaje oficial, oct-2024): https://policianacional.gob.hn/linea-114/ · verif. 15-dic (leído en vivo). Gratuidad: **no verificado**.

### A.10 Guatemala

- **Emergencias: 110 Policía Nacional Civil · 122 Bomberos Voluntarios · 123 Bomberos Municipales.** `[OK]` Fuentes: ACNUR Guatemala https://help.unhcr.org/guatemala/violencia-de-genero/donde-buscar-ayuda-si-estoy-sufriendo-violencia/ (copia del 10-dic) · el Ministerio de Gobernación cita el 110 como canal oficial de la PNC (13-dic-2026): https://mingob.gob.gt/refuerzan-presencia-policial-en-el-territorio-nacional-por-las-fiestas-de-fin-de-ano/ · verif. 15-dic.
- **Crisis emocional: 1582 "Te Escucha" (proyecto ALMA, FUNDEGUA; no gubernamental).** `[NO VERIFICADO]` Horario con fuentes que se contradicen: prensa dice lunes a viernes 7:00–19:00, gratuito, con WhatsApp 3007-1582 (https://emisorasunidas.com/tendencias/2026/09/09/apoyo-psicologico-inmediato-en-guatemala/); Find A Helpline lo lista 24/7 (https://findahelpline.com/countries/gt/topics/suicidal-thoughts). No encontré sitio propio del operador. **En pantalla: mostrar 110 + directorio internacional hasta confirmar.**
- **Violencia contra la mujer: 1572** (Ministerio Público, línea exclusiva para mujeres víctimas de violencia). `[OK]` número y propósito: https://www.mp.gob.gt/contactanos/ · verif. 15-dic. Horario y gratuidad: **no verificado** (la página no los indica).

### A.11 Ecuador

- **Emergencias: 911** (ECU 911, línea única). `[OK]` Fuente: https://www.ecu911.gob.ec/en-el-pais-el-ecu-911-coordino-la-atencion-de-65-138-emergencias-de-violencia-intrafamiliar-en-2025/ · verif. 15-dic.
- **Crisis emocional: Línea 171, opción 6** (Ministerio de Salud Pública). Existe página oficial vigente del servicio (https://www.salud.gob.ec/linea-171-opcion-6/, con material de 2026), pero el detalle está en imágenes. Horario: **no verificado**; el único dato oficial legible es de enero de 2023 (todos los días, incluidos feriados, de 7:00 a 20:00: https://www.salud.gob.ec/a-traves-de-la-linea-171-msp-ofrece-atencion-en-salud-mental/). `[OK]` número · `[NO VERIFICADO]` horario · verif. 14–15-dic.
- **Violencia: 911 si hay peligro; para denunciar, 1800 DELITO (1800 335486)** y denuncia en línea de la Fiscalía. `[OK]` Fuente: https://www.fiscalia.gob.ec/denuncia-en-linea-de-violencia-basada-en-genero/ · verif. 15-dic. No encontré una línea nacional de orientación (tipo 016/144) verificada; hay líneas locales (Pichincha 166, Cuenca) reportadas por prensa, no verificadas.

### A.12 Canadá

- **Emergencias: 911.** `[OK]` Fuente: https://www.canada.ca/en/women-gender-equality/gender-based-violence/get-help-now.html · copia del 6-dic (página modificada el 15-abr-2026).
- **Crisis emocional: 9-8-8 Suicide Crisis Helpline.** Llamada o texto al 988; 24/7/365; inglés y francés (intérprete si se pide); llamar es gratis. `[OK]` Fuente: https://988.ca/get-help/what-to-expect · verif. 15-dic.
- **Violencia: no existe una línea nacional única.** El Gobierno de Canadá publica las líneas de crisis por provincia y territorio en la misma página (https://www.canada.ca/en/women-gender-equality/gender-based-violence/get-help-now.html); refugios: https://sheltersafe.ca/ (Women's Shelters Canada; no es una línea). Líneas nacionales específicas: Hope for Wellness (pueblos indígenas) 1-855-242-3310, 24/7. `[OK]` · verif. 6–15-dic.

### A.13 Otros países (directorios internacionales)

- **Crisis emocional: Find A Helpline** (ThroughLine) — https://findahelpline.com/ · gratuito; relaciones con líneas en más de 175 países que verifican sus datos directamente; socio clave de la Asociación Internacional para la Prevención del Suicidio. `[OK]` Fuentes: https://findahelpline.com/ · la IASP remite a este directorio: https://www.iasp.info/crisis-centres-helplines/ · verif. 15-dic.
- **Violencia: Lila.help** (Global Network of Women's Shelters, con apoyo técnico de ONU Mujeres) — https://lila.help/ · líneas y refugios verificados en 90+ países (dato de 2022). `[OK]` Fuente: https://www.unwomen.org/en/news-stories/feature-story/2022/04/new-global-directory-offers-a-lifeline-of-support-for-women-and-girls-who-experience-violence-1 · verif. 14-dic.
- Alternativa: NO MORE Global Directory (servicios de violencia doméstica y sexual en 200+ países, revisado trimestralmente): https://nomore.org/ourwork/no-more-global-directory/ · la URL directa del directorio está **no verificada**.
- Ojo: Find A Helpline lista el 125 (Cruz Roja) como emergencias de Guatemala y un horario del 1582 distinto al de la prensa; sirve como respaldo, no sustituye la verificación propia por país.

### A.14 JSON listo para pegar

- Campos pedidos: `name`, `phone`, `hours`, `url`, `note`. Agregué `verified` (booleano) y, donde aporta, un arreglo opcional `extra` con la misma forma. `phone` es lo que se marca; las opciones de menú van en `note`.
- `hours: null` o `phone: null` = dato no verificado o inexistente: no mostrar ese renglón.

```json
{
  "_meta": { "verifiedOn": "2026-12-15", "source": "docs/research/seguridad-legal.md" },
  "MX": {
    "emergency": { "name": "Emergencias", "phone": "911", "hours": "24/7", "url": null, "note": "", "verified": true },
    "crisis": { "name": "Línea de la Vida", "phone": "800 911 2000", "hours": "24/7", "url": "https://www.gob.mx/conasama/articulos/linea-de-la-vida-800-911-2000", "note": "Gratuita y confidencial. Salud mental, adicciones y crisis.", "verified": true },
    "violence": { "name": "Línea de las Mujeres", "phone": "079", "hours": "24/7", "url": "https://www.gob.mx/mujeres/prensa/si-vives-violencia-de-genero-no-estas-sola-llama-a-la-linea-de-las-mujeres-079-opcion-1-y-recibe-acompanamiento-integral", "note": "Marca 079 y elige la opción 1. Orientación legal y psicológica para mujeres.", "verified": true },
    "extra": [
      { "name": "Red Nacional de Refugios", "phone": "800 822 4460", "hours": "24/7", "url": "https://rednacionalderefugios.org.mx/linea-de-ayuda/", "note": "Lada gratuita. WhatsApp 55 6473 3004. CDMX: 55 5674 9695.", "verified": true }
    ]
  },
  "ES": {
    "emergency": { "name": "Emergencias", "phone": "112", "hours": "24/7", "url": null, "note": "", "verified": true },
    "crisis": { "name": "024 · Línea de atención a la conducta suicida", "phone": "024", "hours": "24/7", "url": "https://www.sanidad.gob.es/linea024/home.htm", "note": "Gratuita y confidencial. Chat: https://www2.cruzroja.es/web/cruzroja/chat-linea024", "verified": true },
    "violence": { "name": "016 · Violencia de género", "phone": "016", "hours": "24/7 (asesoría jurídica de 8:00 a 22:00)", "url": "https://violenciagenero.igualdad.gob.es/informacion-3/recursos/telefono016/", "note": "Gratuito. No sale en la factura, pero puede quedar en el registro de llamadas. WhatsApp 600 000 016. Correo 016-online@igualdad.gob.es.", "verified": true }
  },
  "US": {
    "emergency": { "name": "Emergencias", "phone": "911", "hours": "24/7", "url": null, "note": "", "verified": true },
    "crisis": { "name": "Línea 988 de Prevención del Suicidio y Crisis", "phone": "988", "hours": "24/7", "url": "https://988lifeline.org/es/", "note": "Gratis y confidencial. En español: llama y oprime 2, o escribe \"Ayuda\" por texto al 988. Chat: https://chat.988lifeline.org/?lang=es", "verified": true },
    "violence": { "name": "Línea Nacional contra la Violencia Doméstica", "phone": "1-800-799-7233", "hours": "24/7", "url": "https://espanol.thehotline.org/", "note": "Gratis y confidencial. Texto: envía START al 88788. Chat en el sitio.", "verified": true }
  },
  "CO": {
    "emergency": { "name": "Línea única de emergencias", "phone": "123", "hours": "24/7", "url": null, "note": "Gratuita.", "verified": true },
    "crisis": { "name": "Línea 106 · Salud mental", "phone": "106", "hours": "24/7", "url": "https://minsalud.gov.co/salud/publica/salud-mental/Paginas/linea-106.aspx", "note": "Gratuita y confidencial.", "verified": true },
    "violence": { "name": "Línea 155 · Violencias basadas en género", "phone": "155", "hours": "24/7", "url": "https://www.policia.gov.co/contenido/linea-155-orientacion-mujeres-victimas", "note": "Gratuita, cobertura nacional.", "verified": true }
  },
  "AR": {
    "emergency": { "name": "Emergencias", "phone": "911", "hours": "24/7", "url": "https://www.argentina.gob.ar/tema/emergencias", "note": "Ambulancia en CABA y parte de Buenos Aires: 107.", "verified": true },
    "crisis": { "name": "Línea de Urgencia en Salud Mental", "phone": "0800 999 0091", "hours": "24/7", "url": "https://www.argentina.gob.ar/dispositivo-0800", "note": "Gratuita y confidencial.", "verified": true },
    "violence": { "name": "Línea 144", "phone": "144", "hours": "24/7", "url": "https://argentina.gob.ar/linea-144", "note": "Gratuita. WhatsApp +54 9 11 2771-6463.", "verified": true },
    "extra": [
      { "name": "Centro de Asistencia al Suicida", "phone": "135", "hours": null, "url": "https://www.asistenciaalsuicida.org.ar/", "note": "135 es gratuita desde CABA y Gran Buenos Aires. Desde todo el país: (011) 5275-1135.", "verified": true }
    ]
  },
  "CL": {
    "emergency": { "name": "Carabineros", "phone": "133", "hours": "24/7", "url": null, "note": "Ambulancia (SAMU): 131.", "verified": true },
    "crisis": { "name": "*4141 · Línea Prevención del Suicidio", "phone": "*4141", "hours": "24/7", "url": "https://diprece.minsal.cl/prevencion-del-suicidio/", "note": "Gratuita. Se marca desde celulares.", "verified": true },
    "violence": { "name": "Fono 1455 · SernamEG Te Orienta", "phone": "1455", "hours": "Todos los días, de 8:00 a 24:00", "url": "https://www.sernameg.gob.cl/sernameg-te-orienta/", "note": "WhatsApp +56 9 9700 7000 en el mismo horario.", "verified": true },
    "extra": [
      { "name": "Fono Familia de Carabineros", "phone": "149", "hours": "24/7", "url": "https://www.sernameg.gob.cl/sernameg-te-orienta/", "note": "Violencia intrafamiliar.", "verified": true }
    ]
  },
  "PE": {
    "emergency": { "name": "Policía Nacional", "phone": "105", "hours": "24/7", "url": null, "note": "Ambulancia (SAMU): 106.", "verified": true },
    "crisis": { "name": "Línea 113 Salud", "phone": "113", "hours": "24/7", "url": "https://www.gob.pe/555-recibir-informacion-y-orientacion-en-salud", "note": "Marca 113 y elige la opción 5. Apoyo psicológico gratuito.", "verified": true },
    "violence": { "name": "Línea 100", "phone": "100", "hours": "24/7", "url": "https://www.gob.pe/481-ayuda-contra-la-violencia-familiar-y-sexual-linea-100", "note": "Gratuita y confidencial. Violencia familiar y sexual.", "verified": true }
  },
  "BR": {
    "emergency": { "name": "Polícia Militar", "phone": "190", "hours": "24/7", "url": null, "note": "Ambulancia (SAMU): 192. Llamada gratuita.", "verified": true },
    "crisis": { "name": "CVV · Centro de Valorização da Vida", "phone": "188", "hours": "24/7", "url": "https://cvv.org.br/", "note": "Llamada gratuita. Chat: https://cvv.org.br/chat/", "verified": true },
    "violence": { "name": "Ligue 180 · Central de Atendimento à Mulher", "phone": "180", "hours": "24/7", "url": "https://www.gov.br/mulheres/pt-br/ligue180", "note": "Gratuito. WhatsApp (61) 9610-0180.", "verified": true }
  },
  "HN": {
    "emergency": { "name": "Emergencias", "phone": "911", "hours": "24/7", "url": "https://www.911.gob.hn/", "note": "", "verified": true },
    "crisis": { "name": null, "phone": null, "hours": null, "url": null, "note": "Sin línea nacional de crisis verificada. Mostrar 911 y el directorio internacional.", "verified": false },
    "violence": { "name": "Línea 114 · Policía Nacional", "phone": "114", "hours": "24/7", "url": "https://policianacional.gob.hn/linea-114/", "note": "Atiende a mujeres y menores víctimas de violencia.", "verified": true }
  },
  "GT": {
    "emergency": { "name": "Policía Nacional Civil", "phone": "110", "hours": "24/7", "url": null, "note": "Bomberos: 122 y 123.", "verified": true },
    "crisis": { "name": "1582 Te Escucha", "phone": "1582", "hours": null, "url": null, "note": "Línea no gubernamental; horario con fuentes contradictorias. No mostrar hasta confirmar.", "verified": false },
    "violence": { "name": "Línea 1572 · Ministerio Público", "phone": "1572", "hours": null, "url": "https://www.mp.gob.gt/contactanos/", "note": "Atención a mujeres víctimas de violencia.", "verified": true }
  },
  "EC": {
    "emergency": { "name": "ECU 911", "phone": "911", "hours": "24/7", "url": "https://www.ecu911.gob.ec/", "note": "", "verified": true },
    "crisis": { "name": "Línea 171 · Salud mental", "phone": "171", "hours": null, "url": "https://www.salud.gob.ec/linea-171-opcion-6/", "note": "Marca 171 y elige la opción 6.", "verified": true },
    "violence": { "name": "ECU 911", "phone": "911", "hours": "24/7", "url": "https://www.fiscalia.gob.ec/denuncia-en-linea-de-violencia-basada-en-genero/", "note": "Para denunciar: 1800 335486 (1800 DELITO) o la denuncia en línea de la Fiscalía.", "verified": true }
  },
  "CA": {
    "emergency": { "name": "Emergency", "phone": "911", "hours": "24/7", "url": null, "note": "", "verified": true },
    "crisis": { "name": "9-8-8 Suicide Crisis Helpline", "phone": "988", "hours": "24/7", "url": "https://988.ca/", "note": "Llamada o texto. Inglés y francés.", "verified": true },
    "violence": { "name": "Líneas por provincia (Gobierno de Canadá)", "phone": null, "hours": null, "url": "https://www.canada.ca/en/women-gender-equality/gender-based-violence/get-help-now.html", "note": "No hay una línea nacional única. Refugios: https://sheltersafe.ca/", "verified": true }
  },
  "INTL": {
    "emergency": { "name": null, "phone": null, "hours": null, "url": null, "note": "Llama al número de emergencias de tu país.", "verified": true },
    "crisis": { "name": "Find A Helpline", "phone": null, "hours": null, "url": "https://findahelpline.com/", "note": "Directorio de líneas de apoyo en más de 175 países.", "verified": true },
    "violence": { "name": "Lila.help", "phone": null, "hours": null, "url": "https://lila.help/", "note": "Directorio mundial de líneas y refugios.", "verified": true }
  }
}
```

### A.15 Qué NO se pudo verificar (pendientes antes de publicar)

- **México:** las páginas oficiales de `gob.mx` (911, 079, Línea de la Vida) no se pudieron abrir; los números están confirmados por título/URL oficial y por IMSS, OPS y gobiernos estatales. Falta confirmar si la Línea de la Vida tiene WhatsApp/chat. Recomendación: que una persona abra las tres ligas oficiales una vez.
- **Perú:** `gob.pe` no abrió; 100, 113 opción 5 y 105 quedan como verificación indirecta. URL y horario del **Chat 100**: no verificados.
- **Honduras:** **sin línea de crisis emocional verificada.** Gratuidad de la 114: no verificada.
- **Guatemala:** el **1582** (horario y operador) y el horario de la **1572**: no verificados.
- **Ecuador:** horario actual de la **171 opción 6**: no verificado. No hay línea nacional de orientación en violencia verificada (solo 911 y canales de denuncia).
- **Argentina:** horario del **135** (CAS): no verificado en su propio sitio.
- **Chile:** horario de fin de semana del **1455**: el sitio oficial dice todos los días; ACNUR dice lunes a viernes.
- **Brasil:** horario del chat del CVV: no verificado.
- **EE. UU.:** tecla de español dentro de la llamada al 1-800-799-7233: no verificada.
- **Internacional:** URL directa del NO MORE Global Directory: no verificada.

### A.16 Buenas prácticas de redacción para la pantalla de recursos

Basadas en: recurso de la OMS para medios (actualización 2023) https://www.who.int/publications/i/item/9789240076846 · recomendaciones de reportingonsuicide.org https://reportingonsuicide.org/recommendations/ · marco de mensajes seguros de la Action Alliance https://suicidepreventionmessaging.org/safety · NNEDV Safety Net (botones de salida rápida) https://www.techsafety.org/exit-from-this-website-quickly · manual clínico de la OMS sobre violencia de pareja (apoyo de primera línea) https://www.who.int/publications/i/item/WHO-RHR-14.26 · verif. 15-dic.

1. **Tono sobrio y cálido, sin alarma.** Frases cortas, segunda persona, sin signos de exclamación ni mayúsculas de urgencia. Validar sin dramatizar ("tiene sentido que esto te preocupe").
2. **No diagnosticar ni etiquetar.** Nunca "estás en una relación abusiva", "tu pareja es violenta/narcisista" o "tienes depresión". Describir el hallazgo con incertidumbre: "hay mensajes que a veces aparecen cuando hay control o amenazas".
3. **No decir qué hacer con la relación ni presionar a denunciar.** Ofrecer opciones y dejar la decisión en la persona; el apoyo de primera línea es escuchar, validar y facilitar acceso a ayuda, no dirigir.
4. **No minimizar ni culpar.** Evitar "seguro es una broma", "todas las parejas pelean", "¿por qué sigues ahí?". En esta pantalla no van humor, puntajes, arquetipos ni tarjetas para compartir.
5. **Sobre suicidio:** no mencionar métodos, no presentarlo como algo común ni como salida, no usar lenguaje sensacionalista ni "cometer suicidio"; sí incluir siempre la línea de ayuda y un mensaje de que hay salida y apoyo.
6. **No prometer confidencialidad ni seguridad.** La confidencialidad la define cada línea, no la app. Advertir con una línea que, si alguien revisa tu teléfono, pueden quedar el historial y el registro de llamadas; si se agrega un botón de "salir rápido", aclarar que no borra el historial.
7. **Emergencia primero y accionable.** Un renglón de peligro inmediato arriba, números tocables (`tel:`), horario y "gratuita" solo si están verificados, país editable y fecha de última revisión.
8. **Honestidad sobre el origen del aviso.** Decir que es una detección automática de palabras que puede equivocarse (por exceso o por omisión), que nadie leyó el chat y que la app no avisa a nadie. No usar el género del usuario: las líneas "de mujeres" se presentan como una opción más junto a emergencias y apoyo emocional.

---

## B) Privacidad y legal

### B.1 México — LFPDPPP vigente

**Marco**

- La **nueva Ley Federal de Protección de Datos Personales en Posesión de los Particulares** se publicó en el DOF el **20-mar-2025** y abrogó la de 2010; última reforma registrada: DOF 14-nov-2025 (art. 4, supletoriedad procesal). `[OK]` Texto vigente (Cámara de Diputados): https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf · verif. 14-dic.
- **Autoridad:** la "Secretaría" es la **Secretaría Anticorrupción y Buen Gobierno** (art. 2, fr. XV; facultades de vigilancia, verificación y sanción en arts. 38–39). Las referencias al INAI se entienden hechas a quien asumió sus funciones (transitorios). `[OK]` Misma fuente.
- **Aplica a personas físicas:** "responsable" es cualquier persona física o moral privada que trate datos (art. 2). Un emprendedor individual está obligado. `[OK]`
- **Uso personal excluido:** la ley no aplica a quien recolecta y almacena datos para uso exclusivamente personal, sin divulgación ni uso comercial (art. 1, fr. II). Cubre al usuario que guarda su propio chat; **no** cubre a la app. `[OK]`
- **Reglamento:** el de 2011 (DOF 21-dic-2011) sigue publicado como "texto vigente" y no se ha emitido uno nuevo; a febrero de 2026 la práctica era seguir aplicándolo, leyendo "Instituto" como la Secretaría. `[OK]` texto: https://www.diputados.gob.mx/LeyesBiblio/regley/Reg_LFPDPPP.pdf · contexto (Chambers, guía 2026): https://chambers.com/practice-guides/guides/data-protection-privacy-2026/mexico/trends-and-developments · verif. 14-dic. **Ojo:** el Reglamento cita numeración de la ley abrogada; la correspondencia artículo por artículo debe revisarla un abogado.
- **Lineamientos del Aviso de Privacidad (DOF 17-ene-2013):** no pude abrir el DOF; su vigencia tras la nueva ley queda **no verificada**. URL: https://www.dof.gob.mx/nota_detalle.php?codigo=5284966&fecha=17/01/2013

**Qué debe contener el aviso de privacidad**

- **Integral (art. 15)**, como mínimo: (I) identidad y domicilio del responsable; (II) los datos personales que se tratan, **señalando cuáles son sensibles**; (III) finalidades, **distinguiendo las que requieren consentimiento**; (IV) opciones y medios para limitar uso o divulgación; (V) mecanismos para ejercer derechos ARCO; (VI) cómo se comunican los cambios al aviso. `[OK]`
- **Simplificado (art. 16):** cuando los datos se obtienen por medios electrónicos, el aviso se da en modalidad simplificada con al menos las **fracciones I a IV** del art. 15 y el lugar donde se consulta el integral. `[OK]` En la práctica: un bloque corto junto al botón de subir chat / pagar, con liga a `/privacidad`.
- **Transferencias:** el art. 15 ya no las lista, pero el art. 35 exige que el aviso incluya la cláusula de aceptación o no de transferencias a terceros **distintos del encargado**, y el Reglamento sigue pidiendo informarlas. Conviene mantener la sección. `[OK]` ley · contexto: https://www.garrigues.com/es_ES/noticia/mexico-nueva-ley-federal-proteccion-datos-personales-posesion-particulares-introduce · verif. 14-dic.
- **Tecnologías de rastreo:** si se usan mecanismos que recaban datos automáticamente (cookies y similares), hay que avisarlo en ese momento y decir cómo deshabilitarlos (Reglamento, art. 14). `[OK]`
- **Cambio de finalidad:** una finalidad nueva exige nuevo consentimiento (art. 11). `[OK]`

**Consentimiento y datos sensibles**

- Regla general: consentimiento **tácito** tras poner el aviso a disposición; **expreso** para datos financieros o patrimoniales (art. 7). `[OK]`
- **Datos sensibles** (origen étnico, salud, información genética, creencias, opiniones políticas, preferencia sexual; lista no limitativa, art. 2, fr. VI): consentimiento **expreso y por escrito**, con firma autógrafa, electrónica o un mecanismo de autenticación (art. 8); tratarlos lo mínimo indispensable (art. 12). `[OK]` Un chat de pareja puede revelar salud, vida sexual o creencias: tratarlo como sensible y pedir casilla expresa antes de enviar la muestra.
- **Sin consentimiento** (art. 9) cuando, entre otros casos, los datos pasaron por un procedimiento previo de **disociación** (fr. III) o son necesarios para una relación jurídica con el titular (fr. IV). `[OK]` La sustitución de nombres por "Persona A/B" ayuda, pero la ley define disociación como impedir la identificación por estructura, contenido o detalle (art. 2, fr. IX); el texto de un chat puede identificar a alguien aunque no lleve nombre. **Punto para abogado:** si la seudonimización alcanza para apoyarse en esa fracción respecto del tercero.
- **El tercero del chat** es titular y no consiente. La ley mexicana no tiene "interés legítimo". Mitigaciones: muestra mínima, seudonimización en el navegador, no almacenar, y un texto en el aviso sobre datos de terceros con canal de contacto.

**Derechos ARCO**

- Acceso, rectificación, cancelación y oposición (arts. 22–26); el art. 26, fr. II agrega oposición a tratamientos automatizados sin intervención humana que produzcan efectos no deseados o afecten de forma significativa. `[OK]`
- Designar a una persona o área que atienda solicitudes (art. 29). Respuesta en **20 días** y ejecución en **15 días** más, cada plazo prorrogable una vez (art. 31). Ejercicio gratuito, salvo costos de reproducción o envío (art. 34). `[OK]`
- Como el chat no se guarda, el aviso debe decirlo y explicar qué sí se conserva (correo, datos de compra, registros técnicos) y por cuánto tiempo.

**Encargados en el extranjero (proveedor de IA, Stripe, Vercel)**

- La comunicación responsable → encargado se llama **remisión** (Reglamento, art. 2, fr. IX) y **no requiere informarse al titular ni su consentimiento** (Reglamento, arts. 53–55). Sí requiere contrato o instrumento que fije alcance e instrucciones (art. 51) y que el encargado solo trate conforme a instrucciones, guarde confidencialidad y borre al terminar (art. 50). `[OK]` Los DPA de OpenAI, Anthropic, Stripe y Vercel cumplen esa función (ver B.2).
- **Cómputo en la nube** (Reglamento, art. 52): contratar solo servicios cuyo proveedor tenga políticas afines, informe subcontrataciones, no asuma propiedad de los datos, mantenga confidencialidad y permita borrar. `[OK]`
- El responsable responde por lo que hagan terceros con los que tenga relación jurídica (ley, art. 13) y debe tener medidas de seguridad (art. 18) y avisar de inmediato a los titulares las vulneraciones que afecten sus derechos de forma significativa (art. 19). `[OK]`
- **Transferencia** (a otro responsable) sí requiere consentimiento salvo las excepciones del art. 36 (entre ellas, la necesaria por un contrato en interés del titular y la necesaria para cumplir la relación jurídica con el titular). Stripe actúa en parte como responsable propio (prevención de fraude): mencionarlo en el aviso. `[OK]`
- **Sanciones:** multas de 100 a 320,000 UMA según la infracción, que pueden duplicarse con datos sensibles (arts. 58–59). `[OK]`

### B.2 Unión Europea / España — RGPD

**¿Aplica?**

- Sí, si se ofrecen servicios a personas en la UE (art. 3.2.a). El idioma español por sí solo no cuenta (es el idioma de México), pero sí cuentan precio en euros, publicidad dirigida a España y mencionar clientes de allá (considerando 23; Directrices EDPB 3/2018). `[OK]` Fuentes: RGPD https://eur-lex.europa.eu/legal-content/ES/TXT/HTML/?uri=CELEX:32016R0679 (copia del 26-nov) · https://www.edpb.europa.eu/sites/default/files/files/file1/edpb_guidelines_3_2018_territorial_scope_after_public_consultation_en_1.pdf (copia del 14-nov).
- **Representante en la UE (art. 27):** obligatorio para responsables de fuera de la UE sujetos al 3.2, salvo tratamiento ocasional, sin categorías especiales a gran escala y de riesgo improbable. El EDPB lee "ocasional" de forma estricta (lo que no es parte de la actividad normal). Un producto cuyo negocio es analizar chats difícilmente es "ocasional". **Punto para abogado** (hay servicios de representante de bajo costo). `[OK]` texto y directrices citadas.

**Roles**

- **Exención doméstica (art. 2.2.c):** cubre al usuario que trata su propio chat con fines personales. El considerando 18 aclara que el Reglamento **sí** aplica a quien proporciona los medios para ese tratamiento. Consecuencia: Pattern Labs es **responsable** de lo que hace con la muestra (enviarla a la IA, generar el reporte); no puede considerarse "encargado" de un usuario que no es responsable. `[OK]` RGPD, considerando 18 y art. 2.2.c.
- Si el usuario publica el reporte con datos identificables de la otra persona, sale de la exención doméstica; por eso las tarjetas compartibles no deben llevar nombres ni mensajes (el producto ya lo plantea así). Jurisprudencia de referencia (Lindqvist C-101/01, Ryneš C-212/13): citada de memoria, **no re-verificada hoy**.
- **Proveedor de IA = encargado**; **Vercel = encargado**; **Stripe = encargado y, para fraude y cumplimiento, responsable propio**. `[OK]` Ver DPA abajo.

**Base jurídica razonable**

- **Datos del propio usuario:** ejecución del contrato (art. 6.1.b): generar el reporte es el núcleo del servicio. Analítica y mejora del producto no caben en esa base (EDPB 2/2019, párrs. 48–49); usar interés legítimo. `[OK]` https://www.edpb.europa.eu/sites/default/files/files/file1/edpb_guidelines-art_6-1-b-adopted_after_public_consultation_en.pdf (copia del 27-oct).
- **Datos del tercero:** interés legítimo (art. 6.1.f) del usuario en entender su propia conversación y de la app en prestarle el servicio, con ponderación documentada. Factores a favor: el usuario ya tiene lícitamente esos mensajes, seudonimización antes de salir del dispositivo, muestra parcial, sin almacenamiento, sin entrenamiento de modelos, sin decisiones sobre el tercero. `[OK]` texto del art. 6 · la ponderación es criterio propio: **revisar con abogado**.
- **Categorías especiales (art. 9):** el art. 6.1.b no levanta la prohibición; si no aplica otra excepción, solo queda el **consentimiento explícito** (EDPB 2/2019, párr. 21). Para los datos del usuario: casilla explícita ("mi chat puede contener datos de salud, vida sexual o creencias y acepto que se procese una muestra para generar mi reporte"). Para el tercero **no hay consentimiento posible**: es el riesgo residual principal. Mitigaciones: no extraer ni inferir a propósito categorías especiales, instrucción al modelo de no especular sobre salud u orientación de nadie, redacción de datos de contacto en el navegador. **Punto para abogado.** `[OK]` texto de los arts. 9.1 y 9.2.a.
- **Información al tercero (art. 14):** aplica la excepción de esfuerzo desproporcionado (14.5.b) porque no hay forma de contactarlo; a cambio, publicar la información: sección "Si alguien analizó un chat en el que participas" con qué se procesa, que no se guarda y un correo de contacto. Como no se identifica al tercero, el art. 11 limita los derechos de acceso/supresión salvo que él aporte datos para identificarse. `[OK]` texto.
- **Evaluación de impacto (art. 35):** obligatoria para tratamiento a gran escala de categorías especiales o evaluación sistemática automatizada con efectos significativos. No es claro que se alcance ese umbral, pero por tratarse de IA sobre conversaciones íntimas conviene una EIPD breve. **Punto para abogado.**
- Otros deberes que sí aplican: registro de actividades (la exención de menos de 250 empleados no opera si el tratamiento no es ocasional o incluye categorías especiales, art. 30.5), notificación de brechas en 72 h (art. 33), contrato de encargado (art. 28.3). `[OK]` texto.

**Transferencias internacionales**

- Usuario en la UE → operador en México: **no es "transferencia"** en el sentido del Capítulo V porque no hay exportador (recogida directa), aunque el RGPD aplica entero. Operador sujeto al RGPD → encargado en EE. UU.: **sí es transferencia** y necesita instrumento. `[OK]` Directrices EDPB 05/2021 v2.0, ejemplos 1 y 2: https://www.edpb.europa.eu/system/files/2023-02/edpb_guidelines_05-2021_interplay_between_the_application_of_art3-chapter_v_of_the_gdpr_v2_en_0.pdf (copia del 1-dic).
- **OpenAI:** DPA actualizado el 1-dic-2025 (vigente desde 1-ene-2026); OpenAI es encargado; transferencias con **cláusulas contractuales tipo (SCC)** o decisión de adecuación; el DPA se incorpora al aceptar los términos (hay formulario para firmarlo). No menciona el Data Privacy Framework. API: no entrena con los datos salvo opt-in; registros de monitoreo de abuso hasta 30 días; Zero Data Retention solo con aprobación. `[OK]` https://openai.com/policies/data-processing-addendum/ · https://developers.openai.com/api/docs/guides/your-data · verif. 14–15-dic.
- **Anthropic:** DPA vigente desde 24-feb-2025; encargado; SCC (módulos 2 y 3) + adendas de Reino Unido y Suiza; **solo aplica si el contrato comercial lo referencia** (confirmarlo en los Commercial Terms aceptados). No menciona DPF. Retención: su documentación de plataforma dice que por defecto no se retienen prompts ni respuestas salvo en ciertos modelos con retención de 30 días, mientras que su centro de privacidad habla de borrado en 30 días; lo marcado por seguridad puede conservarse hasta 2 años. Tomar "hasta 30 días" como lo conservador. `[OK]` https://www.anthropic.com/legal/data-processing-addendum · https://platform.claude.com/docs/en/manage-claude/api-and-data-retention · https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data · verif. 14–15-dic.
- **Stripe:** DPA (actualizado el 28-sep-2026) incorporado al contrato de servicios; encargado para procesar pagos y responsable propio para fraude y cumplimiento; transferencias a Stripe, LLC (EE. UU.) con **DPF** y SCC. `[OK]` https://stripe.com/legal/dpa · verif. 15-dic.
- **Vercel:** DPA (actualizado el 17-mar-2026) con SCC; su aviso de privacidad declara certificación **DPF** (UE-EE. UU., extensión de Reino Unido y Suiza-EE. UU.); procesa principalmente en EE. UU. El texto del DPA dice formar parte del contrato "Enterprise": **confirmar cómo aplica al plan Pro.** `[OK]` https://vercel.com/legal/dpa · https://vercel.com/legal/privacy-policy · verif. 14-dic.
- **Estado del DPF:** el Tribunal General lo confirmó el 3-sep-2025 (T-553/23, Latombe); hay recurso de casación presentado el 31-oct-2025 (C-703/25 P), pendiente. Tener SCC como respaldo en todos los DPA. `[OK]` https://eucrim.eu/news/general-court-confirms-adequacy-of-us-data-protection/ · https://eur-lex.europa.eu/eli/C/2025/6610/oj/eng (copia del 24-sep).
- Si se usa Supabase para registro de compras/embudo (aparece como opcional en la configuración del proyecto), agregarlo a la lista de encargados con su DPA. No verificado aquí.

**Derechos**

- Acceso, rectificación, supresión, limitación, portabilidad y oposición; respuesta en **un mes**, prorrogable dos más avisando dentro del primero; gratuito (art. 12). Derecho a reclamar ante la AEPD. `[OK]` texto.
- La política debe decir con claridad qué no se guarda (el chat y la muestra), qué guarda el proveedor de IA y por cuánto tiempo, y qué se queda en el dispositivo (reporte en almacenamiento local).

**¿Banner de cookies?**

- La regla (art. 5.3 de la Directiva ePrivacy; en España, art. 22.2 LSSI) cubre cualquier almacenamiento o acceso a información en el dispositivo, también tecnologías equivalentes a cookies. Quedan **exentos de consentimiento y de banner** los usos estrictamente necesarios para prestar el servicio que el usuario pide: entrada del usuario, sesión, seguridad, preferencias de interfaz que él elige. La AEPD recomienda igual dar información genérica en la política. `[OK]` Guía AEPD (mayo 2024): https://www.aepd.es/guias/guia-cookies.pdf · verif. 14-dic.
- **localStorage / IndexedDB funcional** (guardar el reporte en el dispositivo, idioma, estado de compra): entra en la exención. La información que no sale del dispositivo no es "acceso" (EDPB 2/2023, párr. 44). `[OK]` https://www.edpb.europa.eu/system/files/documents/2025-02/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_es.pdf · copia del 8-dic.
- **Vercel Web Analytics:** no usa cookies; identifica visitas con un hash de la solicitud que se descarta a las 24 h; solo estadísticas agregadas (URL, referente, país/ciudad, dispositivo, navegador). `[OK]` https://vercel.com/docs/analytics/privacy-policy (actualizada el 26-jun-2026) · verif. 14-dic. Al no almacenar ni leer nada en el dispositivo, lo razonable es que no dispare consentimiento. Matiz: el EDPB interpreta "acceso" de forma amplia (el rastreo solo por IP puede entrar, párrs. 54–56, y aclara que entrar en el ámbito no equivale a exigir consentimiento). La AEPD admite medición de audiencia sin consentimiento si es solo para el editor, agregada y sin seguimiento entre sitios (guía de enero de 2024: https://www.aepd.es/guias/guia-cookies-analiticas-externas.pdf). **Riesgo bajo; confirmar con abogado.**
- **Conclusión:** con solo eso, **no hace falta banner**; sí una sección de "almacenamiento local y analítica" en la política. **Cambia** si se añade Meta Pixel, TikTok Pixel, Google Analytics o cualquier etiqueta publicitaria: ahí hace falta consentimiento previo para visitantes de la UE. Cookies de Stripe: si se usa Checkout alojado por redirección no se instalan en el dominio propio; si se carga Stripe.js en el sitio, Stripe coloca cookies antifraude (**no verificado aquí**; revisar su documentación de cookies).
- En México basta con informar el uso de estas tecnologías y cómo deshabilitarlas (Reglamento, art. 14).

**Qué debería decir el aviso de privacidad de este producto (sirve para México y la UE)**

Propuesta propia a partir de los requisitos anteriores; el texto final debe revisarlo un abogado.

1. **Quién responde:** nombre completo del operador, domicilio, correo de privacidad y, si aplica, representante en la UE.
2. **Qué datos:** de la compra (correo, país, identificador de pago; la tarjeta la ve Stripe, no la app); del chat (una muestra de mensajes con los nombres sustituidos, que **puede contener datos sensibles**); técnicos (IP en registros del servidor, analítica agregada); y lo que se guarda en el dispositivo (reporte, idioma).
3. **Qué no sale del dispositivo:** el archivo completo y las estadísticas se procesan en el navegador; no se guarda el chat en servidores propios.
4. **Para qué:** finalidades necesarias (generar el reporte, cobrar, soporte, prevenir abuso, obligaciones fiscales) separadas de las opcionales (correos de novedades), con forma de negarse a las opcionales.
5. **Consentimiento expreso** para tratar la muestra por si incluye datos sensibles, recabado con casilla antes de enviarla, y cómo revocarlo.
6. **Datos de la otra persona del chat:** qué se hace con ellos, que no se usan para identificarla ni se guardan, y un correo para dudas u oposición.
7. **A quién se envían:** proveedor de IA (país, que no entrena con los datos y cuánto retiene), Stripe (cobro; también trata datos por su cuenta para prevenir fraude), Vercel (alojamiento y analítica) y cualquier otro encargado; mecanismo para la UE (cláusulas tipo o DPF) y la cláusula de transferencias de la ley mexicana.
8. **Cuánto se conserva cada cosa:** registros de compra, registros técnicos y lo que retiene cada proveedor.
9. **Derechos y plazos:** ARCO en México (respuesta en 20 días), derechos RGPD en la UE (un mes) y autoridades: Secretaría Anticorrupción y Buen Gobierno y AEPD.
10. **IA y decisiones automatizadas:** el reporte lo redacta una IA, puede equivocarse y no produce efectos legales sobre nadie.
11. **Almacenamiento local y analítica:** sin cookies publicitarias; qué se guarda en el navegador y cómo borrarlo.
12. **Solo mayores de 18**, medidas de seguridad, fecha de la última actualización y cómo se avisan los cambios.

**Reglamento de IA de la UE (aviso)**

- Las obligaciones de transparencia del art. 50 son exigibles desde el 2-ago-2026: avisar cuando alguien interactúa con IA y marcar el contenido generado; no se retrasaron con el paquete ómnibus. Fuente secundaria (Goodwin, 3-ago-2026): https://www.goodwinlaw.com/en/insights/publications/2026/08/alerts-technology-dpc-eu-ai-act-transparency-obligations-now-in-force · copia del 27-oct. Decir de forma visible que el reporte lo redacta una IA cubre lo básico. Si el análisis de texto cuenta como "reconocimiento de emociones" (la definición legal se apoya en datos biométricos): **no verificado; punto para abogado.**

### B.3 Términos y consumo

**Cláusulas clave para este producto**

1. **Quién presta el servicio:** nombre completo del operador, domicilio, correo y teléfono para quejas (obligatorio antes de la compra en México: LFPC art. 76 Bis, fr. III).
2. **Qué es y qué no es:** análisis automatizado con IA para reflexión personal; no es terapia, diagnóstico, asesoría psicológica, médica o legal, ni peritaje o prueba; no predice conductas; puede equivocarse y no conoce el contexto fuera del chat.
3. **Edad:** solo mayores de 18; declaración del usuario.
4. **Chats permitidos:** solo conversaciones en las que el usuario participa y que exportó desde su propia cuenta. Prohibido subir chats obtenidos entrando al teléfono o la cuenta de otra persona.
5. **Usos prohibidos:** vigilar, acosar, extorsionar o exponer a alguien; publicar el reporte con datos identificables de terceros; usarlo para decisiones sobre empleo, custodia o procesos legales.
6. **Precio y pago:** monto total con impuestos, moneda, pago único sin cargos recurrentes, medios de pago (tarjeta, OXXO), cuándo se considera pagado.
7. **Entrega:** inmediata tras el pago; el reporte se guarda en el dispositivo del usuario y se pierde si borra los datos del navegador; cómo recuperarlo.
8. **Reembolsos y garantía:** cuándo procede (no se generó, salió defectuoso, cobro duplicado), plazo, canal y forma de devolución. El pago con OXXO no admite reembolso por el mismo medio según la investigación técnica previa (`docs/research/tecnico-ia-stripe.md`): definir alternativa (transferencia).
9. **Contenido y propiedad:** el chat es del usuario; licencia limitada para procesarlo y generar el reporte; no se usa para entrenar modelos.
10. **Seguridad personal:** la app no monitorea ni avisa a nadie; ante riesgo, recursos de ayuda y emergencias.
11. **Limitación de responsabilidad:** hasta donde la ley lo permita y sin excluir dolo, negligencia grave ni derechos irrenunciables del consumidor (ver LFPC art. 90).
12. **Ley aplicable, quejas y cambios:** México y Profeco para consumidores mexicanos; sin privar a consumidores de la UE de las normas imperativas de su país; cómo se notifican cambios.

**México — LFPC / Profeco**

- Texto vigente (última reforma DOF 12-dic-2025): https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPC.pdf · verif. 15-dic. `[OK]` para todo lo siguiente.
- **Art. 76 Bis (comercio electrónico):** confidencialidad de los datos del consumidor; informar las medidas de seguridad antes de la operación; dar domicilio físico, teléfonos y medios para reclamar antes de contratar; evitar prácticas engañosas; dar a conocer términos, costos, cargos adicionales y formas de pago; respetar la decisión de no recibir avisos comerciales; publicidad clara, en especial frente a población vulnerable.
- **Novedad (DOF 12-dic-2025):** fracciones VIII y IX sobre **cobros recurrentes** (informar frecuencia, monto y fecha; consentimiento expreso; aviso de renovación con 5 días naturales; cancelación inmediata). No aplica al pago único, pero sí si se lanzan suscripciones o paquetes con renovación. https://gaceta.diputados.gob.mx/PDF/66/2025/sep/DOF12DIC2025-Art76BisLeyFedProtConsumidor.pdf
- **Art. 76 Bis 1:** remite a una Norma Mexicana de comercio electrónico: la **NMX-COE-001-SCFI-2018**, vigente desde el 1-may-2019 (publicada el 30-abr-2019). https://platiica.economia.gob.mx/normalizacion/nmx-coe-001-scfi-2018/ · verif. 15-dic. Su contenido detallado no se revisó.
- **Precios (arts. 7 y 7 Bis):** respetar precios y condiciones ofrecidos y exhibir de forma visible el **monto total a pagar** con impuestos y cualquier cargo.
- **Publicidad (art. 32):** veraz, comprobable y sin exageraciones que induzcan a error. Evitar cifras de "precisión" sin sustento.
- **Art. 10:** nada de cargos sin consentimiento previo ni servicios adicionales no solicitados.
- **Derecho de revocación (art. 56):** en ventas fuera del establecimiento o indirectas el contrato se perfecciona a los cinco días hábiles y el consumidor puede revocar en ese lapso; **en servicios no aplica cuando la fecha de prestación está a diez días hábiles o menos de la orden de compra**. Un reporte que se entrega al momento encaja en esa excepción según el texto. **Punto para abogado:** confirmar el encuadre como servicio y cómo lo interpreta Profeco para contenido digital.
- **Servicio deficiente o no prestado (arts. 92 Bis y 92 Ter):** procede bonificación no menor al **20 % del precio pagado**, además del reembolso. La política de reembolso no puede ofrecer menos.
- **Contratos de adhesión (arts. 85 y 90):** en español, legibles; son **nulas** las cláusulas que permitan modificar unilateralmente el contrato, liberen de responsabilidad civil, acorten plazos legales, obliguen a renunciar a la ley o sometan a tribunales extranjeros. El registro ante Profeco solo es obligatorio cuando una norma lo exige (art. 86); para este giro: **no verificado**.
- Multas por incumplir el 76 Bis: de aproximadamente MX$1,093 a MX$4.27 millones (art. 128, montos actualizados a 2026).

**Unión Europea / España — desistimiento en contenido digital**

- Texto consolidado de la Directiva 2011/83/UE: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX%3A02011L0083-20220528 · copia del 24-nov. `[OK]` para lo siguiente.
- **Regla:** 14 días para desistir en contratos a distancia (art. 9), con excepciones del art. 16.
- **Excepción aplicable:** contenido digital sin soporte material cuya ejecución ya empezó, si el consumidor paga y se cumplen **tres condiciones** (art. 16.m): consentimiento previo y expreso para empezar durante el plazo; reconocimiento de que así pierde el derecho; y confirmación del contrato en soporte duradero que incluya ambas cosas (art. 8.7). Si el producto se califica como **servicio digital**, la excepción equivalente es la del art. 16.a (servicio completamente ejecutado con consentimiento expreso y reconocimiento). El remedio práctico es el mismo.
- **Si falta alguna condición:** el consumidor puede desistir sin pagar nada (art. 14.4.b), y si además no se informó del derecho, el plazo se alarga hasta 12 meses (art. 10).
- **Implementación mínima:** casilla sin premarcar en el checkout ("Quiero mi reporte ahora y entiendo que, al generarse, pierdo el derecho de desistimiento") + correo de confirmación que repita esa aceptación.
- **Información precontractual (art. 6.1):** identidad y dirección, precio total con impuestos, existencia o ausencia de desistimiento, garantía legal de conformidad y funcionalidad del contenido digital. **Botón de pago (art. 8.2):** rotulado de forma inequívoca como pedido con obligación de pago; si no, el consumidor no queda vinculado.
- **Función de desistimiento en línea** (Directiva 2023/2673, exigible desde el 19-jun-2026): botón "desistir del contrato aquí" y confirmación, **para contratos donde exista derecho de desistimiento**. España lo incorporó con el Real Decreto-ley 44/2026 (BOE 25-nov-2026), nuevo art. 106 bis TRLGDCU, en vigor el 25-ene-2027. Fuentes secundarias: https://www.gtlaw.com/es/insights/2026/5/eu-consumer-law-new-withdrawal-button-requirements-for-online-contracts (copia del 27-oct) · https://blog.sepin.es/blog/2026/12/02/rdl-44-2026-novedades-trlgdcu-desistimiento-online/ · verif. 15-dic. **No verificado en el BOE. Punto para abogado:** si hace falta el botón cuando el derecho se extingue al entregar el reporte.
- Transposición española del art. 16.m (TRLGDCU, art. 103.m): texto consolidado en https://www.boe.es/buscar/act.php?id=BOE-A-2007-20555 · **no revisado línea por línea.**

### B.4 Stripe — negocios prohibidos y restringidos

- Fuente: https://stripe.com/legal/restricted-businesses (actualizada el 22-sep-2026) · verif. 15-dic. `[OK]`
- "Prohibido" = no se puede usar Stripe. "Restringido" = requiere revisión adicional y aprobación revocable.
- **Prohibido en México específicamente** (entre otros): **servicios psíquicos y adivinos**, **investigadores privados o servicios de protección**, **telemedicina** y servicios de inversión (la lista oficial está en inglés).
- **Prohibido en general:** negocios que faciliten infringir **derechos de privacidad de terceros**; prácticas desleales o engañosas (afirmaciones desmesuradas, testimonios falsos, lo que Stripe considere predatorio); servicios sin valor añadido; marketing de "opción negativa" y pruebas con precios ocultos; contenido para adultos.
- **Restringido en general:** citas en línea y matchmaking; telemedicina.
- La página no menciona "spyware" o "stalkerware" con esas palabras; el riesgo entra por privacidad de terceros e investigadores privados.
- **Qué evitar en el copy y en la descripción del negocio en Stripe:**
  - Adivinación o predicción: "descubre si te va a dejar", "predice el futuro de tu relación", lenguaje de tarot, horóscopo o compatibilidad zodiacal.
  - Vigilancia o investigación: "espía", "revisa el WhatsApp de tu pareja", "descubre si te engaña", "evidencia", "pruebas".
  - Salud: "terapia", "diagnóstico", "detecta narcisismo/depresión", "consulta psicológica".
  - Resultados garantizados y testimonios inventados.
- **Sí decir:** que el usuario analiza **su propio** chat, que es un reporte automatizado de patrones de conversación con fines de reflexión y entretenimiento, y dónde están la política de reembolso y el contacto.

### B.5 Políticas de TikTok e Instagram/Meta para el marketing

**Meta (Instagram/Facebook)**

- **Atributos personales:** los anuncios no pueden afirmar ni insinuar atributos del espectador, entre ellos **salud física o mental**, orientación sexual, situación financiera vulnerable o nombre; tampoco compartir ni pedir información privada. Según los ejemplos de la propia política, anunciar un servicio de apoyo para la depresión pasa; preguntarle al espectador si la depresión lo tiene mal, no. Se puede usar "tú/tu" si no va unido a un atributo. `[OK]` https://transparency.meta.com/policies/ad-standards/objectionable-content/privacy-violations-personal-attributes/ · verif. 15-dic (leído en vivo).
  - Aplicado: "Analiza tu chat y ve quién escribe más" pasa. "¿Tu ansiedad por tu ex no te deja dormir?" o "¿Eres dependiente emocional?" no.
- **Salud y bienestar:** nada de lenguaje sensacionalista ni promesas de resultados concretos en un plazo sin matices. `[OK]` https://transparency.meta.com/policies/ad-standards/restricted-goods-services/health-wellness/ (copia sin fecha).
- **Suicidio y autolesión:** prohibidas las referencias vagas a suicidio, memes depresivos y cualquier burla o detalle; no usar ese ángulo en creativos. `[OK]` https://transparency.meta.com/policies/ad-standards/objectionable-content/suicide-selfinjury-eating-disorders/ (copia sin fecha).
- **Software espía:** los anuncios no pueden promover malware o spyware (sección de ciberseguridad de las normas). `[OK]` índice: https://transparency.meta.com/policies/ad-standards/
- Norma comunitaria de privacidad (datos personales y conversaciones privadas en publicaciones orgánicas): la página no devolvió el texto; **no verificado**.

**TikTok**

- **Contenido engañoso** (actualizada en nov-2026): sin resultados exagerados o garantizados ni afirmaciones absolutas; sin **antes-y-después** que den una impresión falsa; el anuncio debe coincidir con la página de destino en precio y promociones; sin botones falsos; **el contenido alterado de forma significativa con IA debe llevar etiqueta de IA** o un aviso claro; no usar la imagen de personas sin permiso. `[OK]` https://ads.tiktok.com/help/article/tiktok-ads-policy-misleading-and-false-content · verif. 14-dic.
- **Prácticas engañosas** (ago-2025): prohibidos productos que roban información personal (incluye spyware), verificación de antecedentes y directorios para buscar datos de personas; sin cargos ocultos. `[OK]` https://ads.tiktok.com/help/article/tiktok-ads-policy-deceptive-practices · verif. 4-dic.
- **Acoso y discriminación** (jun-2026): prohibido humillar, exponer o hacer doxxing a cualquier persona identificable, y burlarse de condiciones de salud. `[OK]` https://ads.tiktok.com/resources/help/article/discrimination-harassment-bullying · verif. 9-dic.
- **Salud:** en varios mercados no se permite afirmar que algo trata o cura; la parte de servicios de salud mental no quedó visible en la lectura. **No verificado** para México/España. https://ads.tiktok.com/help/article/tiktok-ads-policy-healthcare-pharmaceuticals
- Normas de la comunidad sobre información personal (orgánico): la página bloquea lectura automática; **no verificado**.

**Reglas prácticas para creativos**

- Solo chats **ficticios** hechos para el anuncio, con nombres inventados y sin teléfonos, fotos ni apellidos; rotular "ejemplo ilustrativo".
- No presentar el producto como herramienta para leer el chat de otra persona.
- "Red flags" como patrón de conversación, no como etiqueta clínica sobre alguien ("narcisista", "tóxico diagnosticado").
- Nada de "antes/después" de la relación, ni promesas ("recupera a tu ex", "sabrás si te ama").
- Si la voz, el avatar o las capturas se generaron con IA, activar la etiqueta de contenido generado con IA en TikTok.
- Página de destino con el mismo precio que el anuncio, aviso de privacidad, términos y contacto visibles.

### B.6 Lista para el abogado

1. México: ¿la seudonimización en el navegador basta como "disociación" (art. 9, fr. III) frente al tercero del chat? ¿Cómo documentar el consentimiento expreso y por escrito para datos sensibles con una casilla?
2. México: correspondencia entre el Reglamento de 2011, los Lineamientos del Aviso de 2013 y la numeración de la ley de 2025; texto final del aviso integral y del simplificado.
3. México: ¿aplica el art. 56 LFPC (revocación) a un servicio digital de entrega inmediata? ¿Conviene registrar el contrato de adhesión ante Profeco? Redacción válida de la limitación de responsabilidad (art. 90).
4. UE: confirmar que el RGPD aplica por dirigir la oferta a España y si hace falta **representante (art. 27)**.
5. UE: ponderación de interés legítimo y tratamiento de categorías especiales del tercero; necesidad de EIPD.
6. UE: DPA efectivamente aplicable con Anthropic (referencia en los términos aceptados) y con Vercel en plan Pro; evaluación de transferencias.
7. UE: texto de la casilla de ejecución inmediata, correo de confirmación y si se requiere la función de desistimiento en línea (art. 106 bis TRLGDCU desde el 25-ene-2027).
8. UE: encuadre en el Reglamento de IA (transparencia del art. 50; si el análisis de texto es "reconocimiento de emociones").
9. Fiscal (no investigado aquí): facturación e IVA de ventas digitales a México y al extranjero.

---

## C) Navegadores in-app (TikTok / Instagram / Facebook)

Aviso: ni Meta ni TikTok documentan el comportamiento de sus navegadores internos. Lo de plataforma (Android, WebKit, MDN, Chrome) es oficial; lo específico de cada app viene de fuentes comunitarias y **debe probarse en dispositivos reales** antes de darlo por bueno.

### C.1 ¿Funciona `<input type="file">`?

- **Android (cualquier app con WebView):** el selector de archivos solo aparece si la app anfitriona implementa `onShowFileChooser`; si no lo maneja, el WebView cancela la solicitud y para el usuario "no pasa nada". `[OK]` https://developer.android.com/reference/android/webkit/WebChromeClient · verif. 14-dic.
  - El WebView recibe los tipos aceptados como **tipos MIME** (`getAcceptTypes`), no como extensiones. `[OK]` https://developer.android.com/reference/android/webkit/WebChromeClient.FileChooserParams · verif. 10-dic. Un `accept=".zip,.txt"` puede ignorarse o filtrar mal.
  - Antecedentes en el navegador interno de Facebook: el botón de subir dejaba de funcionar con `accept` de extensiones y volvía a funcionar al quitarlo (2018); en Android 11 el selector abría pero la selección no se registraba (2021). `[COMUNIDAD]` https://wordpress.org/support/topic/on-mobile-upload-file-not-working-through-facebook-app-browser/ · https://kiwix.lema.org/stackoverflow.com_en_all_2023-11/questions/65351837/input-file-not-select-in-fb-in-app-browser-with-android-11
  - Estado actual en Instagram y TikTok para Android: **no verificado**.
- **iOS (WKWebView):** el selector lo aporta WebKit y normalmente ofrece fototeca, cámara y "Elegir archivo" (app Archivos), sin código de la app anfitriona. **No verificado** por app (no hay documentación oficial); es el comportamiento esperado.
  - **Error vigente de WebKit (regresión en iOS 26.5.x, reportada el 22-jul-2026; arreglo integrado en octubre de 2026):** un `File` de `<input type="file">` enviado como cuerpo de `fetch`/XHR llega vacío al servidor, aunque sí se puede leer en la página. Solución: leerlo en memoria (`await file.arrayBuffer()`) o envolverlo (`file.slice(0, file.size, file.type)`). Como aquí el archivo se procesa en el navegador y no se sube crudo, el flujo principal no se ve afectado. `[OK]` https://bugs.webkit.org/show_bug.cgi?id=319985 · verif. 14-dic.
- **Problema de flujo propio de este producto (inferencia):** el usuario debe salir a WhatsApp, exportar, guardar en Archivos y volver; los navegadores internos suelen recargar o cerrar la página al volver. Por eso conviene sacar al usuario al navegador del sistema **antes** de pedirle el archivo.
- **Recomendaciones:**
  - Si se detecta navegador interno: mostrar primero "Ábrelo en tu navegador" (C.3) y dejar la subida como plan B.
  - En navegador interno, usar el input **sin `accept`** y validar el archivo por contenido después de elegirlo; en navegadores normales, `accept=".zip,.txt,application/zip,text/plain"`.
  - No usar `capture` ni depender de descargas (los navegadores internos suelen bloquearlas).
  - Leer siempre con `arrayBuffer()`/`text()` y aceptar tanto `.zip` como `.txt`.

### C.2 Detección por user-agent

- Fuentes: reglas de la librería `inapp-spy` https://raw.githubusercontent.com/shalanah/inapp-spy/main/src/regexAppName.ts (copia del 13-nov) · artículo con cadenas recolectadas en oct-2026 https://hackernoon.com/how-to-detect-instagram-facebook-and-tiktok-in-app-browsers (25-nov-2026) · verif. 15-dic. `[COMUNIDAD]`
- **Tokens:**
  - Instagram: `Instagram`
  - Facebook: `FBAN/`, `FBAV/`, `FB_IAB/` (ej. `FBAN/FBIOS`, `FB_IAB/FB4A`)
  - Messenger: `FB…/Messenger` (evaluarlo antes que Facebook)
  - TikTok: `musical_ly`, `trill_`; TikTok Lite: `AppName/ultralite`; `BytedanceWebview` aparece en TikTok y en otras apps de ByteDance
  - Threads: `Barcelona` · X/Twitter: `Twitter` · LinkedIn: `LinkedInApp` · Snapchat: `Snapchat` · Line: `Line/` · WeChat: `MicroMessenger/` · WhatsApp: `WAiOS/` o `WA4A/` · Reddit: `Reddit/` · app de Google: `GSA`
  - Telegram no se identifica por user-agent (solo del lado del cliente).
- **Genéricos poco fiables:** `; wv)` en Android (las cadenas nuevas de Facebook ya no lo traen) y "iPhone sin `Safari/`" (Instagram en iOS sí termina en `Safari/604.1`).
- **Sugerencia de código (propia):**

```ts
const IN_APP: Array<[string, RegExp]> = [
  ["messenger", /\bFB[\w_]+\/Messenger/i],
  ["instagram", /\bInstagram/i],
  ["threads", /\bBarcelona/i],
  ["facebook", /\bFB(AN|AV|_IAB)\//i],
  ["tiktok", /musical_ly|trill_|AppName\/ultralite|BytedanceWebview/i],
  ["snapchat", /Snapchat/i],
  ["line", /\bLine\//i],
  ["wechat", /\bMicroMessenger\//i],
  ["twitter", /\bTwitter/i],
  ["linkedin", /LinkedInApp/i],
  ["whatsapp", /\b(WAiOS|WA4A)\//i],
];
export function inAppBrowser(ua: string): string | null {
  for (const [key, re] of IN_APP) if (re.test(ua)) return key;
  return /; wv\)/.test(ua) ? "webview" : null;
}
```

- Tratar la detección como pista, no como certeza: ofrecer siempre un enlace visible de "abrir en el navegador" y medir cuántos usuarios completan la subida por tipo de navegador.

### C.3 Forzar "abrir en el navegador externo"

- **iOS — `x-safari-https://dominio/ruta`:** abre la URL en Safari; funciona desde **iOS 17.0** según un comentario del 23-sep-2024 en el rastreador de WebKit (lo firma quien, por el nombre de usuario, mantiene `inapp-spy`). Apple no lo documenta y la petición de un esquema oficial sigue abierta. `[COMUNIDAD]` https://bugs.webkit.org/show_bug.cgi?id=240025 · verif. 15-dic.
  - **Advertencia 2026:** un desarrollador reporta que Instagram ya intercepta `x-safari-https://` y que `window.open` o los redireccionamientos sin gesto fallan; lo que le funcionó fue Universal Links (requiere app propia) o `googlechromes://` (abre Chrome si está instalado, con aviso del sistema). `[COMUNIDAD]` https://dev.to/jplogix/escaping-instagrams-in-app-browser-on-ios-and-why-its-so-hard-58om · verif. 14-dic. Tratarlo como "intentar y, si no cambia nada en 1–2 s, mostrar instrucciones".
  - Otras salidas imperfectas documentadas: `x-web-search://?…` (abre una búsqueda) y `shortcuts://` (abre Atajos). `[COMUNIDAD]` https://blog.master.dev/the-pitfalls-of-in-app-browsers/ (jul-2024) · verif. 14-dic.
- **Android — intent:** sintaxis oficial `intent://HOST/RUTA#Intent;scheme=https;package=PAQUETE;S.browser_fallback_url=URL_CODIFICADA;end`. Chrome solo lanza el intent si viene de un gesto del usuario. `[OK]` https://developer.chrome.com/docs/android/intents · verif. 14-dic.
  - Para Chrome: `intent://patternlabsai.com/analizar#Intent;scheme=https;package=com.android.chrome;end`. El uso de `package=com.android.chrome` no aparece en esa página: `[COMUNIDAD]`. Variante sin paquete, que abre el navegador predeterminado: `intent:https://patternlabsai.com/analizar#Intent;end` (blog.master.dev).
  - Que Instagram o TikTok respeten el intent depende de cada app y versión: **no verificado**.
- **Plan seguro (siempre visible):** instrucciones manuales + botón "Copiar enlace".
  - Instagram / Facebook: menú de tres puntos arriba a la derecha → "Abrir en el navegador" ("Open in browser" / "Open in external browser").
  - TikTok: menú de tres puntos o compartir → "Abrir en el navegador". Etiquetas exactas por versión: **no verificado**; acompañar con una captura.
- Pasar el estado en la URL (modo, idioma, UTM) para que la sesión siga igual al abrir en el navegador externo.

### C.4 Web Share API con archivos

- **Requisitos:** HTTPS, llamada desde un gesto del usuario, comprobar antes con `navigator.canShare({ files })`. PNG está entre los tipos compartibles. Errores a manejar: `NotAllowedError` (sin gesto o bloqueado), `AbortError` (el usuario canceló), `TypeError` (datos o archivos no soportados). `[OK]` https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share · verif. 15-dic.
- **Soporte** (datos de compatibilidad de MDN): `[OK]` https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/Navigator.json · copia del 24-nov.
  - Safari iOS: `share` desde 12.1; **archivos desde 14**.
  - Chrome Android: `share` desde 61; **archivos desde 76**. Samsung Internet: archivos desde 11.
  - **WebView de Android: no soportado** (ni `share` ni `canShare`). En los navegadores internos de Android lo normal es que `navigator.share` no exista.
  - WKWebView en iOS: mismo soporte que Safari según los datos derivados; que la app anfitriona lo permita: **no verificado**.
  - Firefox Android: `share` sí, archivos no. Escritorio: Chrome 128+ (antes solo Windows/ChromeOS), Safari 12.1+ (archivos 14).
- **¿Directo a Instagram Stories desde la web? No.** "Sharing to Stories" es solo para apps nativas: en Android un intent `com.instagram.share.ADD_TO_STORY` y en iOS el esquema `instagram-stories://share` con la imagen en el portapapeles del sistema; exige un Facebook App ID desde enero de 2023. Una página web no puede poner la imagen en ese portapapeles. `[OK]` https://developers.facebook.com/docs/instagram-platform/sharing-to-stories (copia sin fecha).
- **Flujo recomendado:** botón "Compartir" → `navigator.share({ files: [png] })` → el usuario elige Instagram en la hoja del sistema y ahí "Historia". Respaldos: (1) mostrar la imagen para mantener presionada y guardar; (2) descarga normal en navegadores de escritorio. En navegador interno de Android, saltar directo al respaldo.
- Imagen de historia: 1080×1920 en 9:16 (recomendación propia); el mínimo que pide Meta para fondos en su flujo nativo es 720×1280.

### C.5 Exportación de WhatsApp hoy

**Pasos oficiales** — Centro de ayuda de WhatsApp, leído en vivo el 15-dic-2026: https://faq.whatsapp.com/1180414079177245/ `[OK]`

| Plataforma | Español | English | Português (BR) |
|---|---|---|---|
| Android | Abrir el chat → ícono de más opciones (⋮) → **Más** → **Exportar chat** → **Sin archivos** o **Incluir archivos** → elegir destino (Quick Share, Gmail…) | ⋮ → **More** → **Export chat** → **Without media** or **Include media** | ⋮ → **Mais** → **Exportar conversa** → **Sem mídia** ou **Incluir mídia** |
| iPhone | Abrir el chat → tocar el nombre del contacto o grupo → **Exportar chat** → si hay multimedia: **Con todo el contenido multimedia**, **Con el contenido multimedia seleccionado…** o **Sin archivos multimedia** → elegir destino (Mensajes, Guardar en Archivos, Notas) | Tap the contact or group name → **Export chat** → **With all media**, **With selected media…** or **Without media** | Tocar no nome → **Exportar conversa** → **Com todas as mídias**, **Com as mídias selecionadas…** ou **Sem mídia** |
| WhatsApp Web (también hay pestañas Windows y Mac) | ⋮ → **Exportar chat** → **Todos los mensajes** o **Intervalo de fechas personalizado** → **Exportar** | No leído en inglés | No leído en portugués |

- **Archivo que entrega:** en iPhone, un **ZIP** (lo dice la ayuda oficial). En Web, un **ZIP sin multimedia**; no incluye mensajes temporales ni de visualización única. En Android la ayuda solo dice que es un archivo de texto y que, con "Incluir archivos", los medios recientes van como adjuntos. `[OK]`
- **Cambios frente a guías viejas:** en iPhone ya no son solo dos opciones ("Adjuntar archivos" / "Sin archivos"); ahora hay tres. La exportación desde Web/Windows/Mac es nueva y permite elegir rango de fechas. Las etiquetas pueden variar según la versión instalada: en las instrucciones de la app conviene decir "la opción **sin archivos**" y mostrar captura.
- **Límite de mensajes:** la ayuda actual **no menciona ningún límite**. Las cifras que circulan (10,000 con archivos / 40,000 sin archivos) venían de versiones anteriores de la ayuda: **no verificado hoy**. No prometer un número; mostrar al usuario el rango de fechas que realmente trae su archivo.
- **Nombres de archivo** `[COMUNIDAD]` / **no verificado** oficialmente: dentro del ZIP de iPhone el texto suele llamarse `_chat.txt` (lo usa como ejemplo https://unpkg.com/whatsapp-chat-parser@4.0.2/README.md); el ZIP suele llamarse "WhatsApp Chat - Nombre.zip"; en Android, "WhatsApp Chat with Nombre.txt" / "Chat de WhatsApp con Nombre.txt" / "Conversa do WhatsApp com Nome.txt". Recomendación: no depender del nombre; tomar el primer `.txt` del ZIP ignorando `__MACOSX/`.
- **Formato del export de Web/Escritorio:** **no verificado** (función nueva). Conseguir un archivo real y agregarlo a las pruebas.

**Formatos de línea del `.txt`**

WhatsApp no documenta el formato; depende de plataforma, idioma y formato de fecha/hora del teléfono. Todo lo siguiente es `[COMUNIDAD]` salvo que diga otra cosa. Fuentes: expresiones del parser de Pustur https://raw.githubusercontent.com/Pustur/whatsapp-chat-parser/master/src/parser.ts (copia del 8-oct) · variantes de `chatpack` https://docs.rs/crate/chatpack/0.6.0/source/src/parsing/whatsapp.rs · formatos de Brasil https://gist.github.com/Bruno02468/827df21cc05e1f3cb91ded281d077d12 (copia del 9-nov) · ejemplos en español (México) https://huggingface.co/spaces/WALTERMAC/DatosPF/blob/43d6b43c210ab3b78232be97b70a59a360989063/app.py y https://medium.com/mcd-unison/exploring-a-whatsapp-chat-group-with-python-db473000a8ee · `whatstk` https://whatstk.readthedocs.io/en/latest/source/getting_started/hformat.html · verif. 15-dic.

Ejemplos por plataforma e idioma (los nombres y textos son inventados):

```text
iPhone, español 12 h      [15/12/26, 7:14:36 p. m.] Ana: ya llegué
iPhone, español 24 h      [15/12/26, 19:14:36] Ana: ya llegué
iPhone, inglés (EE. UU.)  [1/15/24, 10:30:45 AM] Sender: Message
iPhone, portugués (BR)    [15/12/2026 19:14:36] João: cheguei
iPhone, con puntos        [15.01.24, 10:30:45] Sender: Message
Android, español 24 h     15/12/2026, 19:14 - Ana: ya llegué
Android, español 12 h     15/12/2026, 7:14 p. m. - Ana: ya llegué
Android, español antiguo  23/6/2014 4:48 p. m. - Ana: ya llegué
Android, inglés (EE. UU.) 1/15/24, 10:30 AM - John: Hi
Android, portugués (BR)   15/12/2026 19:14 - João: cheguei
Android, con puntos       26.10.2025, 20:40 - Sender: Message
```

- **Estructura:** iPhone usa corchetes y segundos, y dos puntos tras el nombre: `[fecha, hora] Nombre: texto`. Android no lleva segundos y separa con guion: `fecha, hora - Nombre: texto`. En portugués de Brasil no hay coma entre fecha y hora.
- **Fecha:** separadores `/`, `.` o `-`; año de 2 o 4 dígitos; día y mes sin cero inicial en algunos idiomas; orden día-mes (español, portugués, inglés británico) o mes-día (inglés de EE. UU.). El parser de Pustur lo deduce con varios métodos y cae en "día primero" si no puede.
- **Hora:** separador `:` (o `.` en algunos idiomas); 12 h con `AM/PM`, `a.m./p.m.` o `a. m./p. m.`.
- **Espacios especiales:** antes de `a. m./p. m.` suele venir un espacio estrecho sin salto (U+202F) y dentro puede venir un espacio sin salto (U+00A0). El código en español citado elimina U+202F de forma explícita; los puntos de código exactos por versión: **no verificado**. Regla segura: normalizar todos los espacios Unicode a espacio simple antes de aplicar la expresión.
- **Marca invisible U+200E (LRM):** iPhone la pone al inicio de líneas de sistema y de adjuntos, a veces antes del corchete; hay que quitarla antes de comparar. Confirmado por el parser de Pustur (acepta U+200E/U+200F al inicio) y por el gist brasileño (usa U+200E como señal de multimedia).
- **Mensajes multilínea:** las líneas sin encabezado son continuación del mensaje anterior.
- **Líneas de sistema:** llevan encabezado de fecha pero no "Nombre:" (Android) o vienen marcadas con U+200E (iPhone).

**Textos de sistema por idioma**

| Qué es | Español | English | Português (BR) | Estado |
|---|---|---|---|---|
| Multimedia omitida (Android) | `<Multimedia omitido>` | `<Media omitted>` | `<Mídia oculta>` | es y en `[COMUNIDAD]`; pt **no verificado** |
| Multimedia omitida (iPhone, lleva U+200E delante) | `imagen omitida`, `audio omitido`, `sticker omitido`, `Video omitido`, `GIF omitido`, `documento omitido` | `image omitted`, `audio omitted`, `sticker omitted`, `video omitted`, `GIF omitted`, `document omitted` | `imagem ocultada`, `áudio ocultado`, `figurinha omitida`, `vídeo omitido` | **no verificado** (de exportaciones conocidas; confirmar con archivos reales) |
| Adjunto incluido (iPhone) | `<adjunto: 00000042-PHOTO-….jpg>` | `<attached: 00000042-PHOTO-2020-06-07-15-13-20.jpg>` | `<anexado: …>` | en `[COMUNIDAD]`; es y pt **no verificado** |
| Adjunto incluido (Android) | `IMG-…-WA0001.jpg (archivo adjunto)` | `IMG-…-WA0001.jpg (file attached)` | `IMG-…-WA0001.jpg (arquivo anexado)` | patrón `[COMUNIDAD]`; textos **no verificado** |
| Mensaje eliminado | `Eliminaste este mensaje.` / `Se eliminó este mensaje.` | `You deleted this message` / `This message was deleted` | `Você apagou esta mensagem` / `Mensagem apagada` | **no verificado** |
| Mensaje editado (sufijo) | `<Se editó este mensaje.>` | `<This message was edited>` | `<Mensagem editada>` | **no verificado** |
| Aviso de cifrado | `Los mensajes y las llamadas están cifrados de extremo a extremo…` | `Messages and calls are end-to-end encrypted…` (antes: `Messages to this chat and calls are now secured with end-to-end encryption…`) | `As mensagens e as ligações são protegidas com a criptografia de ponta a ponta…` | es (fragmento "cifrados de extremo a extremo") y en `[COMUNIDAD]`; pt **no verificado** |
| Visualización única / vacío | `null` | `null` | `null` | **no verificado** |

- El parser actual del proyecto (`lib/chat/parser.ts`) ya contempla corchetes y guion, 12/24 h, espacios especiales, marcas invisibles, eliminados, editados, omitidos y adjuntos en los tres idiomas. Pendientes sugeridos, todos de prueba y no de código: (1) archivos reales de iPhone y Android en es-MX, es-ES, en-US y pt-BR para convertir los "no verificado" de la tabla en casos de prueba; (2) un export de WhatsApp Web/Windows/Mac; (3) un export de iPhone con "contenido multimedia seleccionado".

---

## Anexo: límites de esta investigación

- No se llamó a ninguna línea ni se enviaron mensajes: la verificación es documental.
- Sitios oficiales que no permitieron lectura automática: `gob.mx`, `gob.pe`, `gob.cl`, `chileatiende.gob.cl`, `dof.gob.mx`, `funcionpublica.gov.co`, `observatorio.mp.gob.gt`, parte de `transparency.meta.com` y `tiktok.com/community-guidelines`.
- Las fuentes marcadas `[COMUNIDAD]` (parsers, foros, blogs, prensa) sirven para orientar pruebas, no como referencia final.
- Los resúmenes legales describen el texto de la norma; su aplicación al caso concreto requiere abogado en México y en España.
