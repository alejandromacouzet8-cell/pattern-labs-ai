# Design system de Pattern Labs v2

Lienzo con las 6 pantallas clave y este sistema: https://claude.ai/artifact/EYe5k84oi3FcPDF87Y69Lq
En código vive en `app/globals.css` (variables) y `components/ui/`.

## Color

| Token | Hex | Uso |
|---|---|---|
| `noche` | `#120C2E` | Fondo base |
| `noche-2` | `#1B1345` | Superficies |
| `noche-3` | `#2A1F66` | Superficies elevadas |
| `linea` | `#3A2D82` | Bordes |
| `papel` | `#F6F2FF` | Texto principal |
| `bruma` | `#B3A9D9` | Texto secundario (8:1 sobre noche) |
| `marca` | `#EEFF41` | Marca, acción principal y "tú" en las gráficas |
| `lila` | `#B79CFF` | La otra persona en las gráficas |
| `roja` | `#FF4572` | Bandera roja (riesgo). Nunca para personas |
| `verde` | `#2AF5A3` | Bandera verde (fortaleza). Nunca para personas |

Las slides usan campos de color completos (amarillo, lila, verde, rojo) con texto en `noche`: así cada captura de pantalla se reconoce.

## Tipografía

Bricolage Grotesque variable, servida desde el sitio.

- **Número:** peso 800, ancho 75 %, interlínea 0.82, de 96 a 176 px.
- **Titular:** peso 800, ancho 75 %, interlínea 0.95, de 36 a 58 px, tracking −0.02em.
- **Texto:** peso 400–600, ancho 100 %, 16–17 px, interlínea 1.45.
- **Nota ("cómo se calculó"):** 13–14 px en `bruma`.

Sin mayúsculas sostenidas, sin etiquetas decorativas arriba de los títulos.

## Piezas

- **Botón principal:** píldora amarilla, texto `noche`, alto mínimo 54 px. Dice exactamente lo que pasa ("Analizar mi chat gratis", "Desbloquear por MX$229").
- **Botón secundario:** píldora con borde `linea`.
- **Burbuja:** radio 26 px con una esquina en pico (6 px). Es la voz de la IA. La evidencia del chat va marcada con fondo amarillo.
- **El patrón:** una barra por semana; alto = cuánto hablaron; color = quién escribió más. Aparece en la landing (con un chat de ejemplo), mientras se analiza y en la tarjeta para compartir.
- **Banderas:** SVG propios en rojo y verde para riesgos y fortalezas.
- **Barra de historias:** segmentos de 4 px arriba de cada slide.

## Movimiento

Un momento por slide: el número principal cuenta hacia arriba y la gráfica se dibuja. Transición corta entre slides. Con "reducir movimiento" no se anima nada. Vibración corta al cambiar de slide donde el teléfono lo permita.

## Accesibilidad

Contraste AA en todo el texto, áreas táctiles de 44 px o más, foco visible, botones y enlaces reales, gráficas con su dato en texto.
