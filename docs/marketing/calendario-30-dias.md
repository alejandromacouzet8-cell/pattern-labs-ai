# Calendario de 30 días — 16 dic 2026 al 14 ene 2027

**Estado:** BORRADOR para aprobación de Alejandro. Nada se publica sin su OK.

**Resumen:** 40 videos en 30 días. Los primeros 10 (días 1 a 5) son pruebas de hook. Del 21 dic en adelante se duplica lo que ganó. Wrapped 2026 manda hasta el 6 de enero; del 7 al 14 de enero se prepara San Valentín y el 14 sale el primer video de esa campaña.

## Día 0 (15 dic): semáforo antes de publicar

No sale el video 1 hasta que todo esto esté en verde. Si algo falta, el calendario se recorre completo: "Día 1" es el día en que la v2 esté en vivo.

- [ ] El Wrapped, las tarjetas para compartir y las landings `/pareja`, `/ex`, `/crush`, `/amistad` y `/grupo` abren en producción y no truenan con los parámetros UTM.
- [ ] La app lee bien chats con formato de 12 horas (la auditoría encontró que hoy fallan, y es el formato normal en México).
- [ ] Ya no hay cifras ni testimonios inventados en la landing.
- [ ] Lo que se dice de privacidad es cierto en producción.
- [ ] Se registran al menos: visita, chat subido, Wrapped visto, clic en pagar, pago.
- [ ] El UTM se guarda desde la visita hasta el pago (ver `utm-y-metricas.md`).
- [ ] Cuentas listas según `setup-cuentas.md`, con la analítica de TikTok activada (TikTok solo la genera para videos subidos después de activarla).
- [ ] Hoja de métricas creada.

Si la v2 sale después del 31 de diciembre: G01 a G03 se publican como "Tu 2026 en WhatsApp" hasta el 10 de enero y después sin año.

## Cómo se publican

- **Redes:** cada video va a TikTok, Instagram Reels, YouTube Shorts y Facebook Reels. Mismo archivo maestro, sin marca de agua de ninguna app, subido nativo en cada una (texto y música se ponen dentro de cada app).
- **Horarios (hipótesis a validar con tu analítica, no dato):** 13:00 CDMX, que son las 20:00 en Madrid, y 20:30 CDMX para México y EE. UU. hispano.
- **Link:** el UTM de cada video cambia `utm_source` por red y lleva su número `vNN`.
- **Rutina diaria de 15 minutos:** contestar comentarios, fijar el comentario con el dominio, anotar métricas del video de hace 48 horas.

## Protocolo de las 10 pruebas de hook

1. **Qué se mide:** el porcentaje de gente que sigue viendo en el segundo 3. En TikTok se lee en la curva de retención del video; en las demás redes usa el dato más parecido que te den sus estadísticas (los nombres cambian seguido).
2. **Cuándo se lee:** a las 48 horas. TikTok avisa que su analítica puede tardar 1 a 2 días en actualizar.
3. **Regla:**
   - **50% o más:** se duplica. Dos variaciones nuevas del mismo hook en las siguientes 72 horas.
   - **Entre 35% y 50%:** un reintento cambiando solo el primer cuadro y el texto.
   - **Menos de 35%:** se descarta el hook. El guion puede volver con otro.
4. **Una variable a la vez:** en las variaciones cambia solo el hook; el cuerpo se queda igual.
5. **Muestra mínima (criterio mío, no dato):** con menos de 200 vistas a las 48 horas no se juzga; se vuelve a subir con otro primer cuadro.
6. **Segunda lectura:** entre los que pasen de 50%, gana el que traiga más visitas al sitio y más pagos por cada 1,000 vistas.

## Tabla día por día

Redes en todos: TikTok + Reels + Shorts + Facebook Reels.

| Día | Fecha | Video | Guion / variación | Hora CDMX | Objetivo | Métrica a revisar |
|---|---|---|---|---|---|---|
| 1 | mié 16 dic | v01 | G01 Wrapped pareja, hook a | 13:00 | Prueba de hook 1 | Retención a 3 s |
| 1 | mié 16 dic | v02 | G04 Ex ¿quién la regó?, hook a | 20:30 | Prueba de hook 2 | Retención a 3 s |
| 2 | jue 17 dic | v03 | G06 Crush ¿le gustas?, hook a | 13:00 | Prueba de hook 3 | Retención a 3 s |
| 2 | jue 17 dic | v04 | G02 Wrapped grupo, hook a | 20:30 | Prueba de hook 4 | Retención a 3 s |
| 3 | vie 18 dic | v05 | G08 Le pregunté a mi chat, hook a | 13:00 | Prueba de hook 5 | Retención a 3 s |
| 3 | vie 18 dic | v06 | G05 Las red flags eran mías, hook a | 20:30 | Prueba de hook 6 | Retención a 3 s |
| 4 | sáb 19 dic | v07 | G07 Tiempos de respuesta, hook a | 13:00 | Prueba de hook 7 | Retención a 3 s |
| 4 | sáb 19 dic | v08 | G03 Wrapped amistad, hook a | 20:30 | Prueba de hook 8 | Retención a 3 s |
| 5 | dom 20 dic | v09 | G09 Pensé que yo era la intensa, hook a | 13:00 | Prueba de hook 9 | Retención a 3 s |
| 5 | dom 20 dic | v10 | G10 Privacidad, hook a (si aún no es cierto en producción, va G12) | 20:30 | Prueba de hook 10 | Retención a 3 s |
| 6 | lun 21 dic | v11 | G11 Tutorial exportar chat | 13:00 | Utilidad. **Lectura de v01–v08: elegir Ganador A y Ganador B** | Guardados y chats subidos |
| 7 | mar 22 dic | v12 | Ganador A, variación b | 13:00 | Duplicar | Retención a 3 s contra el original |
| 7 | mar 22 dic | v13 | Ganador B, variación b | 20:30 | Duplicar | Retención a 3 s contra el original |
| 8 | mié 23 dic | v14 | G02 variación b (grupo de la familia) | 13:00 | Que se mande a los grupos antes de Nochebuena | Compartidos |
| 8 | mié 23 dic | v15 | Ganador A, variación c | 20:30 | Duplicar | Visitas al sitio |
| 9 | jue 24 dic | v16 | G12 ¿Cuál arquetipo son? | 11:00 | Contenido para compartir en día de familia | Compartidos y guardados |
| 10 | vie 25 dic | v17 | G03 variación b (regalo de $0) | 12:00 | Compartir con la mejor amiga | Compartidos |
| 11 | sáb 26 dic | v18 | Video-respuesta al comentario con más likes | 13:00 | Comunidad | Comentarios |
| 11 | sáb 26 dic | v19 | G01 variación b | 20:30 | Segundo hook de Wrapped | Retención a 3 s |
| 12 | dom 27 dic | v20 | G13 El mes en que todo cambió | 20:30 | Enseñar el reporte completo | Clics en pagar y pagos |
| 13 | lun 28 dic | v21 | G04 variación b | 13:00 | Formato Ex. **Revisión semanal 2** | Pagos por 1,000 vistas por formato |
| 14 | mar 29 dic | v22 | G11 variación b (iPhone) | 13:00 | Utilidad | Guardados |
| 14 | mar 29 dic | v23 | Ganador B, variación c | 20:30 | Duplicar | Visitas al sitio |
| 15 | mié 30 dic | v24 | G01 variación c (último Wrapped del año) | 20:30 | Empuje de cierre de año | Chats subidos |
| 16 | jue 31 dic | v25 | G09 variación b (propósito 2027) | 11:00 | Compartible de fin de año | Compartidos |
| 17 | vie 1 ene | v26 | G08 variación b (primera pregunta del año) | 13:00 | Reporte completo | Clics en pagar |
| 18 | sáb 2 ene | v27 | G06 variación b | 13:00 | Formato Crush | Retención a 3 s |
| 18 | sáb 2 ene | v28 | Video-respuesta a comentario | 20:30 | Comunidad | Comentarios |
| 19 | dom 3 ene | v29 | G05 variación b | 20:30 | Formato Ex | Compartidos |
| 20 | lun 4 ene | v30 | G07 variación b | 13:00 | Reporte completo. **Revisión semanal 3 y decisión de creadoras** | Pagos por 1,000 vistas |
| 21 | mar 5 ene | v31 | Corte largo de 60–75 s: recorrido completo de un Wrapped | 20:30 | Probar video de más de un minuto (lo recomienda TikTok) | Tiempo promedio de visualización |
| 22 | mié 6 ene | v32 | G02 variación c (rosca de Reyes) | 11:00 | Último empuje de Wrapped en grupos | Compartidos |
| 23 | jue 7 ene | v33 | G10 variación b | 13:00 | Confianza. **Cierre de `wrapped26`: bio y fijados pasan a versión de todo el año** | Visitas al sitio |
| 24 | vie 8 ene | v34 | G12 variación b (comenta tu arquetipo) | 20:30 | Conversación | Comentarios |
| 25 | sáb 9 ene | v35 | Remake del mejor video del mes (mismo hook, cuerpo nuevo) | 13:00 | Exprimir al ganador | Pagos por 1,000 vistas |
| 26 | dom 10 ene | v36 | G13 variación b | 20:30 | Reporte completo | Pagos |
| 27 | lun 11 ene | v37 | G04 variación c | 13:00 | Formato Ex. **Revisión semanal 4** | Pagos por 1,000 vistas |
| 28 | mar 12 ene | v38 | G06 en versión España | 13:00 | Medir España por separado | Vistas y visitas desde España |
| 29 | mié 13 ene | v39 | G11 variación c | 13:00 | Dejar a la gente lista para exportar | Guardados |
| 30 | jue 14 ene | v40 | G14 San Valentín, hook a | 20:30 | Arranque de `sanvalentin27`. **Revisión de 30 días** | Retención a 3 s y chats subidos |

## Preparación de San Valentín (enero)

| Fecha | Tarea | Quién |
|---|---|---|
| 7 ene | Decidir la landing de "¿Qué tan compatibles son?" (`/pareja` con su UTM o una `/san-valentin`) y el texto | Alejandro |
| 8 ene | Crear en la hoja los UTM de `sanvalentin27` y los códigos de creadoras | Alejandro |
| 9 ene | Grabar G14 y G15, con sus versiones para España | Alejandro |
| 11 ene | Mandar brief y códigos a las creadoras que ya dijeron que sí (los mensajes los envía Alejandro) | Alejandro |
| 12–13 ene | Cambiar el segundo post fijado de Instagram por el ejemplo de San Valentín; dejar listas 3 variaciones de hook de G14 | Alejandro |
| 14 ene | Sale v40 | Alejandro |

**Del 15 de enero al 14 de febrero (el 14 cae en domingo):**
- **15–21 ene:** pruebas de hook de San Valentín con las 3 variaciones de G14 y las de G15, mismo protocolo.
- **22–28 ene:** salen los videos de las creadoras; la cuenta contesta y comparte.
- **29 ene–4 feb:** se duplican los ganadores; entra "plan de San Valentín de $0".
- **5–14 feb:** dos videos diarios con cuenta regresiva. El 14: "todavía alcanzas, tarda un minuto".

## Revisiones semanales (30 minutos, lunes)

1. Ordena los videos por pagos por cada 1,000 vistas.
2. Marca los que pasaron de 50% de retención a 3 s.
3. Decide: qué se duplica, qué se descarta, qué modo (`/pareja`, `/ex`, `/crush`, `/amistad`, `/grupo`) convierte mejor.
4. Apunta las 3 objeciones más repetidas en comentarios; de ahí sale un video-respuesta.
