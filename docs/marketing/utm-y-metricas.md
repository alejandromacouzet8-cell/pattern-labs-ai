# UTMs, códigos y métrica norte

**Estado:** BORRADOR para aprobación de Alejandro.

## 0. Lo importante primero

- **Métrica norte:** pagos por cada 1,000 vistas (P/1K). Con eso se decide qué video, formato, red o creadora se repite.
- **Hoy no se puede medir.** En el código actual solo hay vistas de página (Vercel Analytics), el pago no guarda de dónde vino la persona y no hay códigos de descuento. La auditoría en `docs/research/auditoria.md` dice lo mismo. Sin los 4 pendientes de la sección 4, los UTM se quedan en la visita y no llegan a la venta.
- **Atribución por video: solo parcial.** En casi todas las redes el único link clicable es el del perfil. Por eso se llevan dos columnas: pagos directos y pagos estimados.

## 1. Esquema de UTM

```
https://patternlabsai.com/<landing>?utm_source=<red>&utm_medium=<tipo>&utm_campaign=<campaña>&utm_content=<pieza>
```

| Parámetro | Valores | Notas |
|---|---|---|
| `utm_source` | `tiktok` · `instagram` · `youtube` · `facebook` · `whatsapp` · `email` · `chatgpt` | De dónde sale el clic |
| `utm_medium` | `organic` (video de la cuenta) · `bio` (link del perfil) · `story` (sticker de link) · `creator` (creadora) · `share` (tarjeta compartida por un usuario) · `email` · `referral` | Tipo de pieza |
| `utm_campaign` | `wrapped26` (16 dic–7 ene) · `base27` (contenido de todo el año, desde el 7 ene) · `sanvalentin27` (14 ene–14 feb) · `clientes26` (correo a clientes) | Una por temporada |
| `utm_content` | `v01`…`v99` (video) · `bio` · `c01`…`c99` (creadora) · `s-AAMMDD` (story) | La pieza exacta |

**Landing:** `/pareja`, `/ex`, `/crush`, `/amistad`, `/grupo` o `/` según el guion.

**Reglas**
- Todo en minúsculas, sin acentos, sin espacios.
- Nunca datos personales en el link: ni correos, ni nombres, ni teléfonos. Las creadoras van como `c01`, `c02`…
- Un link nuevo por cada video publicado, aunque sea variación de otro.
- Link directo al dominio. TikTok recomienda links directos y su navegador interno limita las cadenas de redirección, así que nada de acortadores ni Linktree.

**Ejemplos**

| Uso | Link |
|---|---|
| Video 3 en TikTok | `https://patternlabsai.com/crush?utm_source=tiktok&utm_medium=organic&utm_campaign=wrapped26&utm_content=v03` |
| El mismo video en Reels | `https://patternlabsai.com/crush?utm_source=instagram&utm_medium=organic&utm_campaign=wrapped26&utm_content=v03` |
| Link del perfil de TikTok | `https://patternlabsai.com/?utm_source=tiktok&utm_medium=bio&utm_campaign=wrapped26&utm_content=bio` |
| Link del perfil de Instagram | `https://patternlabsai.com/?utm_source=instagram&utm_medium=bio&utm_campaign=wrapped26&utm_content=bio` |
| Story con sticker | `https://patternlabsai.com/pareja?utm_source=instagram&utm_medium=story&utm_campaign=wrapped26&utm_content=s-261218` |
| Creadora 1 en TikTok | `https://patternlabsai.com/pareja?utm_source=tiktok&utm_medium=creator&utm_campaign=sanvalentin27&utm_content=c01` |
| Tarjeta compartida por WhatsApp | `https://patternlabsai.com/?utm_source=whatsapp&utm_medium=share&utm_campaign=base27&utm_content=tarjeta` |
| Correo a clientes | `https://patternlabsai.com/?utm_source=email&utm_medium=email&utm_campaign=clientes26&utm_content=regalo` |
| GPT o plugin de ChatGPT | `https://patternlabsai.com/?utm_source=chatgpt&utm_medium=referral&utm_campaign=base27&utm_content=gpt` |

## 2. Dónde sí se puede dar clic

| Lugar | ¿Clicable? | Qué link va | Qué tan firme |
|---|---|---|---|
| Perfil de TikTok | Sí, con 1,000 seguidores o Cuenta de Empresa Verificada | El de `bio` | Verificado en el Centro de Ayuda de TikTok |
| Link pegado a un video de TikTok | Solo Cuenta de Empresa Verificada; depende del mercado | El del video (`vNN`) | La función existe según TikTok for Business; no confirmé que esté activa en México |
| Comentario fijado en TikTok | Texto, no link | `patternlabsai.com/ex` escrito | No verificado en fuente oficial |
| Perfil de Instagram | Sí | El de `bio` | Conocimiento general |
| Story de Instagram | Sí, con sticker | El de `story` | Conocimiento general |
| Descripción de un Reel | No | Dominio escrito | Conocimiento general |
| YouTube Shorts | El link de la descripción no es clicable en Shorts; el del canal sí | `bio` con `utm_source=youtube` | No verificado aquí |
| Facebook Reels | Descripción o primer comentario | El del video | No verificado aquí |
| Creadoras | Su perfil o su story | El de `creator` + su código | — |
| Tarjeta compartida | La imagen no; el texto que la acompaña sí | El de `share` | Depende de cómo quede la función de compartir en la v2 |

**Cómo se atribuye entonces**
- **Pagos directos:** llegaron con `utm_content=vNN` o con el código de una creadora.
- **Pagos estimados:** los pagos que entraron por `utm_medium=bio` se reparten entre los videos de esa red según las vistas que cada uno tuvo en las últimas 48 horas.
- El comentario fijado y el texto en pantalla mandan a la landing del modo (`/ex`, `/crush`…), así que al menos se sabe qué formato trajo a la gente.

## 3. Códigos de creadoras

- Un código de promoción de Stripe por creadora, formato `ALIAS15` (ella elige el alias): 15% de descuento para su audiencia.
- El código sirve aunque la persona escriba el dominio a mano. Es la atribución más confiable mientras no haya links clicables.
- La comisión se calcula con los canjes del código en Stripe (detalle en `creadores-ugc.md`).

## 4. Pendientes de producto para que esto funcione

1. **Guardar el origen.** En la primera visita, guardar los 4 UTM y la landing de entrada en el navegador durante 30 días.
2. **Llevarlo al pago.** Mandarlos a Stripe Checkout como `metadata`. Sin datos personales.
3. **Activar códigos.** Permitir códigos de promoción en el Checkout y crear uno por creadora.
4. **Eventos del embudo**, cada uno con sus UTM: `visita`, `chat_subido`, `wrapped_visto`, `clic_pagar`, `pago`, `compartir`. Nunca contenido del chat ni nombres.

Prueba rápida: abre un link con UTM en modo incógnito, haz un pago de prueba y revisa que en Stripe aparezcan los 4 valores.

## 5. Métrica norte: pagos por cada 1,000 vistas

**P/1K = pagos ÷ (vistas ÷ 1,000)**

Se calcula por video, por formato, por modo, por red y por creadora.

**Se desarma en tres pasos para saber qué arreglar:**

| Tramo | Fórmula | Si sale bajo, el problema está en… |
|---|---|---|
| Visitas por 1,000 vistas | visitas al sitio ÷ (vistas ÷ 1,000) | El hook, el CTA o que no hay link clicable |
| Chats subidos por visita | chats subidos ÷ visitas | La landing y el paso de exportar el chat |
| Pagos por chat subido | pagos ÷ chats subidos | El Wrapped gratis, el momento del cobro o el precio |

P/1K = los tres multiplicados.

**Cuánto dinero es** (pura aritmética con MX$149, antes de comisiones; no es pronóstico):

| P/1K | Ingreso por 1,000 vistas | Ingreso por 100,000 vistas |
|---|---|---|
| 0.05 | MX$7.45 | MX$745 |
| 0.2 | MX$29.80 | MX$2,980 |
| 0.5 | MX$74.50 | MX$7,450 |
| 1.0 | MX$149 | MX$14,900 |

**Punto de partida:** según tus notas de septiembre, sin marketing la landing traía unas 63 visitas al mes y más o menos 1 venta, cerca de 1.6% de visita a pago. Es una muestra mínima; sirve de referencia, no de meta.

**No hay benchmark externo.** No encontré una cifra pública confiable de pagos por 1,000 vistas para este nicho. La vara es tu propia mediana.

**Reglas de decisión semanales**
- Se duplica el 25% de videos con mejor P/1K (con al menos 1,000 vistas).
- Se descarta el formato que, después de 5 videos, quede por debajo de la mitad de la mediana.
- Si un video tiene muchas vistas y pocas visitas, se cambia el CTA, no el hook.
- Si hay visitas y pocos chats subidos, el pendiente es de producto, no de contenido.

## 6. Hoja de cálculo sugerida

**Pestaña `videos`** (una fila por video y por red)

| Columna | Qué va |
|---|---|
| `id_video` | v01, v02… |
| `fecha` / `hora` | Publicación, hora de CDMX |
| `red` | tiktok / instagram / youtube / facebook |
| `guion` | G01–G15 |
| `variacion_hook` | a / b / c y el texto del hook |
| `formato` | 1 Ex · 2 Crush · 3 Wrapped · 4 La IA me dijo |
| `landing` | /pareja, /ex… |
| `estilo` | pantalla limpia / celular grabando la pantalla |
| `url_video` | Link al video publicado |
| `link_utm` | El link completo usado |
| `donde_link` | bio / video / comentario / story |
| `vistas_48h` / `vistas_7d` | De la analítica de la red |
| `retencion_3s` | % que sigue en el segundo 3 |
| `tiempo_promedio` / `pct_termino` | De la analítica de la red |
| `likes` / `comentarios` / `compartidos` / `guardados` | — |
| `visitas_directas` | Visitas con `utm_content` de ese video |
| `visitas_estimadas` | Parte que le toca del link de bio |
| `chats_subidos` | Evento `chat_subido` |
| `clics_pagar` | Evento `clic_pagar` |
| `pagos_directos` / `pagos_estimados` | Desde Stripe |
| `ingreso_mxn` | Desde Stripe |
| `p1k` | `=SI(vistas_7d>0, (pagos_directos+pagos_estimados)/(vistas_7d/1000), "")` |
| `visitas_1k` | `=SI(vistas_7d>0, (visitas_directas+visitas_estimadas)/(vistas_7d/1000), "")` |
| `decision` | duplicar / reintentar / descartar |
| `objeciones` | Lo que más se repite en comentarios |

**Pestaña `diario`:** fecha · red · vistas del día · visitas por bio · chats subidos · pagos · ingreso · P/1K del día.

**Pestaña `creadoras`:** `id` (c01) · cuenta · red · país · seguidores y fecha del dato · código · link UTM · fecha de publicación · url · vistas a 7 días · visitas · pagos por link · pagos por código · comisión por pagar · P/1K · estado (contactada / aceptó / publicó / pagada).

**Pestaña `catalogo_utm`:** link completo · source · medium · campaign · content · dónde se usó · fecha. Todo link nuevo se apunta aquí antes de usarse.
