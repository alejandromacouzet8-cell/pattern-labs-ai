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
- **Garantía de 7 días** como elemento de confianza; requiere un correo de contacto que falta definir.
- **El proyecto de video (Remotion) se separa de la app:** sus endpoints estaban abiertos y sus dependencias inflaban el build.
