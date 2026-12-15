# Decisiones tomadas (y por qué)

Una línea por decisión. Lo más reciente abajo.

## 15 dic 2026

- **Dos ramas:** `hotfix-pago` (solo arreglos críticos sobre la página actual) y `rebuild-v2` (todo lo nuevo). Así el arreglo de dinero se puede publicar sin esperar al rediseño.
- **Stripe es la fuente de verdad de quién pagó**, no Supabase ni localStorage: el proyecto de Supabase de Pattern Labs no aparece en la organización conectada y todos los clientes compraron como invitados.
- **El uso por compra se guarda en la metadata del PaymentIntent** (qué chat se analizó, preguntas gastadas): cero infraestructura nueva y cero variables de entorno nuevas. Si después hay base de datos, se cambia el almacén sin tocar el resto.
- **Una compra = un chat**, ligado por una huella del inicio del chat, con 3 intentos del mismo chat por si falla la IA o se cierra la pestaña.
- **Fuera de producción no se crean cobros con llaves live** de Stripe: evita cargos reales desde un Preview.
- **Las "3 preguntas a la IA" se reactivaron en el hotfix:** se vendían pero el componente no existía. Era más honesto y más corto hacerlas funcionar que quitar la promesa de toda la página.
- **Se quitó toda cifra y testimonio inventado**, el "$299 → $149", el "$99" tachado y la respuesta simulada de la IA. Se reemplaza por privacidad, ejemplo marcado como ejemplo y garantía.
- **Modelo de IA:** `gpt-4o-mini` se apaga el 14-ene-2027. Demo y preguntas van con `gpt-6-luna`; el reporte Pro con `gpt-6.1-terra` (US$0.06 por reporte, menos de 1 % del ticket). Cadena de respaldo automática y modelos configurables por variable de entorno.
- **Responses API con `store: false` y razonamiento apagado:** el proveedor no guarda la respuesta y no se pagan tokens ocultos.
- **El análisis corre en el navegador** (parser + estadísticas). Al servidor solo va un resumen numérico y una muestra del chat con nombres cambiados por "Persona A/B", sin teléfonos, correos ni links.
- **Los números los calcula el código, nunca la IA.** La IA recibe los números ya hechos y solo interpreta. Las citas que devuelve se verifican contra la muestra; la que no aparece textual se descarta.
- **La IA lee una muestra repartida en todo el historial** (inicio, momentos intensos, lo reciente y puntos intermedios), no solo los últimos 80 mil caracteres.
- **Pattern Score de 0 a 100** con cinco componentes visibles (reciprocidad, constancia, calidez, atención, tendencia). Fórmula fija en `lib/chat/metrics.ts`.
- **El arquetipo sale de reglas fijas sobre las métricas**, no de la IA: el demo y el Pro siempre coinciden y se puede probar con chats sintéticos.
- **Conversación nueva = 6 horas de silencio**; "insistir" = volver a escribir sin respuesta después de 20 minutos. Se explica junto a cada número.
- **Wrapped del año en curso** si el chat tiene 150+ mensajes ese año (en enero se sigue mostrando el año que terminó); si no, se usa todo el historial.
- **Señales de riesgo en dos niveles:** con frases aisladas se agregan recursos de ayuda al final; con señales repetidas no hay arquetipo, score ni tarjetas para compartir. Las exageraciones comunes ("me quiero morir de la risa") no cuentan.
- **Precios:** MX$149 se queda. La escalera Pro / Pro + Coach 7 días / Pack 3 chats y los precios por país quedan detrás de `PRICING_V2=1`, apagado hasta tu "sí".
- **Coach = pase de 7 días que no se renueva**, con tope de uso razonable de 40 preguntas al día.
- **Sin cuentas de usuario en v2:** todos compran como invitados; las páginas de login y los endpoints de créditos de Supabase se retiran.
- **Identidad visual:** fondo "noche" índigo, amarillo marcatextos como marca, lila para la segunda persona, rojo y verde solo para banderas. Una familia tipográfica (Bricolage Grotesque) en dos voces. La firma es "el patrón": un año del chat dibujado semana por semana.
- **Tarjetas para compartir sin nombres:** solo iniciales, números y arquetipo.
- **Fuentes servidas desde el propio sitio** (no Google Fonts en tiempo de build): compila sin red y carga más rápido.
- **Garantía de devolución de 14 días para todos** (antes pensé 7): en la Unión Europea el plazo legal es de 14 días salvo que el cliente renuncie con una casilla aparte; una sola regla generosa es más simple y vende mejor. Es una frase en el diccionario y un párrafo en los términos: se cambia en un minuto. Requiere un correo de contacto que falta definir.
- **El proyecto de video (Remotion) se separa de la app:** sus endpoints estaban abiertos y sus dependencias inflaban el build.
- **Los números se calculan en el navegador; el candado duro está en la IA.** Las slides de números Pro se ocultan en la interfaz, pero alguien con conocimientos podría verlas en su propio dispositivo (son cuentas sobre su propio archivo). Lo que de verdad vale (patrones, citas, consejos, veredicto y preguntas) solo sale del servidor si Stripe confirma el pago. Cerrar también los números obligaría a subir el chat completo, y eso rompe la promesa de privacidad.
- **Slides sin avance automático:** cada quien lee a su ritmo; se avanza tocando, con teclado o con botones para lector de pantalla.
- **Sin librería de animación:** las entradas son CSS. Menos JavaScript que cargar en un teléfono lento que llega desde TikTok.
- **El paywall es una slide, no una ventana encima:** llega después de que la IA muestra los títulos de los patrones, y siempre se puede seguir gratis hasta el arquetipo y la tarjeta para compartir (el ciclo viral no depende de pagar).
- **Modo sobrio:** si el chat tiene señales serias (nivel 2), no hay arquetipo, calificación, tarjetas ni slide de pago; se muestran líneas de ayuda del país. Vender un reporte en ese momento sería de mal gusto.
- **Líneas de ayuda solo verificadas:** 12 países. Donde no se pudo verificar una línea (crisis emocional en Honduras y Guatemala, violencia en Ecuador) se muestra emergencias y un directorio internacional, no un número dudoso.
- **El país para las líneas de ayuda es una sugerencia editable** (IP o idioma del navegador); nunca se deduce del contenido del chat.
- **Chat de ejemplo sin IA ni pago:** "Probar con un chat de ejemplo" usa un chat inventado y muestra todas las slides de números. No gasta IA y deja ver el producto sin exportar nada.
- **El chat y el resultado se guardan 7 días solo en el navegador** (IndexedDB): es lo que permite volver del pago sin subir el archivo otra vez. Hay botón para borrarlo y se explica en el aviso de privacidad.
- **Los nombres en las preguntas a la IA se cambian por alias** antes de salir del dispositivo, igual que en la muestra.
- **Consentimiento en una sola casilla** antes de elegir el archivo: mayoría de edad, participar en el chat y aceptar el envío de la muestra sin nombres a la IA (dato sensible → consentimiento expreso).
- **Textos legales con datos del responsable por variable de entorno** (`NEXT_PUBLIC_LEGAL_NAME`, `NEXT_PUBLIC_LEGAL_ADDRESS`, `NEXT_PUBLIC_CONTACT_EMAIL`): no inventé razón social ni domicilio. Mientras falten, el aviso dice "Pattern Labs AI" y el contacto es Instagram.
- **Guías con la misma dirección en los tres idiomas** (`/guias/...`): más simple de mantener; si el tráfico en inglés o portugués crece, se traducen también las direcciones.
- **Las páginas de tarjetas compartidas (`/w/...`) no se indexan:** son iguales para todos y solo sirven de puerta de entrada.
- **El intento de abrir el navegador del sistema en Android no fuerza Chrome:** abre el navegador predeterminado (mucha gente usa Samsung Internet).
- **CSS dentro del HTML** (`inlineCss`): pesa ~7 KB y quita una petición que bloqueaba el primer pintado.
- **No se publicó en `main`:** el punto 2 del checklist (pago de prueba con llaves test de Stripe en el Preview) necesita llaves que no tengo y que no debo teclear yo. Todo lo demás del checklist se corrió en local con un Stripe y una IA de mentiras.
- **Fábrica de contenido sin Remotion:** en vez de mantener un proyecto de video aparte, `npm run content` saca tarjetas 9:16 de los 20 chats inventados con el mismo dibujante del sitio, y el modo "chat de ejemplo" sirve para grabar la pantalla del producto real. Es más barato de mantener y los videos de pantalla rinden mejor que las animaciones. La plantilla anterior queda en `video/` sin mantener.
- **Límite del análisis gratis en memoria del servidor** (8 por hora y 25 por día por conexión): frena el abuso casual sin gastar. Si alguien lo ataca en serio hay que pasarlo a un contador compartido (servicio de pago), decisión tuya.
- **Node 20.9 o superior** declarado en `package.json` para que Vercel no intente compilar Next 16 con una versión vieja.
- **Chrome de Alejandro no estuvo conectado al final del trabajo:** no pude abrir Vercel para ver los Preview ni los nombres de las variables. Todo lo que depende de eso quedó en la lista de pendientes del resumen.
- **Revisión independiente: encontró 3 pendientes graves y los tres quedaron corregidos** antes de cerrar: (1) al volver de Stripe con mala señal se perdía el id de la compra y se ofrecía pagar otra vez → ahora el id se guarda antes de confirmar y, mientras no se confirme, no se ofrece pagar; (2) el botón de pagar quedaba muerto al volver con "atrás" → se libera solo; (3) el cambio de nombres por alias fallaba con acentos, minúsculas y teléfonos con espacios → ahora ignora acentos y mayúsculas, y tapa teléfonos con separadores, enlaces sin http y @usuarios.
- **Los textos ya no prometen "sin nombres" a secas:** dicen que se cambian los nombres de quienes participan y que pueden quedar apodos o nombres de terceros. Es lo que el código puede cumplir.
- **Una petición a la vez por compra** dentro de cada servidor, y si Stripe no deja anotar el uso se pide reintentar en vez de regalar el análisis.
- **La huella que liga una compra a su chat sale solo del inicio del chat**, no del periodo analizado: así una compra de enero sigue reconociendo su chat en febrero.
- **"Hasta 8 patrones" y "Recomendado"** en lugar de "8 patrones" y "El más elegido": la IA a veces entrega menos de 8 y no hay datos para decir cuál plan es el más elegido.
- **En modo sobrio tampoco hay adelantos con candado ni pago al final del reporte.**
- **Un chat donde solo escribe una persona se rechaza con su propio mensaje**, y una línea pegada con formato de WhatsApp ya no convierte un chat de pareja en grupo.
- **Se borró la carpeta `video/`** (plantilla de Remotion anterior): sus guiones traían cifras inventadas y diagnósticos, que van contra las reglas del producto. Sigue en el historial de `main` si se necesita.
- **Límite del análisis gratis subido a 30 por hora y 120 por día por conexión:** con 8 por hora se podía bloquear a gente real que comparte la misma dirección de internet en su celular.
- **Pendientes medianos que no se tocaron (a propósito, para no alargar):** el límite por compra no protege entre varios servidores a la vez; la IA podría escribir un teléfono de ayuda por su cuenta; la hoja de compartir no atrapa el foco del teclado; "llamada rápida al rato?" puede contarse como llamada.

## 2026-12-15 — Publicación de hotfix-pago en producción
- OpenAI sin saldo (429) dejaba el sitio sin IA. Se pasó a Claude con la llave de Anthropic: Sonnet 5.5 para el reporte Pro y Haiku 5.5 para demo y preguntas; OpenAI queda como último respaldo.
- Sonnet 5.5 no acepta `thinking: disabled`; pide `between_tools`. Sin eso razonaba hasta agotar el límite y no devolvía texto (502). Arreglado, con Haiku de respaldo.
- El reporte Pro tiene 300 s de función y 150 s para la IA.
- Probado en Preview: pago de prueba, Pro desbloqueado, chat de 12 mil mensajes y pregunta a la IA. `main` se adelantó a `hotfix-pago` (f538c88) y el demo funciona en patternlabsai.com.
- Rollback: Instant Rollback en Vercel al deploy de 2a6722b.
