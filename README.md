# Pattern Labs AI

El Wrapped de tu chat de WhatsApp: [patternlabsai.com](https://patternlabsai.com).

La persona elige su chat exportado, el navegador lo lee y calcula los números, y a la IA solo va una muestra sin nombres para redactar el reporte. El reporte Pro se paga una vez con Stripe.

## Correrlo en tu máquina (sin llaves)

```bash
npm install
STRIPE_FAKE=1 AI_FAKE=1 STRIPE_PRICE_SINGLE=price_fake npm run dev
```

Con esas variables el pago y la IA son de mentiras: sirve para ver todo el flujo sin gastar. En Vercel esos interruptores no se pueden activar. Para usar la IA y Stripe de verdad, copia `.env.example` a `.env.local` y llena las llaves (Stripe en modo test).

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor local |
| `npm run build` | Compila (incluye revisión de tipos) |
| `npm test` | Pruebas del motor, de las compras y de las rutas |
| `npm run synth` | Escribe chats inventados de prueba en `tmp-e2e/` |
| `npm run eval` | Evalúa la IA con los 20 chats inventados (calidad, tiempo y costo) |
| `npm run content` | Genera tarjetas 9:16 de ejemplo para redes en `tmp-content/` |

## Dónde leer

- `docs/PLAYBOOK.md`: cómo operar, publicar, reembolsar y qué mirar cada día.
- `docs/DECISIONES.md`: qué se decidió y por qué.
- `docs/estrategia.md`: posicionamiento, precios y plan.
- `docs/research/`: competencia, auditoría, IA y Stripe, seguridad y legal.
- `docs/marketing/`: guiones, calendario, creadoras, métricas y borradores.

## Reglas

- Solo chats inventados en pruebas, demos y contenido. Nunca conversaciones reales.
- Nada de contenido de chats en logs.
- `main` es producción: se publica desde un Pull Request después de pasar el checklist del playbook.
