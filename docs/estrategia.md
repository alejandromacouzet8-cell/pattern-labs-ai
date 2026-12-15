# Estrategia Pattern Labs AI v2

15 dic 2026. Basada en `docs/research/competencia.md`, `auditoria.md`, `tecnico-ia-stripe.md` y `docs/marketing/investigacion-viral.md`.

## 1. Posicionamiento

Tres opciones:

1. "La IA que lee tu chat de WhatsApp y te dice la verdad de tu relación."
2. **"Tu chat de WhatsApp tiene un patrón. Te lo enseñamos con números reales."** (recomendada)
3. "El Wrapped de tu relación: lo que tu chat dice de ustedes."

Vamos con la 2 como marca: usa el nombre (Pattern), promete algo comprobable y no depende de la temporada. La 3 es la línea de campaña de diciembre y enero. La 1 se queda como lenguaje de gancho en TikTok.

**Por qué alguien nos paga en vez de pegarle su chat a ChatGPT gratis:** no hay que escribir prompts, el resultado ya viene en formato para compartir, cada número se calcula con código y dice cómo se calculó, y a la IA solo llega una muestra sin nombres. Pendiente antes de presumirlo en anuncios: correr nuestra propia comparación contra ChatGPT con 5 chats sintéticos (la investigación no encontró evidencia pública de que ChatGPT cuente mal).

## 2. Qué es gratis y qué se paga

| | Gratis: tu Wrapped | Pro |
|---|---|---|
| Números del chat (quién escribe más, horarios, rachas, emojis, "te amo" por persona) | Sí | Sí |
| Arquetipo de la relación y Pattern Score | Sí | Sí, con el desglose de por qué |
| Tarjetas 9:16 para compartir | Sí | Sí |
| Patrones detectados por la IA | 3 completos y los títulos del resto | 8 con evidencia: citas verificadas del chat |
| Quién está más invertido, tiempos de respuesta, quién deja en visto, evolución en el tiempo | Se ve que existen | Completo |
| Fortalezas, riesgos y qué hacer | No | Sí |
| Preguntas a la IA sobre tu chat | No | 3 incluidas |

El gratis tiene que provocar el "wow" y el compartir (cuesta ~US$0.001 de IA por análisis). El Pro contesta lo que el gratis deja abierto: quién quiere más, qué está pasando y qué hago.

**Paywall:** después de 4 slides gratis aparecen las slides bloqueadas con un adelanto real ("Encontramos 8 patrones, 2 de riesgo") y se puede seguir hasta el arquetipo final sin pagar. Nadie se queda sin su tarjeta para compartir.

## 3. Precios

Escalera (pago único, nunca suscripción; el Coach es un pase que no se renueva solo):

| Región | Pro (1 chat) | Pro + Coach 7 días ("el más elegido") | Pack 3 chats con Coach (ancla) |
|---|---|---|---|
| México | MX$149 | MX$229 | MX$349 |
| EE. UU. y Canadá | US$9.99 | US$14.99 | US$24.99 |
| España y zona euro | €8.99 | €12.99 | €21.99 |
| Resto de LatAm | US$6.99 | US$9.99 | US$16.99 |
| Brasil (cuando esté el portugués) | R$24.90 | R$39.90 | R$69.90 |

- MX$149 no se toca: es el único precio con ventas reales. Los competidores cobran suscripción semanal de US$4–9; el pago único es nuestro contraste.
- **Hoy en producción se sigue cobrando MX$149 a todos.** La escalera y los precios por país están construidos detrás de un interruptor (`PRICING_V2=1`) y se prenden con tu "sí".
- Alternativa sin código para cobrar en moneda local: activar Adaptive Pricing en Stripe (el cliente paga 2–4 % de conversión). También queda a tu decisión.
- El chat con IA sube el ticket, no es el gancho: 8 de 25 competidores lo tienen y casi todos lo cobran aparte.

## 4. Idiomas

Español de México por defecto, con rutas `/en` y `/pt` listas desde el día uno (interfaz traducida; guías SEO y legal primero en español).

## 5. Modos

Mismo motor, cinco puertas de entrada con su landing y su formato de video: pareja, ex ("¿quién la regó?"), crush ("¿le gusto?"), amistad y grupo (premios como "el fantasma" o "el que revive el grupo"). El grupo es el más viral: cada integrante comparte su premio.

## 6. Marketing de 30 días (detalle en `docs/marketing/`)

- **Hooks ganadores** (ver `guiones.md`): "Spotify ya te dio tu Wrapped. Este es el de tu relación"; "Le pasé el chat con mi ex a una IA para ver quién la regó. No fue quien yo creía"; "¿Le gustas o solo es amable? Mira lo que hace, no lo que dice"; "Etiqueta al que nunca contesta: ya salió el Wrapped del grupo".
- **Ritmo:** 1–2 videos diarios, el mismo en TikTok, Reels, Shorts y Facebook. Los primeros 10 son pruebas de hook; se duplica lo que retenga más de 50 % a los 3 segundos (`calendario-30-dias.md`).
- **Creadoras:** 10 microcreadoras con código Pro gratis y comisión por venta (`creadores-ugc.md`).
- **SEO:** una página por pregunta ("cómo saber si le gusto por WhatsApp", "wrapped de WhatsApp").
- **Referidos:** cada tarjeta compartida lleva un código; 3 amigos que analizan su chat desbloquean tu Pro.
- **Métrica norte:** pagos por cada 1,000 vistas, medido con UTM por video (`utm-y-metricas.md`).
- TikTok exige 1,000 seguidores o cuenta de empresa verificada para el link en bio; mientras tanto el dominio va dicho y en pantalla.

## 7. Tono y ética

- Claridad y autoconocimiento. Nada de espiar ni de "cacha al infiel"; solo chats donde participas.
- Los números son reales y cada uno explica cómo se calculó. Cero testimonios o cifras inventadas.
- No es terapia ni diagnóstico, y solo para mayores de 18.
- Si el chat tiene señales de violencia, amenazas o control, no hay arquetipo ni bromas: tono sobrio y recursos de ayuda del país.
- Privacidad honesta: el chat se lee en el teléfono; a la IA va una muestra sin nombres; el proveedor de IA la retiene hasta 30 días para control de abuso y no entrena con ella.

## 8. Riesgos que ya están atendidos o esperan tu "sí"

1. `gpt-4o-mini` se apaga el 14 de enero de 2027: ya está la migración a `gpt-6-luna` con respaldo (rama `hotfix-pago`).
2. Para publicar hace falta un pago de prueba con llaves de modo test de Stripe en el ambiente Preview de Vercel.
3. El proyecto de Supabase de Pattern Labs no aparece en la organización conectada: la v2 no depende de él (el uso por compra vive en Stripe).
4. Faltan tus datos para el aviso de privacidad (responsable, domicilio, correo de contacto).
