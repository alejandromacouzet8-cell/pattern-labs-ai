// lib/content/es.ts — textos largos en español: privacidad, términos, metodología y guías.
// Los textos legales describen lo que el código hace hoy. Antes de lanzar campañas conviene
// que los revise un abogado (lista de puntos en docs/research/seguridad-legal.md, sección B.6).
import type { SiteContent } from "./types";

export const es: SiteContent = {
  updated: "2026-12-15",

  privacy: {
    title: "Aviso de privacidad",
    intro:
      "Un chat es de lo más personal que existe. Aquí te contamos, sin letra chiquita, qué pasa con el tuyo cuando lo analizas en Pattern Labs AI.",
    sections: [
      {
        h: "En corto",
        list: [
          "Tu archivo se lee en tu teléfono o computadora. No se sube completo a nuestros servidores.",
          "A la IA solo va una muestra del chat con los nombres cambiados por “Persona A” y “Persona B”, y con teléfonos, correos y enlaces tapados.",
          "No guardamos tu chat ni tu reporte en nuestros servidores.",
          "No vendemos datos ni usamos cookies de publicidad.",
          "Puedes borrar lo que queda en tu dispositivo cuando quieras, con un botón.",
        ],
      },
      {
        h: "Quién es el responsable",
        p: [
          "{legalName} es responsable del tratamiento de tus datos personales{legalAddress}. Para cualquier tema de privacidad escribe a {email}.",
        ],
      },
      {
        h: "Qué datos tratamos",
        list: [
          "Tu archivo de chat: lo lee tu navegador para contar mensajes, horarios y demás números. El archivo completo no sale de tu dispositivo.",
          "La muestra para la IA: fragmentos del chat (hasta unas 22 mil letras en la versión gratis y 140 mil en la Pro) con alias en lugar de nombres, más los números ya calculados. Como los chats son íntimos, esa muestra puede incluir datos sensibles, por ejemplo de salud, creencias o vida sexual. Solo la tratamos con tu consentimiento expreso, que das al marcar la casilla antes de elegir tu archivo.",
          "Tus preguntas a la IA: el texto que escribes, con los nombres de los participantes cambiados por alias.",
          "Datos de pago: los recibe y procesa Stripe. Nosotros no vemos ni guardamos tu tarjeta; recibimos la confirmación del pago, el monto, el país y el correo que escribiste al pagar.",
          "Una huella de tu chat: al pagar, guardamos junto a tu compra en Stripe un código irreversible calculado a partir del inicio de la muestra. Sirve para ligar tu compra a ese chat y no permite reconstruir ningún mensaje.",
          "Datos técnicos: tu dirección IP (para mostrarte precios en tu moneda y frenar abusos), el tipo de dispositivo y de dónde llegaste al sitio (por ejemplo, de un enlace de TikTok).",
        ],
      },
      {
        h: "Para qué los usamos",
        p: ["Finalidades necesarias para darte el servicio:"],
        list: [
          "Calcular tus números y redactar tu Wrapped y tu reporte.",
          "Cobrar el reporte Pro y comprobar que tu compra es válida.",
          "Responder tus preguntas, solicitudes y reembolsos.",
          "Prevenir fraude y abuso del servicio.",
        ],
        after: [
          "Finalidades que no son necesarias y a las que puedes negarte: medir de forma agregada cómo se usa el sitio para mejorarlo, y escribirte al correo con el que compraste para avisarte de novedades del producto. Si no quieres alguna de las dos, escríbenos a {email} y lo dejamos de hacer. Negarte no afecta tu servicio.",
        ],
      },
      {
        h: "Quién más interviene",
        p: ["Para funcionar usamos proveedores que tratan datos por nuestra cuenta y con contrato:"],
        list: [
          "OpenAI (Estados Unidos): recibe la muestra sin nombres para redactar el texto. No usa esos datos para entrenar sus modelos y puede conservarlos hasta 30 días para detectar abusos.",
          "Stripe: procesa los pagos y puede tratar datos en Estados Unidos y otros países. También trata datos por su cuenta para prevenir fraude, según su propia política de privacidad.",
          "Vercel (Estados Unidos): aloja el sitio y nos da estadísticas de visitas sin cookies.",
        ],
        after: [
          "Esto implica que tus datos pueden tratarse fuera de tu país. Con estos proveedores tenemos acuerdos de tratamiento de datos que incluyen las garantías que exige la ley. No compartimos tus datos con nadie más, salvo que una autoridad competente lo ordene.",
        ],
      },
      {
        h: "Cuánto tiempo los conservamos",
        list: [
          "En nuestros servidores: la muestra y el reporte se procesan en el momento y no se guardan. Los registros técnicos llevan conteos, nunca el contenido del chat.",
          "En tu dispositivo: tu chat y tu resultado se guardan en el navegador durante 7 días para que no tengas que subirlo otra vez. Puedes borrarlos antes con “Borrar mis datos de este dispositivo”.",
          "En Stripe: los datos de tu compra se conservan el tiempo que exigen las leyes fiscales y de prevención de fraude.",
        ],
      },
      {
        h: "Cookies y almacenamiento local",
        p: [
          "No usamos cookies de publicidad ni de seguimiento entre sitios. Las estadísticas de visitas funcionan sin cookies. Sí usamos el almacenamiento de tu navegador para cosas que tú pides: recordar tu análisis 7 días, recordar tu compra y saber de qué campaña llegaste durante esa visita.",
        ],
      },
      {
        h: "Tus derechos",
        p: [
          "Puedes pedir acceso a tus datos, que los corrijamos, que los borremos o que dejemos de usarlos, y retirar tu consentimiento en cualquier momento. Escribe a {email} diciendo qué necesitas y desde qué correo compraste, si compraste. Te respondemos en un máximo de 20 días hábiles y no tiene costo.",
          "En México también puedes acudir a la autoridad de protección de datos, hoy la Secretaría Anticorrupción y Buen Gobierno. Si vives en la Unión Europea tienes además derecho a la portabilidad y a reclamar ante tu autoridad de control; en España es la Agencia Española de Protección de Datos.",
        ],
      },
      {
        h: "Si alguien analizó un chat donde apareces",
        p: [
          "Quien sube un chat participa en él, pero la conversación también es tuya. Por eso cambiamos los nombres por alias antes de que la muestra salga del dispositivo, no guardamos el chat y prohibimos usar el servicio para vigilar o exponer a otra persona. Si crees que alguien lo usó para dañarte, escríbenos a {email} y lo revisamos.",
        ],
      },
      {
        h: "Menores de edad",
        p: ["El servicio es solo para personas de 18 años o más. No tratamos a sabiendas datos de menores."],
      },
      {
        h: "Cambios a este aviso",
        p: ["Si cambiamos algo importante lo publicaremos aquí con su fecha. Si el cambio afecta cómo usamos tus datos sensibles, te pediremos tu consentimiento otra vez."],
      },
    ],
  },

  terms: {
    title: "Términos y condiciones",
    intro: "Las reglas para usar Pattern Labs AI, en lenguaje claro.",
    sections: [
      {
        h: "Qué es y qué no es",
        p: [
          "Pattern Labs AI analiza un chat exportado de WhatsApp y te muestra números y una lectura escrita por IA. Lo ofrece {legalName}{legalAddress}. Contacto: {email}.",
          "Es una herramienta de autoconocimiento y entretenimiento. No es terapia, diagnóstico, asesoría psicológica o legal, ni una prueba de nada. Un chat no es toda la relación y la IA se puede equivocar. No tomes decisiones importantes solo con este reporte.",
        ],
      },
      {
        h: "Quién puede usarlo",
        list: [
          "Debes tener 18 años o más.",
          "Solo puedes analizar chats en los que tú participas.",
          "No puedes usar el servicio para vigilar, acosar, amenazar, extorsionar o exponer a otra persona, ni para publicar mensajes ajenos sin permiso.",
          "No puedes usar programas automáticos para abusar del análisis gratis ni intentar saltarte el pago.",
        ],
      },
      {
        h: "Precio y pago",
        list: [
          "El Wrapped gratis no cuesta nada ni pide cuenta.",
          "El reporte Pro es un pago único por chat. No es suscripción y no hay cobros recurrentes.",
          "El precio que ves antes de pagar es el total, en la moneda que se muestra. El pago lo procesa Stripe.",
          "Cada compra cubre el número de chats y de preguntas a la IA que indica el plan. El plan con Coach permite preguntar durante 7 días con un límite razonable de uso por día.",
          "El reporte se entrega en pantalla en cuanto se confirma el pago.",
        ],
      },
      {
        h: "Reembolsos",
        p: [
          "Si el reporte no te sirve, escríbenos a {email} dentro de los 14 días siguientes a tu compra y te devolvemos tu dinero al mismo medio de pago. Si por una falla nuestra no recibes tu reporte, lo arreglamos o te reembolsamos. Estos compromisos se suman a los derechos que te da la ley de tu país como consumidor; no los sustituyen.",
        ],
      },
      {
        h: "Tu contenido",
        p: [
          "El chat es tuyo y de las personas que participan en él. Nos autorizas a procesar la muestra sin nombres solo para generar tu análisis. Los detalles están en el Aviso de privacidad.",
          "Las tarjetas para compartir llevan iniciales y números. Lo que publiques con ellas es tu responsabilidad.",
        ],
      },
      {
        h: "Disponibilidad y responsabilidad",
        p: [
          "Hacemos lo posible por que el servicio funcione siempre, pero puede fallar o cambiar. Si una falla nuestra te impide recibir algo que pagaste, tienes derecho a que lo repongamos o a tu reembolso. Fuera de eso, y hasta donde la ley lo permite, no respondemos por decisiones que tomes a partir del análisis. Nada de esto limita los derechos irrenunciables que tienes como consumidor.",
        ],
      },
      {
        h: "Ley aplicable",
        p: [
          "Estos términos se rigen por las leyes de México. Si eres consumidor, conservas la protección de las leyes de tu país de residencia y puedes acudir a sus autoridades y tribunales. En México, la autoridad de consumo es la Profeco.",
        ],
      },
      {
        h: "Cambios",
        p: ["Podemos actualizar estos términos. La versión vigente es la que está publicada aquí con su fecha. Los cambios no afectan compras ya hechas."],
      },
    ],
  },

  method: {
    title: "Cómo calculamos cada número",
    intro:
      "Los números de tu Wrapped no los inventa la IA: se cuentan con código, en tu navegador, a partir de tu archivo. Aquí está cómo.",
    sections: [
      {
        h: "Qué lee el motor",
        p: [
          "Tu archivo trae una línea por mensaje con fecha, hora, quién lo mandó y el texto. El motor reconoce los formatos de iPhone y Android, relojes de 12 y 24 horas, y fechas en orden día-mes o mes-día. Los avisos del sistema (por ejemplo, el de cifrado) no cuentan como mensajes.",
          "Si tu chat tiene mensajes de este año, tu Wrapped cubre solo este año. Si no, cubre todo el historial.",
        ],
      },
      {
        h: "Mensajes y palabras",
        list: [
          "Un mensaje es cualquier cosa que alguien mandó: texto, foto, audio o sticker. Cada uno cuenta como uno.",
          "Quién escribe más: mensajes de cada persona entre el total.",
          "Palabras por mensaje: promedio en los mensajes de texto de cada quien.",
        ],
      },
      {
        h: "Conversaciones, iniciativa y respuestas",
        list: [
          "Una conversación nueva empieza con el primer mensaje después de 6 horas de silencio. Quien lo manda, la empezó.",
          "Tiempo de respuesta: lo que tarda una persona en contestar cuando la otra escribió. Usamos la mediana, no el promedio, para que una sola respuesta tardía no distorsione. No contamos silencios de más de 6 horas.",
          "Pregunta sin respuesta: un mensaje con signo de interrogación al que nadie contestó en 6 horas.",
          "Insistir: volver a escribir después de 20 minutos sin que te contesten.",
        ],
      },
      {
        h: "Rachas, silencios y horarios",
        list: [
          "Racha: días seguidos con al menos un mensaje de cualquiera.",
          "Silencio: días seguidos sin ningún mensaje.",
          "Hora pico: la hora del día con más mensajes, según el reloj del teléfono que exportó el chat.",
        ],
      },
      {
        h: "Cariño, risas y emojis",
        list: [
          "Cariño: mensajes con “te amo”, “te quiero”, “te adoro” y sus variantes.",
          "Risas: mensajes con jajaja, jejeje, lol o emojis de risa.",
          "Emojis: cada emoji se cuenta por separado.",
        ],
      },
      {
        h: "Pattern Score",
        p: [
          "Es una calificación de 0 a 100 de la comunicación en ese chat. Mide lo que pasa en la conversación, no lo que vale la relación. Combina cinco partes:",
        ],
        list: [
          "Reciprocidad (35%): qué tan parejo es quién escribe, quién empieza y quién contesta.",
          "Calidez (20%): cariño, risas y saludos de los dos lados.",
          "Atención (20%): qué tan rápido se contestan y cuánto se preguntan.",
          "Constancia (15%): cuántos días hablan y cuántos silencios largos hay.",
          "Tendencia (10%): si el ritmo va subiendo o bajando.",
        ],
        after: ["La IA puede mover la calificación unos pocos puntos según lo que lee en la muestra. Nunca la decide sola."],
      },
      {
        h: "Quién está más invertido",
        p: [
          "Índice de 0 a 100 que compara seis conductas: quién empieza, quién contesta más rápido, quién escribe más, quién pregunta más, quién expresa más cariño y quién insiste. Mide lo que cada quien hace en el chat, no lo que siente.",
        ],
      },
      {
        h: "Arquetipo",
        p: [
          "El arquetipo sale de reglas sobre tus números. Primero se revisan las dinámicas más marcadas (por ejemplo, si casi siempre empieza la misma persona o si el ritmo bajó mucho) y después el tono general (risas, cariño, horarios). Son etiquetas para platicar, no categorías clínicas.",
        ],
      },
      {
        h: "Lo que hace la IA",
        p: [
          "La IA recibe tus números ya calculados y una muestra del chat sin nombres, repartida a lo largo de todo el historial. Con eso redacta los patrones, las fortalezas, los riesgos y las recomendaciones. Cada cita que aparece como evidencia se comprueba contra la muestra: si la frase no está tal cual en el chat, no se muestra.",
          "En chats muy largos la IA no lee todos los mensajes. En tu reporte te decimos qué porcentaje leyó. Los números sí salen de todo el chat.",
        ],
      },
      {
        h: "Límites",
        list: [
          "Un chat no incluye llamadas, lo que se dicen en persona ni otros chats.",
          "El sarcasmo, las bromas internas y los audios pueden confundir a la IA.",
          "Si en el chat hay señales de violencia o de alguien pasándola muy mal, quitamos las bromas y la calificación y te mostramos líneas de ayuda de tu país.",
        ],
      },
    ],
  },

  guidesTitle: "Guías",
  guidesIntro: "Respuestas cortas a lo que más nos preguntan.",
  guides: [
    {
      slug: "como-exportar-chat-whatsapp",
      title: "Cómo exportar un chat de WhatsApp en iPhone y Android",
      description: "Paso a paso para sacar tu chat de WhatsApp en un archivo, en iPhone y en Android, sin fotos ni audios.",
      intro: "Exportar un chat tarda menos de un minuto y no le avisa a nadie. Así se hace en cada teléfono.",
      sections: [
        {
          h: "En iPhone",
          steps: [
            "Abre el chat y toca el nombre de la persona o del grupo, arriba.",
            "Baja hasta el final y toca “Exportar chat”.",
            "Elige la opción sin archivos multimedia. Así el archivo pesa poco y trae solo los mensajes.",
            "Toca “Guardar en Archivos”. WhatsApp te entrega un archivo .zip.",
          ],
        },
        {
          h: "En Android",
          steps: [
            "Abre el chat y toca los tres puntos de arriba a la derecha.",
            "Toca “Más” y luego “Exportar chat”.",
            "Elige “Sin archivos”.",
            "Guárdalo en Drive o en tus archivos. WhatsApp te entrega un archivo .txt.",
          ],
        },
        {
          h: "Preguntas comunes",
          list: [
            "¿La otra persona se entera? No. WhatsApp no manda ningún aviso cuando exportas.",
            "¿Se borra algo? No. Exportar solo crea una copia; tu chat queda igual.",
            "¿Por qué sin archivos? Porque con fotos y videos el archivo puede pesar cientos de megas, y para analizar la conversación solo hacen falta los mensajes.",
            "¿Sirve desde la computadora? WhatsApp Web y las apps de Windows y Mac también dejan exportar el chat. Si ese archivo no se lee bien aquí, expórtalo desde tu teléfono.",
          ],
        },
      ],
    },
    {
      slug: "quien-escribe-mas-whatsapp",
      title: "Cómo saber quién escribe más en un chat de WhatsApp",
      description: "WhatsApp no te dice quién manda más mensajes en un chat. Así puedes verlo en segundos, con el porcentaje exacto.",
      intro: "WhatsApp no trae esa estadística, pero tu chat exportado sí tiene todo lo necesario para sacarla.",
      sections: [
        {
          h: "La forma rápida",
          steps: [
            "Exporta el chat sin archivos desde WhatsApp.",
            "Súbelo a Pattern Labs AI. Se lee en tu teléfono.",
            "En segundos ves el porcentaje de mensajes de cada quien, cuántas palabras escribe por mensaje y quién empieza más conversaciones.",
          ],
        },
        {
          h: "Qué significa el número",
          p: [
            "Que alguien escriba más no quiere decir que le importe más. Hay gente que manda diez mensajes cortos donde otra manda uno largo. Por eso conviene ver también quién empieza las conversaciones y cuánto tarda cada quien en contestar: juntas, esas tres cosas cuentan mucho mejor la historia.",
          ],
        },
      ],
    },
    {
      slug: "wrapped-de-whatsapp",
      title: "Cómo hacer el Wrapped de tu chat de WhatsApp",
      description: "Arma el resumen del año de tu chat de WhatsApp: mensajes, horarios, rachas, emojis y el arquetipo de tu relación.",
      intro: "Tu música tiene su resumen del año. Tu chat también puede tenerlo.",
      sections: [
        {
          h: "Qué trae un Wrapped de chat",
          list: [
            "Cuántos mensajes se mandaron este año y quién escribió más.",
            "Su hora pico, su racha más larga y su emoji.",
            "Cuántas veces se dijeron “te quiero” y quién lo dijo primero.",
            "El arquetipo de su chat y una calificación de 0 a 100.",
          ],
        },
        {
          h: "Cómo hacerlo",
          steps: [
            "Exporta el chat sin archivos desde WhatsApp.",
            "Elige el archivo en Pattern Labs AI. No necesitas cuenta.",
            "Pasa las slides como historias y comparte la tarjeta que más te guste. Las tarjetas llevan iniciales y números, nunca mensajes.",
          ],
        },
        {
          h: "Para parejas, amistades y grupos",
          p: [
            "Cada tipo de chat tiene su propio Wrapped. Con tu pareja ves quién busca a quién; con tu mejor amiga, quién se ríe más; en el grupo de la familia hay premios para todos, del motor del grupo al fantasma.",
          ],
        },
      ],
    },
  ],
};
