# Playbook de operación

Manual corto para operar Pattern Labs AI sin abrir el código. Si algo aquí no coincide con lo que ves, gana lo que ves: avísale a quien mantenga el repo.

## 1. Mapa rápido

- **Sitio:** patternlabsai.com. Vive en Vercel (equipo `alejandro-3223s-projects`, proyecto `pattern-labs-ai.v22`; el bueno es el que tiene el dominio en Settings → Domains).
- **Ramas:** `main` es producción (cada push publica). `hotfix-pago` trae solo los arreglos de cobro sobre la página anterior. `rebuild-v2` es el sitio nuevo.
- **Preview:** cada push a una rama que no es `main` crea un Preview Deploy con su propia dirección. Ahí se prueba todo antes de publicar.
- **Qué guarda el servidor:** nada del chat. Las compras viven en Stripe. El análisis y el resultado se guardan 7 días en el navegador de la persona.

## 2. Variables de entorno (Vercel → Settings → Environment Variables)

| Variable | Production | Preview | Para qué |
|---|---|---|---|
| `OPENAI_API_KEY` | sí | sí | La IA. Sin ella no hay análisis. |
| `STRIPE_SECRET_KEY` | llave live | llave **test** (`sk_test_…`) | Cobros. En Preview nunca la live: el código además bloquea crear cobros live fuera de producción. |
| `STRIPE_PRICE_SINGLE` | precio live de MX$149 | precio test equivalente | El precio de hoy. |
| `STRIPE_WEBHOOK_SECRET` | recomendado | opcional | Avisos de Stripe (necesario si activas OXXO). |
| `NEXT_PUBLIC_CONTACT_EMAIL` | sí | sí | Contacto en legal, garantía y pie de página. |
| `NEXT_PUBLIC_LEGAL_NAME`, `NEXT_PUBLIC_LEGAL_ADDRESS` | sí | sí | Responsable y domicilio en el aviso de privacidad. |
| `PRICING_V2` | apagado hasta tu "sí" | `1` para probar | Escalera Pro / Pro + Coach / Pack 3 y precios por país. |
| `AI_MODEL_DEMO`, `AI_MODEL_PRO`, `AI_MODEL_QUESTION` | opcional | opcional | Cambiar de modelo sin tocar código (`openai:gpt-6-luna`). |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | opcional | opcional | Registro de compras y embudo diario. Sin ellas todo funciona igual. |

Después de cambiar una variable hay que volver a desplegar (Deployments → ⋯ → Redeploy) para que tome efecto.

## 3. Publicar sin romper los cobros

Checklist en el Preview, en este orden. Si un punto falla, no se publica.

1. El build termina sin errores (palomita verde en Vercel).
2. Pago de prueba completo: sube un chat, llega al pago, paga con la tarjeta de prueba de Stripe `4242 4242 4242 4242` y confirma que aparece "Tu reporte Pro está listo".
3. El Pro no se abre sin pagar: en otra ventana privada sube un chat y verifica que los patrones con candado siguen con candado; abre `/analizar?session_id=cs_test_inventado123` y verifica que dice que no pudo confirmar el pago.
4. Tres chats de punta a punta: uno de iPhone (.zip), uno de Android (.txt) y uno enorme. Para generarlos sin usar chats reales: `npm run synth -- --huge` (quedan en `tmp-e2e/`).
5. Se ve bien en un teléfono real (iPhone y Android), incluido abrirlo desde el navegador de TikTok o Instagram.
6. Alguien que no lo programó lo revisa y no deja pendientes graves.

Para publicar: en GitHub abre un Pull Request de la rama a `main` y haz Merge. Vercel publica solo. Luego abre el sitio en vivo y repite los puntos 2 y 3 con un pago real pequeño (y te lo reembolsas).

**Si algo falla en vivo:** Vercel → Deployments → busca el deploy anterior que funcionaba → ⋯ → **Instant Rollback**. Tarda segundos. Después anota qué pasó en `docs/DECISIONES.md`.

## 3.1 Antes del primer cobro con el sitio nuevo (una sola vez)

- **Vercel → Settings → Environment Variables → "Automatically expose System Environment Variables" encendido.** De ahí sale la señal de "esto es producción". Si está apagado, el pago en producción responde "no disponible en este ambiente". Remedio rápido si pasa: agrega `ALLOW_LIVE_STRIPE_OUTSIDE_PROD=1` **solo** en Production y vuelve a desplegar.
- Que **no existan** las variables `STRIPE_FAKE` ni `AI_FAKE` en Vercel.
- La llave de Production es la live normal (`sk_live_…`). Si usas una llave restringida, necesita permiso de escritura en PaymentIntents y Checkout Sessions: ahí se anota qué chat cubre cada compra.
- El pago acepta códigos de descuento. Revisa en Stripe → Product catalog → Coupons que no haya cupones viejos activos que no quieras regalar.

## 4. Cobros y reembolsos (Stripe)

- **Ver compras:** Stripe → Payments. Cada pago trae en "Metadata" el plan (`plan`), los chats usados (`pl_chats`) y las preguntas gastadas (`pl_q`).
- **Reembolsar:** abre el pago → Refund. El acceso se corta solo: el sitio le pregunta a Stripe cada vez y un pago reembolsado ya no desbloquea nada.
- **"Pagué y no se desbloquea":** pide el correo con el que pagó, busca el pago en Stripe y copia el id de la sesión de Checkout (empieza con `cs_live_`). Mándale este enlace: `https://patternlabsai.com/analizar?session_id=EL_ID`. Si su navegador ya no tiene el chat guardado, le va a pedir elegir el archivo otra vez.
- **Webhook (una sola vez):** Stripe → Developers → Webhooks → Add endpoint → `https://patternlabsai.com/api/stripe/webhook` con los eventos `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed` y `charge.refunded`. Copia el "Signing secret" a `STRIPE_WEBHOOK_SECRET` en Vercel.
- **Activar los precios nuevos:** pon `PRICING_V2=1` en Production y vuelve a desplegar. Para regresar a MX$149 para todos, quita la variable. Los montos por país están en `lib/server/pricing.ts`.
- **OXXO y otros métodos:** se prenden en Stripe → Settings → Payment methods; el sitio muestra lo que esté activo. Ojo: un pago en OXXO tarda en acreditarse y Stripe no lo reembolsa en automático. Sin webhook configurado no conviene activarlo.

## 5. La IA

- **Modelos por defecto:** gratis y preguntas con `gpt-6-luna`; reporte Pro con `gpt-6.1-terra`. Se cambian con las variables `AI_MODEL_*`.
- **Fecha que no se puede pasar:** `gpt-4o-mini` (el modelo de la versión anterior) deja de existir el **14 de enero de 2027**. La rama `hotfix-pago` y `rebuild-v2` ya no dependen de él; `main` sí hasta que publiques cualquiera de las dos.
- **Medir calidad y costo antes de cambiar de modelo:** `npm run eval` (gratis) o `npm run eval -- --tier full` (Pro). Corre 20 chats inventados y deja una tabla en `docs/research/` con citas verificadas, señales de riesgo, nombres colados (debe ser 0), tiempo y costo por análisis.
- **Si la IA falla:** el Wrapped de números sigue funcionando y la pantalla ofrece reintentar. Un reporte Pro que falla no gasta la compra.

## 6. Qué mirar cada día (5 minutos)

1. **Vercel → Analytics → Events:** el embudo en orden: `landing_cta` → `file_selected` → `parse_ok` → `wrapped_start` → `demo_ready` → `paywall_view` → `checkout_click` → `purchase` → `share`. Lo que importa es en qué paso se cae más gente.
2. **Stripe → Payments:** ventas del día, país y si hubo disputas.
3. **Vercel → Logs**, filtrando por `error`: `parse_error` alto = WhatsApp cambió el formato de exportación; `demo_failed` alto = problema con la IA o con el límite gratis (30 análisis por hora y 120 por día por conexión; es alto a propósito porque muchos celulares comparten la misma dirección de internet).
4. **OpenAI → Usage:** gasto del día. Regla simple: costo de IA por venta por debajo del 10% del precio.

Si conectas Supabase (migración en `supabase/migrations/`), la vista `funnel_daily` da el mismo embudo por día y por fuente.

## 7. Respuestas de soporte

- **"¿Guardan mi chat?"** No. Se lee en tu teléfono; a la IA va una muestra sin nombres y no la guardamos. En tu navegador queda 7 días y puedes borrarlo con el botón "Borrar mis datos de este dispositivo".
- **"Quiero mi dinero de vuelta."** Dentro de 14 días: reembolsa en Stripe y contesta que ya está en camino (tarda de 5 a 10 días hábiles según el banco).
- **"No reconoce mi archivo."** Pide que lo exporte otra vez desde WhatsApp con la opción sin archivos y que no lo abra ni lo edite antes de subirlo. Si sigue fallando, pide el modelo del teléfono y el idioma de WhatsApp: puede ser un formato nuevo.
- **"Me salió una pantalla de líneas de ayuda."** Es una detección automática que puede equivocarse. Nadie leyó el chat ni se avisó a nadie.

## 7.1 Contenido para redes sin usar chats reales

- **Tarjetas 9:16:** `npm run content` genera las tarjetas de los 20 chats inventados (mensajes, hora pico, racha, cariño y arquetipo) con el mismo diseño del sitio. `-- --only 03,16` limita los chats y `-- --lang en` cambia el idioma.
- **Grabación de pantalla:** abre `patternlabsai.com/analizar`, toca "Probar con un chat de ejemplo" y graba la pantalla del teléfono mientras pasas las slides. Es el producto real con un chat inventado: sirve para TikTok y Reels sin exponer a nadie. Di en el video que es un ejemplo.

## 8. Reglas que no se rompen

- Nada de contenido de chats en logs, capturas de soporte o anuncios. Para demos y videos, solo chats inventados (`npm run synth`).
- Nada de testimonios, cifras de usuarios o "en vivo" inventados.
- El copy no promete adivinar infidelidades, espiar a nadie ni dar terapia o diagnósticos (además de la ética, Stripe y las plataformas de anuncios lo prohíben).
- Las líneas de ayuda (`lib/safety/resources.ts`) se revisan cada trimestre contra las fuentes oficiales anotadas en `docs/research/seguridad-legal.md`.
- Los textos legales (`lib/content/`) cambian solo con revisión; la fecha de "última actualización" se cambia en el mismo archivo.

## 9. Dónde está cada cosa

| Qué | Dónde |
|---|---|
| Textos de la interfaz | `lib/i18n/es.ts` (y `en.ts`, `pt.ts`) |
| Privacidad, términos, metodología y guías | `lib/content/` |
| Precios por país | `lib/server/pricing.ts` |
| Reglas de qué cubre cada compra | `lib/server/purchases.ts` |
| Motor que lee el chat y calcula los números | `lib/chat/` |
| Instrucciones para la IA | `lib/ai/report.ts` |
| Slides del Wrapped | `components/app/slides.tsx` |
| Estrategia, investigación y auditoría | `docs/` |
| Guiones, calendario, creadores y borradores | `docs/marketing/` |
| Tarjetas de ejemplo para redes | `npm run content` (salen en `tmp-content/`) |

## 10. Pendientes conocidos

- Pago de prueba en el Preview con llaves test (bloquea publicar `rebuild-v2`).
- Correo de contacto, nombre y domicilio del responsable para el aviso de privacidad.
- Revisión de un abogado de privacidad y términos (lista en `docs/research/seguridad-legal.md`, sección B.6).
- Probar en teléfonos reales dentro de los navegadores de TikTok e Instagram (no se puede simular bien).
- Conseguir exportaciones reales de WhatsApp Web/Windows/Mac para confirmar que el motor las lee.
- El límite del análisis gratis vive en la memoria de cada servidor: frena el abuso casual, no un ataque serio. Si el gasto de IA sube sin que suban las visitas, hay que moverlo a un contador compartido.
- Monitoreo de errores: hoy son los logs de Vercel. Si el volumen crece, conviene un servicio dedicado (decisión de gasto tuya).
- Programa de referidos con códigos de un solo uso: diseñado en `docs/estrategia.md`, no construido (necesita base de datos).
