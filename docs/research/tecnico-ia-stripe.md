# Investigación técnica: modelos de IA, Stripe y Next.js 16 / Vercel

- **Fecha de consulta:** 15 de diciembre de 2026.
- **Método:** solo documentación oficial; la URL va junto a cada dato. Todo está parafraseado.
- **Frescura de las fuentes:** la herramienta de lectura devolvió copias almacenadas de las páginas. OpenAI, Stripe, Next.js y Vercel: casi todas del 10 al 15-dic-2026 (un par de páginas secundarias son de oct–nov 2026). Anthropic: varias páginas llegaron sin fecha de captura indicada. **Gemini: copias del 1–2-nov-2026** (re-verificar precios antes de decidir por Gemini).
- Varias páginas de OpenAI y Gemini se leyeron a través de un resumen automático de la página, no del texto completo; los precios clave se cruzaron entre dos o tres páginas.
- **Convención:** lo que no pude confirmar en una página oficial dice **no verificado**. Las inferencias propias dicen "inferencia".
- **Precios:** USD por 1 millón de tokens (1M), tarifa estándar, salvo que se indique.
- Las páginas de Claude se leyeron en `platform.claude.com/docs` (es la URL canónica que declara cada página); las mismas páginas aparecen en el buscador bajo `docs.claude.com` (p. ej. https://docs.claude.com/en/docs/about-claude/pricing).

---

## Resumen ejecutivo (10 decisiones)

1. **Migrar ya de `gpt-4o-mini`.** Está marcado como deprecado y se apaga el **14-ene-2027** (aviso del 14-oct-2026); el reemplazo oficial es `gpt-6-luna`. Quedan ~30 días. Fuente: https://developers.openai.com/api/docs/deprecations
2. **Modelos recomendados.** Demo → `gpt-6-luna` ($0.10 entrada / $0.50 salida). Reporte Pro → `gpt-6.1-terra` ($1 / $5), o `gpt-6-luna` si pasa una evaluación de calidad con chats reales. Preguntas → `gpt-6-luna` con prompt caching. Plan B en Anthropic: `claude-haiku-5-5` (mismo precio de lista que Luna) y `claude-sonnet-5-5` para el reporte.
3. **Costo de IA por venta Pro (1 reporte + 10 preguntas):** US$0.02–0.07 con todo en Luna; US$0.07–0.12 con el reporte en Terra. Eso es 0.2–1.5 % de US$8. La comisión de Stripe (5.6–7 % del ticket) pesa mucho más que la IA; para margen total >90 % el presupuesto de IA es de ~US$0.24–0.35 por venta.
4. **Reescribir la capa de IA sobre Responses API** (OpenAI la recomienda para proyectos nuevos): Structured Outputs (`text.format` con `json_schema` estricto), `reasoning.effort` en `none`/`low`, `store: false` y control explícito de la caché (en GPT-6 escribir caché cuesta 1.25×; conviene apagarla en llamadas únicas como el demo).
5. **Privacidad.** OpenAI y Anthropic no entrenan con datos de API por defecto y retienen ~30 días; Zero Data Retention solo se obtiene con aprobación de ventas. En OpenAI hay que mandar `store: false` porque Responses guarda las respuestas por defecto. Gemini: jamás usar el tier gratis con chats reales (ahí sí usan los datos).
6. **Stripe, métodos de pago.** Quitar `payment_method_types` del Checkout: el parámetro fue eliminado en la versión de API `2026-09-30.endive` (el SDK instalado fija `2026-02-25.clover` y todavía lo acepta, pero truena al actualizar). Con métodos dinámicos, Apple Pay y Google Pay aparecen solos en el Checkout alojado, sin registrar dominio.
7. **OXXO es viable pero cambia el flujo.** Requiere MXN, MX$10–10,000, la ficha vence a los 5 días por defecto, **no admite reembolsos**, cuesta 4 % + MX$3 y es de notificación diferida: la sesión termina `complete` con `payment_status: "unpaid"` y el pago se confirma después por `checkout.session.async_payment_succeeded`. Stripe dice que el webhook es obligatorio para métodos diferidos. No activarlo sin ese flujo.
8. **Contador de uso en `metadata`: funciona en papel, pero es frágil.** La API acepta `metadata` al actualizar una Checkout Session y un PaymentIntent, pero no documenta el caso "sesión completada / pago exitoso" (**no verificado**), no hay incremento atómico, y las órdenes gratis (cupón 100 %) **no tienen PaymentIntent**. Mejor un contador atómico en base de datos con `session.id` como llave (Supabase ya está en las dependencias), o al menos serializar escrituras.
9. **Adaptive Pricing: activarlo.** 0 % para el negocio, el cliente paga 2–4 % dentro del tipo de cambio, Stripe lo marca como disponible "globalmente" y no requiere código. Condición: el precio base debe estar en la moneda de liquidación (MXN). Precios manuales en USD/EUR solo si queremos precios "redondos" por región.
10. **Next.js 16 / Vercel.** Borrar la opción `eslint` de `next.config.ts` (eliminada en v16), `next lint` ya no existe, `params`/`searchParams`/`headers()`/`cookies()` solo async, `middleware.ts` ahora es `proxy.ts` (runtime Node). En Vercel: body máximo 4.5 MB, `track()` solo en Pro/Enterprise (2 propiedades por evento en Pro), rate limiting del WAF con 40 reglas en Pro (US$0.50–0.80 por 1M de peticiones permitidas), `x-vercel-ip-country` y `VERCEL_ENV` disponibles.

---

## A) Modelos de IA y precios (dic 2026)

### A1. OpenAI

**Estado de `gpt-4o-mini`**

| Pregunta | Respuesta | Fuente |
| --- | --- | --- |
| ¿Sigue disponible? | Sí según la documentación: su ficha sigue publicada, con el rótulo "Deprecated" (también en el snapshot `gpt-4o-mini-2024-07-18`), y el apagado aún no llega. No hice una llamada de prueba. | https://developers.openai.com/api/docs/models/gpt-4o-mini |
| ¿Fecha de retiro? | **14-ene-2027** para `gpt-4o-mini` y `gpt-4o-mini-2024-07-18`; aviso publicado el 14-oct-2026. | https://developers.openai.com/api/docs/deprecations |
| Reemplazo indicado | `gpt-6-luna`. | https://developers.openai.com/api/docs/deprecations |
| Precio actual | $0.15 entrada / $0.075 entrada cacheada / $0.60 salida; contexto 128,000; salida máx. 16,384. | https://developers.openai.com/api/docs/models/gpt-4o-mini |

- El mismo 14-ene-2027 se apagan `gpt-4o`, `gpt-4.1` y `gpt-4.1-mini` (reemplazo: `gpt-6-luna`). `gpt-5`, `gpt-5-mini` y `gpt-5-nano` ya se apagaron el 11-dic-2026. Fuente: https://developers.openai.com/api/docs/deprecations
- La página de deprecaciones no trae aviso de retiro para Chat Completions como API. Fuente: https://developers.openai.com/api/docs/deprecations

**Lineup vigente (los cuatro "flagship" de la página de modelos)**

| Nivel | Nombre exacto en la API | Entrada | Entrada cacheada | Escritura de caché (30 min / 12 h) | Salida | Contexto / salida máx. | Fuente |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Más barato | `gpt-6-luna` | $0.10 | $0.01 | $0.125 / $0.25 (12 h calculado con el multiplicador 2.5×) | $0.50 | 1,050,000 (entrada máx. 922,000) / 128,000 | https://developers.openai.com/api/docs/models/gpt-6-luna |
| Intermedio bajo | `gpt-6.1-terra` | $1.00 | $0.05 | $1.25 / $2.50 | $5.00 | 1,050,000 / 128,000 | https://developers.openai.com/api/docs/models/gpt-6.1-terra |
| Intermedio ("go-to") | `gpt-6.2-sol` | $2.00 | $0.10 | $2.50 / $5.00 | $10.00 | 1,050,000 (entrada máx. 922,000) / 128,000 | https://developers.openai.com/api/docs/models/gpt-6.2-sol |
| Tope | `gpt-6.3-astra` | $8.00 | $0.40 | $10.00 / $20.00 | $40.00 | 1,050,000 (entrada máx. 922,000) / 128,000 | https://developers.openai.com/api/docs/models/gpt-6.3-astra |

- Los cuatro precios coinciden en tres páginas: precios, lista de modelos y ficha de cada modelo. Fuentes: https://developers.openai.com/api/docs/pricing y https://developers.openai.com/api/docs/models
- Posicionamiento oficial: Luna para tareas acotadas de alto volumen y sensibles a costo; Sol como punto de partida para la mayoría de flujos (esfuerzo medio); Terra rápido y eficiente, con énfasis en redacción natural; Astra para lo más difícil. Fuentes: https://developers.openai.com/api/docs/models y https://developers.openai.com/api/docs/guides/model-selection
- Recargos y descuentos: Batch cuesta la mitad; modo Fast el doble; prompts de más de 272,000 tokens de entrada pagan 2× en entrada/caché y 1.5× en salida (no nos afecta con 45K). Fuentes: https://developers.openai.com/api/docs/models/gpt-6-luna y https://developers.openai.com/api/docs/pricing
- Corte de conocimiento: Luna y Astra 18-may-2026; Terra y Sol 1-jun-2026. Fuentes: fichas de cada modelo (URLs de la tabla).

**Salida JSON / Structured Outputs**

- Los cuatro modelos listan Structured Outputs como soportado. Fuentes: fichas de cada modelo (URLs de la tabla).
- En Responses API se pide con `text.format` = `{ type: "json_schema", name, schema, strict: true }`. En Chat Completions va en `response_format` con `type: "json_schema"` (ahí `strict` vale `false` si no se manda). Fuentes: https://developers.openai.com/api/docs/guides/structured-outputs y https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create/
- El "JSON mode" (`json_object`) solo garantiza JSON válido, no el esquema; OpenAI recomienda Structured Outputs siempre que se pueda. Fuente: https://developers.openai.com/api/docs/guides/structured-outputs
- SDK de JavaScript: `zodTextFormat(schema, nombre)` de `openai/helpers/zod` con `openai.responses.parse()`; el resultado tipado queda en `response.output_parsed`. Fuente: https://developers.openai.com/api/docs/guides/structured-outputs
- Hay que manejar dos casos además del éxito: negativa del modelo (ítem `refusal`) y respuesta truncada (`status: "incomplete"` con motivo `max_output_tokens`). Fuente: https://developers.openai.com/api/docs/guides/structured-outputs

**¿Chat Completions o Responses?**

- OpenAI recomienda Responses para todo proyecto nuevo; Chat Completions sigue soportado y sin fecha de retiro. Fuente: https://developers.openai.com/api/docs/guides/migrate-to-responses
- Los cuatro modelos aceptan ambos endpoints, con matices: en Chat Completions, Luna solo permite function calling con `reasoning_effort: "none"`, y la ficha de Terra dice que el uso de herramientas requiere Responses. Fuentes: https://developers.openai.com/api/docs/models/gpt-6-luna y https://developers.openai.com/api/docs/models/gpt-6.1-terra
- Cambios de código al migrar: `messages` pasa a `input` (más `instructions`), `response_format` pasa a `text.format`, y el texto sale en `response.output_text`. Fuente: https://developers.openai.com/api/docs/guides/migrate-to-responses
- **Ojo con `store`:** Responses guarda cada respuesta al menos 30 días por defecto; se apaga con `store: false`. Fuente: https://developers.openai.com/api/docs/guides/migrate-to-responses

**Razonamiento (afecta el costo de salida)**

- Los tokens de razonamiento se cobran como tokens de salida y aparecen en `output_tokens_details.reasoning_tokens`. `max_output_tokens` limita razonamiento + texto visible juntos. Fuente: https://developers.openai.com/api/docs/guides/reasoning
- Parámetro: `reasoning: { effort }` en Responses, `reasoning_effort` en Chat Completions. Luna y Terra aceptan `none`, `low`, `medium` (default), `high`, `xhigh`, `max`. Sol rechaza `none`. Fuentes: fichas de Luna, Terra y Sol (URLs de la tabla) y https://developers.openai.com/api/docs/guides/reasoning
- Implicación: mis cálculos de costo suponen `effort: "none"` (o `low`) en Luna/Terra. Con `medium` la salida real puede ser varias veces mayor que los ~900/3,000/600 tokens visibles (inferencia; medir con `usage`).

**Prompt caching en GPT-6 (cambió respecto a gpt-4o-mini)**

- Está activo por defecto. En modo implícito OpenAI pone un punto de corte al final del último mensaje elegible y **cobra esos tokens como escritura de caché**. Fuente: https://developers.openai.com/api/docs/guides/prompt-caching
- Precio: escribir cuesta 1.25× la entrada con vida de 30 min y 2.5× con 12 h (no es un cargo adicional: cada token se cobra a una sola tarifa). Leer cuesta 0.1× (Luna) o 0.05× (Astra, Sol y Terra). Fuente: https://developers.openai.com/api/docs/guides/prompt-caching
- Mínimo cacheable: 1,024 tokens visibles. Vida: `30m` por defecto; `12h` solo en Responses. Una lectura renueva la vigencia a por lo menos 30 min. Fuente: https://developers.openai.com/api/docs/guides/prompt-caching
- Control: `prompt_cache_options.mode` = `"implicit"` (default) o `"explicit"`; en explícito se marcan bloques con `prompt_cache_breakpoint: { mode: "explicit" }`. En explícito **sin** puntos de corte la petición no usa caché ni paga escritura. Fuentes: https://developers.openai.com/api/docs/guides/prompt-caching y https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create/
- Medición: `usage.input_tokens_details.cached_tokens` y `.cache_write_tokens` (Responses); en Chat Completions, `usage.prompt_tokens_details.cached_tokens`. Fuentes: mismas dos URLs.
- Otros: el contenido estable va al inicio y lo variable al final; los tokens cacheados siguen contando para el límite TPM; la caché no se comparte entre organizaciones y es compatible con ZDR. Fuente: https://developers.openai.com/api/docs/guides/prompt-caching
- En modelos anteriores (como `gpt-4o-mini`) no hay cargo por escribir caché. Fuente: https://developers.openai.com/api/docs/guides/prompt-caching
- **No verificado:** si cambiar el esquema de salida entre llamadas rompe el prefijo cacheado en OpenAI (la guía solo pide mantener estables herramientas y esquemas). En Claude sí está documentado que lo invalida (ver A2).

### A2. Anthropic (Claude)

**Lineup vigente**

| Modelo | ID exacto en la API | Entrada | Escritura caché 5 min | Escritura caché 1 h | Lectura de caché | Salida | Contexto / salida máx. |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Claude Haiku 5.5 (prompt ≤100,000 tokens) | `claude-haiku-5-5` | $0.10 | $0.125 | $0.20 | $0.01 | $0.50 | 1M / 128K |
| Claude Haiku 5.5 (prompt >100,000 tokens) | `claude-haiku-5-5` | $0.50 | $0.625 | $1.00 | $0.05 | $2.50 | 1M / 128K |
| Claude Sonnet 5.5 | `claude-sonnet-5-5` | $2 | $2.50 | $4 | $0.10 | $10 | 1M / 128K |
| Claude Opus 5.5 | `claude-opus-5-5` | $4 | $5 | $8 | $0.20 | $20 | 1M / 128K |
| Claude Fable 5.2 (tope) | `claude-fable-5-2` | $8 | $10 | $16 | $0.20 | $40 | 1M / 128K |
| Claude Haiku 4.5 (generación anterior) | `claude-haiku-4-5-20251001` | $1 | $1.25 | $2 | $0.10 | $5 | 200K / 64K |

- Fuentes de la tabla: https://platform.claude.com/docs/en/about-claude/models/overview , https://platform.claude.com/docs/en/about-claude/pricing , https://platform.claude.com/docs/en/build-with-claude/prompt-caching y https://platform.claude.com/docs/en/models/haiku-5-5/overview
- Los ID sin fecha son snapshots fijos (desde la generación 4.6). Retiro "no antes de": Opus 5.5 22-sep-2027, Sonnet 5.5 28-sep-2027, Haiku 5.5 7-oct-2027, Fable 5.2 9-nov-2027. Fuente: https://platform.claude.com/docs/en/about-claude/models/overview
- Anthropic sugiere empezar con Opus 5.5 para la mayoría de cargas y usar Haiku 5.5 para alto volumen y baja latencia (clasificación, extracción, ruteo). Fuente: https://platform.claude.com/docs/en/about-claude/models/overview
- **Escalón de precio en Haiku 5.5:** si el prompt pasa de 100,000 tokens (contando todos los tokens de entrada, incluidas lecturas y escrituras de caché, por petición), todo se cobra a $0.50 / $2.50. Fuentes: https://platform.claude.com/docs/en/about-claude/pricing y https://platform.claude.com/docs/en/models/haiku-5-5/overview
- **Tokenizador:** el mismo texto ocupa ~30 % más tokens en Haiku 5.5 que en Haiku 4.5, y 1M de tokens equivale a ~555 mil palabras con el tokenizador actual. Nuestros 45K (medidos con el tokenizador de OpenAI) podrían ser ~55–61K en Claude (inferencia): siguen debajo de 100K, pero un chat grande puede cruzar el escalón. Fuentes: https://platform.claude.com/docs/en/models/haiku-5-5/overview y https://platform.claude.com/docs/en/about-claude/models/overview
- Otros ajustes de precio: Batch 50 % menos; inferencia solo en EE. UU. (`inference_geo: "us"`) 1.1×. Fuente: https://platform.claude.com/docs/en/about-claude/pricing

**Cómo pedir JSON estructurado**

- En Messages API: `output_config: { format: { type: "json_schema", schema } }`. Es estable (sin header beta). Fuente: https://platform.claude.com/docs/en/build-with-claude/structured-outputs
- TypeScript: `zodOutputFormat()` de `@anthropic-ai/sdk/helpers/zod` con `client.messages.parse()`; el resultado validado queda en `parsed_output`. Fuente: misma URL.
- Modelos soportados incluyen `claude-haiku-5-5`, `claude-sonnet-5-5`, `claude-opus-5-5`, `claude-fable-5-2` y `claude-haiku-4-5-20251001`. Fuente: misma URL.
- Límites del esquema: `additionalProperties` debe ser `false` en objetos; no hay esquemas recursivos, `oneOf` ni `not`; `minimum`/`maximum`/`minLength`/`maxLength` no los fuerza la API (el SDK los valida después); `minItems` solo 0 o 1. Fuente: misma URL.
- Costos ocultos: el primer uso de un esquema agrega latencia (se compila una gramática que se guarda 24 h) y se añade un prompt de sistema extra que suma tokens de entrada. Fuente: misma URL.
- **Cambiar `output_config.format` invalida la caché de prompt de ese hilo.** Fuente: misma URL.

**Thinking (afecta el costo de salida)**

- En la serie 5.5 el thinking es adaptativo y viene encendido; sus tokens se cobran como salida aunque el texto no se devuelva. Fuente: https://platform.claude.com/docs/en/build-with-claude/thinking
- Haiku 5.5 acepta `thinking: { type: "disabled" }` (con esfuerzo `high` o menor). Sonnet 5.5, Opus 5.5 y Fable 5.2 no permiten apagarlo. La profundidad se regula con `output_config.effort`. Fuente: misma URL.
- Mandar `temperature`, `top_p` o `top_k` distintos del default devuelve error 400 en estos modelos. Fuente: misma URL.

**Prompt caching**

- Dos formas: automática (un `cache_control: { type: "ephemeral" }` a nivel raíz; el punto de corte se mueve solo al último bloque cacheable) o explícita (`cache_control` en bloques concretos). Máximo 4 puntos de corte. Fuente: https://platform.claude.com/docs/en/build-with-claude/prompt-caching
- TTL: 5 minutos por defecto y se renueva en cada uso sin costo extra; 1 hora con `"ttl": "1h"`. Fuente: misma URL.
- Precio: escribir 1.25× (5 min) o 2× (1 h) de la entrada base. Leer 0.1×, salvo Opus 5.5 y Sonnet 5.5 (0.05×) y Fable 5.2 (0.025×). Fuente: misma URL.
- Mínimo cacheable: 512 tokens en la serie 5.x (incluido Haiku 5.5); 4,096 en Haiku 4.5. Prompts más cortos se procesan sin caché y sin error. Fuente: misma URL.
- Orden del prefijo: `tools` → `system` → `messages`; un cambio en un nivel invalida ese nivel y los siguientes. Fuente: misma URL.
- Medición: `cache_creation_input_tokens`, `cache_read_input_tokens` e `input_tokens` (este último solo cuenta lo que va después del último punto de corte); el total de entrada es la suma de los tres. Fuente: misma URL.
- Aislamiento: nunca se comparte entre organizaciones, y en la API de Claude además se aísla por workspace. Es elegible para ZDR. Fuente: misma URL.

### A3. Google Gemini (copias del 1–2-nov-2026)

| Rol | Modelo (código) | Entrada | Salida (incluye thinking) | Entrada cacheada | Notas | Fuente |
| --- | --- | --- | --- | --- | --- | --- |
| Barato vigente | `gemini-3.5-flash-lite` | $0.30 | $2.50 | $0.03 | Lanzado 21-jul-2026, sin fecha de apagado; contexto 1M, salida 64K; thinking por defecto `minimal`. | https://ai.google.dev/gemini-api/docs/pricing , https://ai.google.dev/gemini-api/docs/whats-new-gemini-3.6 |
| Intermedio vigente | `gemini-3.8-flash` | $0.75 hasta 31-dic-2026; **$1.50 desde 1-ene-2027** | $3.75; **$7.50 desde 1-ene-2027** | $0.075; $0.15 desde 1-ene-2027 | Estable, lanzado 2-sep-2026; 1,048,576 de entrada / 65,536 de salida; thinking `low`/`medium` (default)/`high`; soporta structured outputs. | https://ai.google.dev/gemini-api/docs/pricing , https://ai.google.dev/gemini-api/docs/models/gemini-3.8-flash |
| Intermedio anterior | `gemini-3.6-flash` | Igual que 3.8 Flash | Igual | Igual | Google lo llama generación previa, sigue soportado. | https://ai.google.dev/gemini-api/docs/pricing , https://ai.google.dev/gemini-api/docs/whats-new-gemini-3.6 |
| Tope | `gemini-4-argon` | $4.00 (desde 1-dic-2026) | $20.00 | $0.20 | Solo caché implícita. | https://ai.google.dev/gemini-api/docs/pricing |

- Baratos antiguos aún listados: `gemini-3.1-flash-lite` a $0.25 / $1.50 (apagado no antes del 7-may-2027; reemplazo `gemini-3.5-flash-lite`) y `gemini-2.5-flash-lite` a $0.10 / $0.40 (sin fecha anunciada). No los recomiendo para algo nuevo. Fuentes: https://ai.google.dev/gemini-api/docs/pricing y https://ai.google.dev/gemini-api/docs/deprecations
- Caché implícita: activa por defecto en 2.5 y posteriores, sin garantía de ahorro; mínimo 4,096 tokens en 3.8/3.6 Flash (para 3.5 Flash-Lite la página no da cifra: **no verificado**). Caché explícita: beta, TTL 1 h por defecto, cobra almacenamiento ($1.00 por 1M de tokens por hora en 3.5 Flash-Lite). Fuentes: https://ai.google.dev/gemini-api/docs/generate-content/caching y https://ai.google.dev/gemini-api/docs/pricing
- Datos: en el tier de pago los prompts no se usan para mejorar productos; **en el tier gratis sí**. Fuente: https://ai.google.dev/gemini-api/docs/pricing

### A4. Costo por llamada (USD) — tabla y aritmética

**Supuestos**

- Perfiles: demo 8,000 entrada / 900 salida; reporte Pro 45,000 / 3,000; pregunta 45,000 / 600.
- Con caché: de los 45,000 tokens de la pregunta, 44,000 son prefijo estable (instrucciones + chat) y 1,000 son lo nuevo (la pregunta).
- Los tokens de salida ya incluyen cualquier razonamiento (es decir, se asume razonamiento apagado o mínimo).
- Mismos conteos de tokens para todos los proveedores (en Claude el conteo real sería mayor; ver nota al final).
- Fórmula: `costo = tokens_entrada × precio_entrada / 1M + tokens_salida × precio_salida / 1M`. Con caché: `44,000 × precio_caché / 1M + 1,000 × precio_entrada / 1M + salida`.

**Precios usados (por 1M)**

| Modelo | Entrada | Lectura de caché | Escritura de caché (TTL corto) | Salida |
| --- | --- | --- | --- | --- |
| `gpt-6-luna` | 0.10 | 0.01 | 0.125 | 0.50 |
| `gpt-6.1-terra` | 1.00 | 0.05 | 1.25 | 5.00 |
| `gpt-6.2-sol` | 2.00 | 0.10 | 2.50 | 10.00 |
| `claude-haiku-5-5` | 0.10 | 0.01 | 0.125 | 0.50 |
| `claude-sonnet-5-5` | 2.00 | 0.10 | 2.50 | 10.00 |
| `gemini-3.5-flash-lite` | 0.30 | 0.03 | sin recargo publicado (caché implícita) | 2.50 |
| `gemini-3.8-flash` (precio 2027) | 1.50 | 0.15 | sin recargo publicado | 7.50 |
| `gpt-4o-mini` (referencia actual) | 0.15 | 0.075 | sin recargo | 0.60 |

**Tabla de costo por llamada**

| Modelo | Demo (8K / 900) | Reporte Pro (45K / 3K) | Pregunta sin caché (45K / 600) | Pregunta con caché (acierto) | Pregunta que escribe caché (fallo) |
| --- | --- | --- | --- | --- | --- |
| `gpt-6-luna` | 0.00125 | 0.00600 | 0.00480 | 0.00084 | 0.00590 |
| `gpt-6.1-terra` | 0.01250 | 0.06000 | 0.04800 | 0.00620 | 0.05900 |
| `gpt-6.2-sol` | 0.02500 | 0.12000 | 0.09600 | 0.01240 | 0.11800 |
| `claude-haiku-5-5` | 0.00125 | 0.00600 | 0.00480 | 0.00084 | 0.00590 |
| `claude-sonnet-5-5` | 0.02500 | 0.12000 | 0.09600 | 0.01240 | 0.11800 |
| `gemini-3.5-flash-lite` | 0.00465 | 0.02100 | 0.01500 | 0.00312 | 0.01500 |
| `gemini-3.8-flash` (2027) | 0.01875 | 0.09000 | 0.07200 | 0.01260 | 0.07200 |
| `gpt-4o-mini` (hoy) | 0.00174 | 0.00855 | 0.00711 | 0.00381 | 0.00711 |

Topes, solo como referencia: `gpt-6.3-astra` 0.10 / 0.48 / 0.384 / 0.0496; `claude-opus-5-5` 0.05 / 0.24 / 0.192 / 0.0248 (demo / reporte / pregunta sin caché / con caché).

**Aritmética**

- `gpt-6-luna` (y `claude-haiku-5-5`, mismos precios de lista):
  - Demo: 8,000×0.10/1M + 900×0.50/1M = 0.0008 + 0.00045 = **0.00125**
  - Reporte: 45,000×0.10/1M + 3,000×0.50/1M = 0.0045 + 0.0015 = **0.0060**
  - Pregunta sin caché: 45,000×0.10/1M + 600×0.50/1M = 0.0045 + 0.0003 = **0.0048**
  - Pregunta con caché: 44,000×0.01/1M + 1,000×0.10/1M + 600×0.50/1M = 0.00044 + 0.0001 + 0.0003 = **0.00084**
  - Pregunta que escribe caché: 44,000×0.125/1M + 0.0001 + 0.0003 = 0.0055 + 0.0004 = **0.0059**
- `gpt-6.1-terra`:
  - Demo: 8,000×1.00/1M + 900×5.00/1M = 0.008 + 0.0045 = **0.0125**
  - Reporte: 45,000×1.00/1M + 3,000×5.00/1M = 0.045 + 0.015 = **0.060**
  - Pregunta sin caché: 0.045 + 600×5.00/1M = 0.045 + 0.003 = **0.048**
  - Pregunta con caché: 44,000×0.05/1M + 1,000×1.00/1M + 0.003 = 0.0022 + 0.001 + 0.003 = **0.0062**
  - Pregunta que escribe caché: 44,000×1.25/1M + 0.001 + 0.003 = 0.055 + 0.004 = **0.059**
- `gpt-6.2-sol` (y `claude-sonnet-5-5`, mismos precios de lista):
  - Demo: 8,000×2.00/1M + 900×10.00/1M = 0.016 + 0.009 = **0.025**
  - Reporte: 45,000×2.00/1M + 3,000×10.00/1M = 0.09 + 0.03 = **0.12**
  - Pregunta sin caché: 0.09 + 600×10.00/1M = 0.09 + 0.006 = **0.096**
  - Pregunta con caché: 44,000×0.10/1M + 1,000×2.00/1M + 0.006 = 0.0044 + 0.002 + 0.006 = **0.0124**
  - Pregunta que escribe caché: 44,000×2.50/1M + 0.002 + 0.006 = 0.11 + 0.008 = **0.118**
- `gemini-3.5-flash-lite`:
  - Demo: 8,000×0.30/1M + 900×2.50/1M = 0.0024 + 0.00225 = **0.00465**
  - Reporte: 45,000×0.30/1M + 3,000×2.50/1M = 0.0135 + 0.0075 = **0.021**
  - Pregunta sin caché: 0.0135 + 600×2.50/1M = 0.0135 + 0.0015 = **0.015**
  - Pregunta con caché: 44,000×0.03/1M + 1,000×0.30/1M + 0.0015 = 0.00132 + 0.0003 + 0.0015 = **0.00312**
- `gemini-3.8-flash` (2027):
  - Demo: 8,000×1.50/1M + 900×7.50/1M = 0.012 + 0.00675 = **0.01875**
  - Reporte: 45,000×1.50/1M + 3,000×7.50/1M = 0.0675 + 0.0225 = **0.09**
  - Pregunta sin caché: 0.0675 + 600×7.50/1M = 0.0675 + 0.0045 = **0.072**
  - Pregunta con caché: 44,000×0.15/1M + 1,000×1.50/1M + 0.0045 = 0.0066 + 0.0015 + 0.0045 = **0.0126**
- `gpt-4o-mini` (hoy):
  - Demo: 8,000×0.15/1M + 900×0.60/1M = 0.0012 + 0.00054 = **0.00174**
  - Reporte: 45,000×0.15/1M + 3,000×0.60/1M = 0.00675 + 0.0018 = **0.00855**
  - Pregunta sin caché: 0.00675 + 600×0.60/1M = 0.00675 + 0.00036 = **0.00711**
  - Pregunta con caché: 44,000×0.075/1M + 1,000×0.15/1M + 0.00036 = 0.0033 + 0.00015 + 0.00036 = **0.00381**

**Costo por venta Pro = 1 reporte + 10 preguntas (USD y % de US$8)**

- "Sin caché" = reporte + 10 preguntas a precio normal.
- "Con caché realista" = reporte sin caché + la 1.ª pregunta escribe la caché + 9 aciertos. (El reporte y las preguntas usan esquemas de salida distintos, así que no comparten caché.)
- "Peor caso" = caché activa pero las 10 preguntas fallan y reescriben (usuario que deja pasar el TTL entre preguntas).

| Configuración | Sin caché | Con caché realista | Peor caso |
| --- | --- | --- | --- |
| Todo `gpt-6-luna` (o todo `claude-haiku-5-5`) | 0.0540 (0.67 %) | 0.0195 (0.24 %) | 0.0650 (0.81 %) |
| Reporte `gpt-6.1-terra` + preguntas `gpt-6-luna` | 0.1080 (1.35 %) | 0.0735 (0.92 %) | 0.1190 (1.49 %) |
| Reporte `gpt-6.2-sol` + preguntas `gpt-6-luna` | 0.1680 (2.10 %) | 0.1335 (1.67 %) | 0.1790 (2.24 %) |
| Reporte `claude-sonnet-5-5` + preguntas `claude-haiku-5-5` | 0.1680 (2.10 %) | 0.1335 (1.67 %) | 0.1790 (2.24 %) |
| Todo `gemini-3.5-flash-lite` | 0.1710 (2.14 %) | 0.0641 (0.80 %) | 0.1710 (2.14 %) |
| Todo `gpt-6.1-terra` | 0.5400 (6.75 %) | 0.1748 (2.19 %) | 0.6500 (8.13 %) |
| Todo `gemini-3.8-flash` (2027) | 0.8100 (10.12 %) | 0.2754 (3.44 %) | 0.8100 (10.12 %) |
| Todo `gpt-6.2-sol` (o todo `claude-sonnet-5-5`) | 1.0800 (13.50 %) | 0.3496 (4.37 %) | 1.3000 (16.25 %) |
| Hoy: todo `gpt-4o-mini` | 0.0796 (1.00 %) | 0.0500 (0.62 %) | 0.0796 (1.00 %) |

Ejemplo de la fila mixta: 0.060 (reporte Terra) + 0.0059 (1.ª pregunta Luna, escribe) + 9 × 0.00084 = 0.060 + 0.0059 + 0.00756 = **0.0735**.

**Notas de sensibilidad**

- Claude con +35 % de tokens (inferencia a partir del dato del tokenizador): todo Haiku sin caché ≈ 0.073; reporte Sonnet ≈ 0.162.
- Demos gratis: 100 demos cuestan US$0.125 en Luna, US$0.465 en Gemini 3.5 Flash-Lite, US$1.25 en Terra y US$2.50 en Sol.
- Razonamiento: si un modelo razona, la salida cobrada crece. En Sol y Sonnet 5.5 no se puede apagar (ver A1 y A2), así que sus filas son un piso.

### A5. Recomendación

**Presupuesto.** Con ticket de MX$149 (~US$8):

- Comisión de Stripe con tarjeta: 3.6 % + MX$3 = MX$8.36 (5.6 % del ticket). Con OXXO: 4 % + MX$3 = MX$8.96 (6.0 %). Fuente: https://stripe.com/en-mx/pricing
- Si además aplica IVA de 16 % sobre la comisión (**no verificado** en esa página): MX$9.70 (6.5 %) con tarjeta y MX$10.39 (7.0 %) con OXXO.
- Para margen total >90 %, la IA puede gastar entre 3.0 % y 4.4 % del ticket: **US$0.24–0.35 por venta**.

**Elección**

| Uso | Modelo | Costo | Por qué |
| --- | --- | --- | --- |
| Demo gratis | `gpt-6-luna` | US$0.00125 por demo | Es el reemplazo oficial de `gpt-4o-mini`, más barato que el actual (0.00174) y con structured outputs. El costo del demo es lo que escala con tráfico no pagado. |
| Reporte Pro | `gpt-6.1-terra` | US$0.060 por reporte | Es el producto que se cobra; Terra cuesta 10× Luna pero sigue siendo 0.75 % del ticket. Si una evaluación a ciegas no muestra diferencia, usar Luna (US$0.006). Subir a `gpt-6.2-sol` (US$0.12) solo si Terra no alcanza. |
| Preguntas Pro | `gpt-6-luna` con caché | US$0.0008 con acierto; US$0.0048–0.0059 sin él | 10 preguntas cuestan a lo mucho US$0.059 aunque la caché nunca acierte. El margen no depende de que la caché funcione. |

- Total por venta con esta mezcla: **US$0.07–0.12 (0.9–1.5 % del ticket)**. Margen después de Stripe e IA: ~92–93 %, incluso con 10 preguntas y cero aciertos de caché.
- Lo que **no** cumple el objetivo: todo en `gpt-6.2-sol`, `claude-sonnet-5-5` o `gemini-3.8-flash` sin caché (10–16 % del ticket). Todo en Terra solo cumple si la caché acierta.
- **Por qué OpenAI y no cambiar de proveedor:** el código ya usa el SDK `openai`; Luna y Haiku 5.5 cuestan lo mismo de lista; y la caché de OpenAI dura 30 min por defecto contra 5 min en Claude (1 h en Claude cuesta 2× la escritura), lo que encaja mejor con un usuario que tarda minutos entre preguntas. Fuentes: A1 y A2.
- **Plan B (Anthropic):** `claude-haiku-5-5` para demo y preguntas (thinking apagado, caché con `ttl: "1h"`: la primera pregunta costaría ~US$0.0092) y `claude-sonnet-5-5` para el reporte (~US$0.12–0.16). Cuidar el escalón de 100K tokens de Haiku.
- **Lo que no pude verificar:** que Terra escriba mejores reportes en español que Luna. La documentación solo da el posicionamiento comercial. Antes de fijar el modelo del reporte conviene correr 10–20 chats reales por ambos y comparar.

**Configuración concreta sugerida (OpenAI, Responses API)**

- `model`: `gpt-6-luna` o `gpt-6.1-terra`; `reasoning: { effort: "none" }` (subir a `low` solo si la calidad lo pide).
- `text: { format: zodTextFormat(Esquema, "nombre") }` con `responses.parse()`.
- `max_output_tokens` holgado (p. ej. 1,500 demo / 5,000 reporte / 1,200 pregunta) y manejo de `incomplete`.
- `store: false` siempre.
- Demo y reporte (llamadas únicas): `prompt_cache_options: { mode: "explicit" }` sin puntos de corte, para no pagar 1.25× de escritura.
- Preguntas: instrucciones + chat al inicio (idénticos byte a byte entre preguntas) y la pregunta al final; dejar el modo implícito o marcar un punto de corte tras el chat.
- Registrar `usage` (entrada, cacheados, escritura, salida, razonamiento) por llamada para validar estos números con tráfico real.
- **Actualizar el SDK:** el `openai` instalado (6.35.0) no tiene `prompt_cache_options` en sus tipos ni los nombres `gpt-6-*` (verificado en `node_modules`); sí trae `responses.parse` y `zodTextFormat`.

### A6. Política de datos de las APIs

| Tema | OpenAI | Anthropic |
| --- | --- | --- |
| ¿Entrenan con datos de la API por defecto? | No (así desde el 1-mar-2023); solo si el cliente lo activa explícitamente. Fuentes: https://developers.openai.com/api/docs/guides/your-data y https://openai.com/api-data-privacy | No: los datos retenidos nunca se usan para entrenar sin permiso expreso. Fuente: https://platform.claude.com/docs/en/manage-claude/api-and-data-retention |
| Retención estándar | Registros de monitoreo de abuso (prompts, respuestas y metadatos derivados) hasta 30 días por defecto; más si la ley lo exige o para proteger el servicio. Fuente: https://developers.openai.com/api/docs/guides/your-data | Entradas y salidas se borran del backend dentro de los 30 días siguientes. Fuente: https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data |
| Almacenamiento adicional por diseño de la API | Responses guarda las respuestas ≥30 días por defecto (`store: true`); se evita con `store: false`. Archivos, conversaciones, batches y similares se guardan hasta borrarlos. Fuentes: https://developers.openai.com/api/docs/guides/migrate-to-responses y https://developers.openai.com/api/docs/guides/your-data | Messages API no guarda estado. Sí retienen: Batch (29 días), Files API (hasta borrar), ejecución de código (hasta 30 días). Fuente: https://platform.claude.com/docs/en/manage-claude/api-and-data-retention |
| Excepciones de retención larga | Imágenes y archivos se escanean (CSAM) y lo marcado se retiene aun con ZDR. Fuente: https://developers.openai.com/api/docs/guides/your-data | Contenido marcado por violar la política de uso: entradas y salidas hasta 2 años y puntajes de clasificación hasta 7 años. Fuente: https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data |
| ¿Existe Zero Data Retention? | Sí. ZDR saca el contenido de los registros de abuso y fuerza `store: false`. También existe "Modified Abuse Monitoring". Fuente: https://developers.openai.com/api/docs/guides/your-data | Sí ("Legacy ZDR"): no se guardan prompts ni respuestas en reposo después de responder. Cubre Messages y conteo de tokens. Fuente: https://platform.claude.com/docs/en/manage-claude/api-and-data-retention |
| Cómo se obtiene | Requiere aprobación previa de OpenAI y requisitos adicionales; se pide al equipo de ventas. Fuente: https://developers.openai.com/api/docs/guides/your-data | Se solicita al equipo de ventas (https://claude.com/contact-sales) y se habilita por organización. Fuente: https://platform.claude.com/docs/en/manage-claude/api-and-data-retention |
| Caché y structured outputs bajo ZDR | La caché de prompt es compatible con ZDR (guarda tensores cifrados, no texto). Fuente: https://developers.openai.com/api/docs/guides/prompt-caching | Caché elegible (solo representaciones en memoria durante el TTL). Structured outputs elegible con salvedad: el esquema JSON se guarda hasta 24 h. Fuente: https://platform.claude.com/docs/en/manage-claude/api-and-data-retention |

Implicaciones para un producto que procesa chats de terceros:

- Sin ZDR, el texto del chat vive hasta 30 días en el proveedor. Hay que decirlo en el aviso de privacidad.
- En OpenAI, `store: false` evita la copia adicional de Responses; no cambia los 30 días del monitoreo de abuso.
- No poner datos personales en nombres de campos ni en `enum` del esquema JSON (Anthropic guarda los esquemas aparte del contenido). Fuente: https://platform.claude.com/docs/en/manage-claude/api-and-data-retention
- ZDR es un trámite comercial en ambos; para un producto pequeño hay que asumir que no se tendrá al inicio (inferencia).

---

## B) Stripe

Versión de API que muestran hoy los ejemplos de la referencia: `2026-11-18.endive`. Fuente: https://docs.stripe.com/api/checkout/sessions/create
SDK instalado en el repo: `stripe` 20.4.1, que fija `2026-02-25.clover` (verificado en `node_modules`).

### B1. Omitir `payment_method_types` y wallets

- Si se omite, Checkout decide los métodos elegibles a partir de lo activado en el Dashboard (https://dashboard.stripe.com/settings/payment_methods) y los ordena por sesión. Fuente: https://docs.stripe.com/payments/payment-methods/dynamic-payment-methods
- Criterios de elegibilidad: método activado, soporte en el país de la cuenta y en el producto, moneda de la sesión, monto final (con impuestos y descuentos), país del cliente y parámetros como `setup_future_usage` o captura manual. Fuente: misma URL.
- **Cambio que rompe:** desde la versión `2026-09-30.endive`, mandar `payment_method_types` al crear una Checkout Session devuelve error 400. La propiedad con el mismo nombre sigue apareciendo en la respuesta, ya calculada. Fuente: https://docs.stripe.com/changelog/endive/2026-09-30/remove-payment-method-types-checkout-sessions
- Alternativas: omitirlo; `excluded_payment_method_types` para quitar métodos puntuales; o `allowed_payment_method_types` (nuevo en esa versión), que actúa como filtro sobre lo elegible y descarta en silencio lo incompatible. Fuentes: misma URL y https://docs.stripe.com/api/checkout/sessions/create
- La guía de migración dice que en Checkout basta con borrar el parámetro (sin añadir `automatic_payment_methods`). También advierte no migrar a ciegas si el código entrega el producto con el resultado inmediato sin revisar `payment_status`: con métodos dinámicos puede colarse un método diferido. Fuente: https://docs.stripe.com/payments/payment-methods/dynamic-payment-methods
- Para seguir "solo tarjeta": dejar activadas solo tarjetas y wallets en el Dashboard, o excluir por sesión (`excluded_payment_method_types: ["oxxo"]`, que ya existe en los tipos del SDK instalado).
- **Apple Pay:** en Checkout alojado y Payment Links funciona sin configuración extra; registrar dominio solo hace falta con Elements o Checkout embebido. Fuente: https://docs.stripe.com/apple-pay?platform=web
- **Google Pay:** se activa en la configuración de métodos de pago y en Checkout no requiere código. El registro de dominios aplica a Elements y al Checkout embebible. Fuentes: https://docs.stripe.com/google-pay?platform=web y https://docs.stripe.com/payments/payment-methods/pmd-registration
- Ambos solo se muestran si el dispositivo/navegador cumple los requisitos; no se pueden excluir con `excluded_payment_method_types` (se controlan con opciones de wallet). Fuentes: https://docs.stripe.com/apple-pay?platform=web y https://docs.stripe.com/payments/payment-methods/dynamic-payment-methods

### B2. OXXO en Checkout

| Tema | Dato | Fuente |
| --- | --- | --- |
| Cuenta | La guía de Checkout lista México como ubicación soportada. La ficha general además lista EE. UU., Canadá y Singapur. | https://docs.stripe.com/payments/oxxo/accept-a-payment?payment-ui=checkout , https://docs.stripe.com/payments/oxxo |
| Moneda | Solo `mxn`; todos los `line_items` en la misma moneda. | https://docs.stripe.com/payments/oxxo/accept-a-payment?payment-ui=checkout |
| Modo | Solo `payment`, con ítems de pago único (ni `setup` ni `subscription`). | misma URL |
| Monto | Mínimo MX$10.00, máximo MX$10,000.00. MX$149 entra. | https://docs.stripe.com/payments/oxxo |
| Activación | Desde el Dashboard (métodos dinámicos); inmediata pero sujeta a revisión. Hay lista de giros (MCC) prohibidos o restringidos que conviene revisar. | https://docs.stripe.com/payments/oxxo |
| Tipo | Voucher de un solo uso con confirmación diferida: el cliente recibe una ficha con referencia y paga en efectivo en tienda. | https://docs.stripe.com/payments/oxxo |
| Vencimiento | 5 días por defecto; configurable de 1 a 7 con `payment_method_options[oxxo][expires_after_days]`. Vence a las 23:59 hora de Ciudad de México del día de vencimiento. | https://docs.stripe.com/payments/oxxo/accept-a-payment?payment-ui=checkout |
| Confirmación | Llega al siguiente día hábil después del pago en tienda. | https://docs.stripe.com/payments/oxxo |
| Reembolsos y disputas | **No se pueden reembolsar** pagos OXXO (hay que compensar por fuera) y no hay disputas. | https://docs.stripe.com/payments/oxxo |
| Comisión | 4 % + MX$3.00. | https://stripe.com/en-mx/pricing |
| Liquidación | Pagos de martes a jueves se liquidan el lunes siguiente; de viernes a lunes, el miércoles siguiente. | https://docs.stripe.com/payments/oxxo |

**Eventos de webhook** (fuente: https://docs.stripe.com/payments/oxxo/accept-a-payment?payment-ui=checkout)

| Evento | Qué significa | Qué hacer |
| --- | --- | --- |
| `checkout.session.completed` | El cliente envió el formulario y Stripe generó la ficha. Todavía no hay dinero. | Esperar; opcionalmente mandar la liga de la ficha. |
| `checkout.session.async_payment_succeeded` | El cliente pagó en tienda; el PaymentIntent pasa a `succeeded`. | Entregar el producto. |
| `checkout.session.async_payment_failed` | La ficha venció o el pago falló; el PaymentIntent vuelve a `requires_payment_method`. | Avisar al cliente y pedir que compre de nuevo. |

- A nivel PaymentIntent: `payment_intent.requires_action` al emitir la ficha y `payment_intent.succeeded` cuando se procesa el efectivo. Fuente: https://docs.stripe.com/payments/oxxo
- **Valor de `payment_status`:** la referencia define `unpaid` como "fondos aún no disponibles" y `status: complete` como sesión terminada cuyo pago puede seguir en proceso; la guía de entrega usa `payment_status != "unpaid"` como condición. Con OXXO, entonces, la sesión queda `status: "complete"` + `payment_status: "unpaid"` hasta el pago, y `paid` después. La guía de OXXO no imprime el literal: es una lectura de la referencia, no una cita. Fuentes: https://docs.stripe.com/api/checkout/sessions/object y https://docs.stripe.com/checkout/fulfillment
- **Regreso al sitio:** la guía dice que, tras enviar el formulario, el cliente es redirigido a la página de la ficha alojada por Stripe (`hosted_voucher_url`). No dice si después llega a `success_url`: **no verificado**; probar en sandbox. Fuente: https://docs.stripe.com/payments/oxxo/accept-a-payment?payment-ui=checkout
- Stripe puede mandar el correo con instrucciones de pago si se activa en la configuración de correos del Dashboard. Fuente: misma URL.

### B3. ¿Se puede actualizar `metadata` después del pago?

- **Checkout Session:** existe `POST /v1/checkout/sessions/:id` y acepta `metadata` (el método se agregó en la versión `2024-09-30.acacia` justo para eso). La referencia pone condiciones a otros parámetros (`collected_information` solo en modos embebidos; `payment_intent_data` solo con la sesión activa) pero **no indica ninguna restricción de estado para `metadata`**. Fuentes: https://docs.stripe.com/api/checkout/sessions/update y https://docs.stripe.com/changelog/acacia/2024-09-30/checkout-update-method
- **PaymentIntent:** `POST /v1/payment_intents/:id` acepta `metadata`; la referencia tampoco restringe por estado. Fuente: https://docs.stripe.com/api/payment_intents/update
- **Conclusión honesta:** ninguna de las dos referencias confirma ni prohíbe el caso "sesión `complete`" o "PaymentIntent `succeeded`". Queda como **no verificado**; se confirma en un minuto en sandbox (pagar con 4242…, luego actualizar `metadata` en ambos objetos).
- Límites y comportamiento de `metadata`: 50 llaves, llave de hasta 40 caracteres, valor de hasta 500; los updates hacen merge (una llave se borra mandándola vacía); solo se devuelve con llave secreta. Fuente: https://docs.stripe.com/metadata
- La metadata no se copia sola entre objetos. Excepción: la del PaymentIntent se copia al Charge una sola vez, al crearlo. Para poner metadata en el PaymentIntent desde Checkout se usa `payment_intent_data.metadata`. Fuente: https://docs.stripe.com/metadata
- Límites de tasa: 1,000 updates por PaymentIntent por hora; 100 peticiones/s globales en live y 25/s en sandbox; dos escrituras simultáneas al mismo objeto pueden fallar con 429 `lock_timeout`. Fuente: https://docs.stripe.com/rate-limits
- **Riesgos como contador de uso:** (1) no hay incremento atómico: leer-sumar-escribir permite que dos peticiones simultáneas gasten una sola pregunta; (2) una compra gratis no tiene PaymentIntent (ver B5), así que el contador debe poder vivir en la sesión; (3) cada pregunta agrega 1–2 llamadas a Stripe.
- **Recomendación:** usar Stripe como fuente de verdad del pago y llevar el contador en una base con incremento atómico, con `session.id` como llave. Si se conserva la metadata, serializar por compra y reintentar los 429.

### B4. `price_data` inline: limitaciones

- Sirve para crear el Price al vuelo cuando el monto no se conoce de antemano. Se manda `price` o `price_data`, no ambos. Fuente: https://docs.stripe.com/api/checkout/sessions/create
- Campos: `currency` y `unit_amount` (o `unit_amount_decimal`) obligatorios, más `product` o `product_data` (con `name` obligatorio; hasta 8 imágenes; `unit_label` de máx. 12 caracteres). Fuente: misma URL.
- `tax_behavior` no se puede cambiar una vez fijado en `inclusive` o `exclusive`. Fuente: misma URL.
- No acepta `currency_options`: un precio inline tiene una sola moneda por sesión, así que los precios manuales multimoneda requieren un Price guardado o elegir la moneda en el servidor (se deduce de la lista de campos de la referencia). Fuente: misma URL.
- Con Adaptive Pricing, la moneda del `price_data` debe ser una moneda de liquidación de la cuenta. Fuente: https://docs.stripe.com/payments/currencies/localize-prices/adaptive-pricing
- Máximo 100 `line_items` en modo `payment`. Fuente: https://docs.stripe.com/api/checkout/sessions/create
- **No verificado** (no lo encontré en la referencia): que los precios y productos inline queden archivados, no sean reutilizables y no aparezcan en el catálogo, y cómo afecta eso a cupones limitados a productos.
- Ventaja práctica: sandbox y live tienen objetos separados, así que un Price guardado obliga a un ID por ambiente; inline evita esa variable. Fuente (separación de modos): https://docs.stripe.com/keys

### B5. Códigos de promoción de 100 %

- Las órdenes sin costo funcionan en modo `payment` con ítems de precio 0 o con un cupón/código que cubra el total; requieren versión de API `2023-08-16` o posterior. Fuente: https://docs.stripe.com/payments/checkout/no-cost-orders
- Se crea un cupón (`percent_off=100`, `duration=once`), un código de promoción encima, y se habilita el campo con `allow_promotion_codes: true` (o se aplica directo con `discounts`, máximo uno). Fuentes: misma URL y https://docs.stripe.com/api/checkout/sessions/create
- Si el total es 0, Checkout no pide método de pago. Fuente: https://docs.stripe.com/payments/checkout/no-cost-orders
- **No se crea PaymentIntent:** las sesiones gratis completadas no tienen uno asociado; hay que entregar con `checkout.session.completed`, no con eventos de PaymentIntent. Fuente: misma URL.
- **Valor exacto de `payment_status`: no verificado.** La guía no lo dice, y la referencia describe `no_payment_required` solo para modo `setup` y anclas de facturación. Lo seguro es lo que hace la guía de entrega: tratar como pagado todo lo que no sea `"unpaid"` y, si importa distinguir, mirar `amount_total === 0`. Fuentes: https://docs.stripe.com/api/checkout/sessions/object y https://docs.stripe.com/checkout/fulfillment
- Detalle: en sesiones que no crean Customer (invitado), los códigos limitados a clientes nuevos salen como inválidos. Fuente: https://docs.stripe.com/api/checkout/sessions/create
- Detalle: cuando la sesión se arma con ítems de precio 0 y no se pasa `customer`, Stripe crea un Customer automáticamente (no hay compra como invitado en ese caso). Fuente: https://docs.stripe.com/payments/checkout/no-cost-orders
- Las órdenes gratis se ven en https://dashboard.stripe.com/no-cost-orders . Fuente: https://docs.stripe.com/payments/checkout/no-cost-orders

### B6. Adaptive Pricing

- **Qué es:** Checkout muestra y cobra en la moneda local del comprador (más de 150 países), calculando el precio al momento con un tipo de cambio garantizado 24 horas. Stripe elige la moneda según características de la sesión. Fuentes: https://docs.stripe.com/payments/currencies/localize-prices/adaptive-pricing y https://support.stripe.com/questions/adaptive-pricing
- **Costo:** 0 % para el negocio. El comprador paga 2–4 % incluido en el tipo de cambio que ve, y puede elegir pagar en la moneda original sin ese cargo. Fuente: https://docs.stripe.com/payments/currencies/localize-prices/adaptive-pricing
- **Liquidación:** el negocio recibe el monto que fijó, en su moneda de liquidación; Stripe absorbe el riesgo cambiario. Fuentes: https://support.stripe.com/questions/adaptive-pricing y https://docs.stripe.com/payments/currencies/localize-prices
- **Disponibilidad:** la tabla comparativa dice "Globally". Las únicas salvedades por país que encontré son para India. **No hay mención explícita de México como cuenta elegible o excluida**; confirmar en https://dashboard.stripe.com/settings/adaptive-pricing . Fuentes: https://docs.stripe.com/payments/currencies/localize-prices y https://docs.stripe.com/payments/currencies/localize-prices/adaptive-pricing
- **Integraciones:** Checkout, Payment Links (siempre activo) y Elements con Checkout Sessions. No aplica con Elements + Payment Intents. Fuente: https://docs.stripe.com/payments/currencies/localize-prices/adaptive-pricing
- **Requisito:** la moneda del precio (Price guardado o `price_data`) debe ser una de las monedas de liquidación de la cuenta. Con precio en MXN y cuenta mexicana se cumple. Fuente: misma URL.
- **No aplica cuando:** el Price ya define esa moneda local en `currency_options` (gana el precio manual; el resto de monedas sí se convierte) o la sesión usa `capture_method: manual`. Fuente: misma URL.
- **Control:** interruptor en el Dashboard y parámetro `adaptive_pricing` por sesión. Fuentes: misma URL y https://docs.stripe.com/api/checkout/sessions/create
- **En los datos:** la sesión y el PaymentIntent siguen en la moneda de integración; lo que vio el cliente viene en `presentment_details` (`presentment_amount`, `presentment_currency`). Fuente: https://docs.stripe.com/payments/currencies/localize-prices/adaptive-pricing
- **Reembolsos:** se devuelve al cliente exactamente lo que pagó, con el mismo tipo de cambio. Fuente: misma URL.
- **Prueba:** `customer_email` con sufijo de país, p. ej. `test+location_FR@example.com`. Fuente: misma URL.

**¿Conviene frente a precios manuales (MXN/USD/EUR)?**

| | Adaptive Pricing | Precios manuales (`currency_options`) |
| --- | --- | --- |
| Esfuerzo | Ninguno (interruptor) | Mantener precios por moneda y lógica de back office |
| Quién paga el cambio | El cliente (2–4 %) | Nadie de forma explícita; el negocio absorbe la variación |
| Precio que ve el cliente | El equivalente del día (no redondo) | Fijo y "bonito" (p. ej. US$7.99) |
| Riesgo cambiario | Stripe | El negocio |

Fuente de la comparación: https://docs.stripe.com/payments/currencies/localize-prices

- Recomendación: empezar solo con Adaptive Pricing. Un mexicano sigue viendo MX$149 (y OXXO, que exige MXN, no se afecta). Si después EE. UU. o Europa pesan, agregar USD/EUR manuales en el Price y dejar Adaptive para el resto.
- **No verificado:** la comisión de conversión que pagaría una cuenta mexicana al cobrar en USD/EUR con precios manuales y liquidar en MXN (no está en https://stripe.com/en-mx/pricing).

### B7. Verificar el pago en `success_url` sin webhook y detectar reembolsos

- Poner el literal `{CHECKOUT_SESSION_ID}` en `success_url`; Stripe lo sustituye al redirigir. Fuente: https://docs.stripe.com/payments/checkout/custom-success-page?payment-ui=stripe-hosted
- En el servidor, recuperar la sesión con ese ID (nunca confiar en el parámetro por sí solo) y revisar `payment_status`: entregar si no es `"unpaid"`. Fuente: https://docs.stripe.com/checkout/fulfillment
- La función de entrega debe ser idempotente: Stripe advierte que puede ejecutarse varias veces, incluso en paralelo, para la misma sesión. Hay que registrar "ya entregado" por `session.id`. Fuente: misma URL.
- Revisiones adicionales que sugiero (inferencia): `status === "complete"`, `mode === "payment"`, `livemode` acorde al ambiente, y que `metadata`/`amount_total`/`currency` sean los del producto, para que una sesión de otro producto no desbloquee este.
- **Límite de no usar webhook:** Stripe dice que no se puede depender solo de la página de regreso (el cliente puede pagar y no volver) y que el webhook es obligatorio con suscripciones o métodos diferidos. Con tarjetas y wallets, el riesgo es "pagó y no se desbloqueó": se cubre guardando el `session_id` para reintentar la verificación. Con OXXO activado, sin webhook el desbloqueo depende de que el usuario regrese. Fuente: https://docs.stripe.com/checkout/fulfillment
- Si hay webhook escuchando `checkout.session.completed`, Checkout espera hasta 10 s su respuesta antes de redirigir. Fuente: misma URL.
- **Reembolsos con webhook:** `charge.refunded` se manda al reembolsar un cargo, también en parciales; Stripe recomienda escuchar al menos `refund.created`; además existen `refund.updated` y `refund.failed`. `charge.refund.updated` está deprecado. Fuente: https://docs.stripe.com/refunds
- **Reembolsos sin webhook:** al validar cada uso, recuperar el PaymentIntent con su último cargo expandido y revisar si está reembolsado o disputado. Los nombres de campo del Charge (`refunded`, `amount_refunded`, `disputed`) **no los re-verifiqué** en esta sesión.
- Datos útiles de reembolsos: se pueden hacer varios parciales sin exceder el cargo; el cliente lo ve en ~5–10 días hábiles; las comisiones originales no se devuelven. Fuente: https://docs.stripe.com/refunds

### B8. Test vs live

- **Llaves:** publicable `pk_test_…` / `pk_live_…`; secreta `sk_test_…` / `sk_live_…`; restringida `rk_…` (permisos acotados, lo recomendado para producción). El secreto de webhook es aparte y se copia por endpoint. Fuente: https://docs.stripe.com/keys
- **Modos:** el ambiente de pruebas se llama ahora "sandbox" (sus llaves siguen empezando con `pk_test_`/`sk_test_`). Los objetos de sandbox y live están separados y no se cruzan. Cada objeto trae `livemode`. Fuentes: https://docs.stripe.com/keys y https://docs.stripe.com/api/checkout/sessions/object
- **Tarjetas de prueba** (cualquier fecha futura, cualquier CVC). Fuente: https://docs.stripe.com/testing

| Caso | Número |
| --- | --- |
| Visa aprobada | 4242 4242 4242 4242 |
| Mastercard aprobada | 5555 5555 5555 4444 |
| American Express | 3782 822463 10005 |
| Visa emitida en México | 4000 0048 4000 8001 |
| Carnet (México) | 5062 2100 0000 0009 |
| Rechazo genérico | 4000 0000 0000 0002 |
| Fondos insuficientes | 4000 0000 0000 9995 |
| Exige 3D Secure | 4000 0000 0000 3220 |
| Disputa por fraude | 4000 0000 0000 0259 |

- No usar tarjetas reales en pruebas; las tarjetas de prueba van con llaves de prueba. Fuente: https://docs.stripe.com/testing
- **Probar OXXO en sandbox:** elegir OXXO en el Checkout y usar el correo para simular el resultado. Fuente: https://docs.stripe.com/payments/oxxo/accept-a-payment?payment-ui=checkout

| Correo | Simula |
| --- | --- |
| cualquiera, p. ej. `fulano@test.com` | Pago a los ~3 minutos |
| `succeed_immediately@test.com` | Pago en segundos |
| `expire_immediately@test.com` | Ficha vencida en segundos |
| `expire_with_delay@test.com` | Ficha vencida a los ~3 minutos |
| `fill_never@test.com` | Nunca se paga; falla tras 1 día hábil + 2 días naturales |

- Wallets en pruebas: Apple Pay exige una tarjeta real en el Wallet con llaves de prueba (no se cobra); Google Pay también necesita una tarjeta real guardada para mostrarse. Fuentes: https://docs.stripe.com/apple-pay?platform=web y https://docs.stripe.com/google-pay?platform=web
- Adaptive Pricing en pruebas: correo con `+location_XX`. Fuente: https://docs.stripe.com/payments/currencies/localize-prices/adaptive-pricing

---

## C) Next.js 16 / Vercel

Versión instalada en el repo: `next` 16.1.6, `react` 19.2.0 (verificado en `package.json` y `node_modules`).

### C1. Cambios de Next.js 16

Fuente de toda la sección salvo que se indique: https://nextjs.org/docs/app/guides/upgrading/version-16

| Pregunta | Respuesta |
| --- | --- |
| ¿`middleware.ts` se renombró a `proxy.ts`? | Sí. El nombre `middleware` quedó deprecado; el archivo es `proxy.ts` y la función exportada `proxy`. Corre en runtime Node.js y no se puede configurar; quien necesite Edge debe seguir con `middleware`. Codemod: `npx @next/codemod@canary middleware-to-proxy .` |
| ¿Sigue la opción `eslint` en `next.config`? | No, fue eliminada. |
| ¿`next lint` fue removido? | Sí, y `next build` ya no corre lint. Se usa ESLint (o Biome) directo. Codemod: `next-lint-to-eslint-cli`. |
| `params` / `searchParams` | Solo asíncronos: el acceso síncrono de transición de v15 se quitó por completo. Aplica en `page`, `layout`, `route`, `default` y archivos de imágenes de metadata. |
| `headers()`, `cookies()`, `draftMode()` | Solo asíncronos (hay que hacer `await`). |
| Turbopack | Es el bundler por defecto en `next dev` y `next build`. Si existe configuración `webpack` propia (o de un plugin), el build falla; se sale con `--webpack` o migrando. La configuración vive en `turbopack` a nivel raíz. |

- Detalle de Proxy: https://nextjs.org/docs/app/api-reference/file-conventions/proxy (sin `matcher` corre en todas las peticiones, incluidos estáticos).
- Requisitos mínimos: Node.js 20.9, TypeScript 5.1.
- Tipos para lo async: `npx next typegen` genera `PageProps`, `LayoutProps` y `RouteContext`. Codemod: `npx @next/codemod@canary next-async-request-api .`
- En `opengraph-image`, `twitter-image`, `icon` y `apple-icon`, `params` e `id` llegan como promesas.
- `revalidateTag` ahora exige un segundo argumento (perfil de `cacheLife`); para expiración inmediata en Server Actions existe `updateTag`.
- `next/image`: `minimumCacheTTL` pasa de 60 s a 4 h; `qualities` por defecto solo `[75]`; imágenes locales con query string requieren `images.localPatterns`; `images.domains` deprecado.
- ESLint: `eslint-config-next@16` requiere ESLint 9+, usa flat config y activa reglas nuevas de React Hooks (p. ej. `react-hooks/set-state-in-effect`) que pueden hacer fallar código que antes pasaba.
- Eliminados: AMP, `serverRuntimeConfig`/`publicRuntimeConfig`, flags experimentales de PPR (ahora `cacheComponents`).
- Las rutas paralelas exigen `default.js` explícito.
- `next dev` escribe en `.next/dev` y hay un candado que impide dos instancias sobre el mismo proyecto.

**Aplicado a este repo (solo lectura):**

- `next.config.ts` todavía trae `eslint: { ignoreDuringBuilds: true }`: es una opción que v16 ya no reconoce (el esquema de configuración del `next` instalado no contiene la llave). Hay que borrarla.
- No hay `middleware.ts` ni `proxy.ts`: ese cambio no aplica.
- `package.json` ya usa `"lint": "eslint"` y ya tiene `turbopack.root` a nivel raíz: bien.
- Una app de un solo `page.tsx` cliente casi no toca `params`; lo que sí hay que revisar son los route handlers que lean `headers()`/`cookies()` de `next/headers` (deben usar `await`).

### C2. `next/og` (`ImageResponse`) para imágenes 1080×1920

- Import: `import { ImageResponse } from 'next/og'`. `width` y `height` son opciones libres (default 1200×630), así que 1080×1920 se pide con `{ width: 1080, height: 1920 }`. Fuente: https://nextjs.org/docs/app/api-reference/functions/image-response
- **Tamaño de bundle:** máximo 500 KB contando JSX, CSS, fuentes, imágenes y demás recursos. Si se excede, reducir recursos o cargarlos en runtime. Fuente: misma URL.
- **Fuentes:** solo `ttf`, `otf` y `woff` (`ttf`/`otf` se parsean más rápido). Se pasan en `fonts: [{ name, data, weight, style }]`; el ejemplo oficial las lee con `readFile` y `process.cwd()` a nivel de módulo. Fuente: misma URL.
- **CSS:** solo flexbox y un subconjunto de propiedades; `display: grid` no funciona. Motor: Satori + Resvg, salida PNG. Fuente: misma URL.
- **Emojis:** se dibujan como imágenes de un set elegido con la opción `emoji` (`twemoji` por defecto; también `blobmoji`, `noto`, `openmoji`, y según la guía de Vercel `fluent` y `fluentFlat`). Un solo estilo por imagen. Fuentes: https://nextjs.org/docs/app/api-reference/functions/image-response y https://vercel.com/kb/guide/using-emoji-in-image
- **Runtime:** Vercel indica soporte en runtime Node.js; en App Router funciona tanto en Node.js como en Edge. Fuente: https://vercel.com/docs/og-image-generation
- **Uso:** en un Route Handler que devuelve la `ImageResponse`, o en archivos de metadata. Fuente: https://nextjs.org/docs/app/api-reference/functions/image-response
- **No verificado:** límite máximo de dimensiones (no hay ninguno documentado); si los emojis se descargan de un CDN en cada render; el peso real del PNG de 1080×1920. Sobre esto último, la respuesta no transmitida de una función no puede pasar de 4.5 MB (https://vercel.com/docs/functions/limitations).
- Consejos (inferencia): una fuente variable completa puede comerse los 500 KB; usar uno o dos pesos estáticos o un subconjunto. Evitar fotos de fondo embebidas.

### C3. Vercel

**Tamaño de body en Functions** (fuente: https://vercel.com/docs/functions/limitations)

- Petición: **4.5 MB** por defecto; pasarse devuelve 413 `FUNCTION_PAYLOAD_TOO_LARGE`.
- Hay beta pública de 20 MiB para Node.js/Python/Bun: requiere Fluid compute, memoria "Performance (4 GB)" (planes Pro/Enterprise) y la variable `VERCEL_SUPPORT_LARGE_REQUEST_BODY=1`. Edge se queda en 4.5 MB.
- Respuesta: 4.5 MB, salvo respuestas en streaming.
- Para archivos grandes Vercel recomienda subir directo del navegador a Vercel Blob. Para nosotros es más simple extraer el `.txt` del zip en el navegador y mandar solo el texto (inferencia; `jszip` ya está en las dependencias).
- Duración máxima con Fluid compute: Hobby 300 s; Pro 300 s por defecto y 800 s de máximo.

**Header `x-vercel-ip-country`**

- Código de país ISO 3166-1 de dos letras según la IP pública del visitante; se lee del `Request` en una función. Hay hermanos para región, ciudad, zona horaria y continente. Fuente: https://vercel.com/docs/headers/request-headers
- **No verificado:** su comportamiento en desarrollo local (asumir que no viene y tener un default).

**Eventos personalizados de Web Analytics**

- `track('Nombre', { prop: valor })` desde `@vercel/analytics` (cliente) o `@vercel/analytics/server` (servidor, con `await`); requiere versión 1.1.0 o superior (instalada: 1.6.1). Fuente: https://vercel.com/docs/analytics/custom-events
- **Plan:** solo Pro y Enterprise. En Hobby no hay eventos personalizados. Fuentes: https://vercel.com/docs/analytics/custom-events y https://vercel.com/docs/analytics/limits-and-pricing
- Propiedades por evento: 2 en Pro; 8 con el add-on Web Analytics Plus (US$10/mes por equipo) o en Enterprise. Fuente: https://vercel.com/docs/analytics/limits-and-pricing
- Límites de datos: sin objetos anidados; valores string, number, boolean o null; nombre, llave y valor de hasta 255 caracteres. Fuente: https://vercel.com/docs/analytics/custom-events
- Precio: en Pro US$0.03 por cada 1,000 eventos (una vista de página o un evento personalizado cuentan igual); Hobby incluye 50,000 eventos al mes y luego pausa la recolección. Fuente: https://vercel.com/docs/analytics/limits-and-pricing
- Con Deployment Protection, `track()` de servidor puede fallar con 401 en previews; se arregla creando el secreto de "Protection Bypass for Automation". Fuente: https://vercel.com/docs/analytics/custom-events

**Rate limiting del Firewall (WAF) en plan Pro**

| Recurso | Hobby | Pro |
| --- | --- | --- |
| Reglas de rate limit | 1 por proyecto (dentro de 3 reglas custom) | 40 por proyecto |
| Llaves de conteo | IP, JA4 | IP, JA4 |
| Algoritmo | Ventana fija | Ventana fija (token bucket es de Enterprise) |
| Ventana | 10 s a 10 min | 10 s a 10 min |
| Costo | 1,000,000 de peticiones permitidas incluidas | Por uso: US$0.50–0.80 por 1M de peticiones permitidas, según región |

- Fuentes: https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting , https://vercel.com/docs/vercel-firewall/vercel-waf/usage-and-pricing y https://vercel.com/docs/pricing/regional-pricing
- Se configura en el panel Firewall del proyecto: condición (p. ej. ruta igual a `/api/chat`), acción "Rate Limit", ventana (default 60 s) y límite (default 100). La acción por defecto es 429; también hay Log, Deny y Challenge. Fuente: https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting
- Los contadores son por región: tráfico repartido en varias regiones puede superar el límite configurado. Fuente: misma URL.
- El tráfico bloqueado por el WAF no genera cargos de CDN. Fuente: https://vercel.com/docs/vercel-firewall/vercel-waf/usage-and-pricing
- Para limitar por algo que solo el código conoce (p. ej. un ID de compra) existe un SDK de rate limiting. Fuente: https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting

**`VERCEL_ENV`**

- Valores: `production`, `preview` o `development`; disponible en build y en runtime. Fuente: https://vercel.com/docs/environment-variables/system-environment-variables
- `VERCEL_TARGET_ENV` agrega el nombre de ambientes personalizados. `VERCEL_PROJECT_PRODUCTION_URL` da el dominio de producción incluso en previews (sin `https://`). Fuente: misma URL.
- Estas variables dependen de la casilla "Enable access to System Environment Variables" del proyecto. Fuente: misma URL.
- En el repo, `lib/server/stripe.ts` ya usa `VERCEL_ENV` para impedir llaves live fuera de producción; es coherente con lo documentado.

---

## Pendientes y cosas no verificadas

1. **Stripe:** actualizar `metadata` en una sesión `complete` y en un PaymentIntent `succeeded` (la referencia no lo restringe ni lo confirma). Probar en sandbox.
2. **Stripe:** valor literal de `payment_status` en una orden gratis en modo `payment`. Programar con "distinto de `unpaid`".
3. **Stripe / OXXO:** el literal `unpaid` es lectura de la referencia, no cita de la guía de OXXO; y no sé si el cliente llega a `success_url` después de la ficha.
4. **Stripe:** si las comisiones en México llevan IVA; la comisión de conversión para cobrar en USD/EUR con cuenta mexicana; confirmación explícita de Adaptive Pricing para cuentas de México (la documentación dice "global").
5. **Stripe:** limitaciones de `price_data` fuera de la referencia, y los nombres de campo del objeto Charge para reembolsos y disputas.
6. **OpenAI:** que Terra dé mejores reportes que Luna (no hay benchmark; evaluar con chats reales); si cambiar el esquema de salida invalida la caché; cuántos tokens ocupan nuestros chats con el tokenizador de GPT-6.
7. **OpenAI:** los precios se leyeron mediante resúmenes de las páginas; coinciden entre tres páginas, pero conviene una mirada directa a https://developers.openai.com/api/docs/pricing antes de fijar presupuesto.
8. **Anthropic:** cuántos tokens ocupa realmente un chat en español con el tokenizador nuevo (usar el endpoint de conteo de tokens).
9. **Gemini:** todo viene de copias del 1–2-nov-2026; falta el mínimo de caché implícita de 3.5 Flash-Lite.
10. **next/og:** dimensiones máximas, origen de las imágenes de emoji y peso del PNG vertical.
11. **Vercel:** `x-vercel-ip-country` en local y precio exacto del rate limiting en la región del proyecto.

## Puntos del repo que estos hallazgos tocan (observados, no modificados)

- `app/api/analyze/route.ts` y `app/api/chat/route.ts`: `openai.chat.completions.create` con `model: "gpt-4o-mini"` → deja de funcionar el 14-ene-2027.
- `app/api/stripe/checkout/single/route.ts`: `payment_method_types: ["card"]` → parámetro eliminado en la API actual.
- `lib/server/purchases.ts`: usa `metadata` del PaymentIntent o de la sesión como libro de uso → ver B3 y B5.
- `next.config.ts`: opción `eslint` ya no reconocida por Next.js 16.
- SDK `openai` 6.35.0: sin tipos para `prompt_cache_options` ni modelos `gpt-6-*` → actualizar al migrar.
