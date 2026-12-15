// scripts/synth/generate.ts
// Generador de chats SINTÉTICOS (inventados, ninguna persona real) con patrones conocidos y en
// los formatos reales de exportación de WhatsApp. Sirven para pruebas, QA, evaluación de modelos
// y para los videos de ejemplo. Determinista: misma semilla → mismo chat.

export type SynthFormat =
  | "ios_es_24"
  | "ios_es_12"
  | "android_es_24"
  | "android_es_12"
  | "android_en_us"
  | "ios_en_us"
  | "android_pt_br"
  | "android_de";

export type SynthPattern =
  | "sano"
  | "ansioso_evitativo"
  | "ghosting"
  | "control"
  | "amistad"
  | "grupo"
  | "crush_mutuo"
  | "crush_unilateral"
  | "enfriando"
  | "intensos"
  | "buhos"
  | "logistica";

export interface SynthSpec {
  id: string;
  pattern: SynthPattern;
  format: SynthFormat;
  people: string[];
  /** Fecha de inicio AAAA-MM-DD */
  start: string;
  days: number;
  seed: number;
  /** Mensajes promedio por día activo */
  volume: number;
  lang?: "es" | "en" | "pt";
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Bank = Record<string, string[]>;

const ES: Bank = {
  hi: ["hola", "holaa", "qué onda", "buenos días ☀️", "buen día", "hey", "holi", "ya despertaste?", "buenos díaaas"],
  night: ["buenas noches 😴", "descansa", "ya me voy a dormir", "dulces sueños", "buenas noches, te quiero"],
  small: [
    "cómo va tu día?",
    "ya comiste?",
    "qué haces?",
    "saliendo de la oficina",
    "hay un tráfico horrible",
    "ya llegué a casa",
    "estoy viendo una serie buenísima",
    "me quedé dormida jaja",
    "hoy estuvo pesado el trabajo",
    "voy al súper, necesitas algo?",
    "acabo de comer tacos y estoy feliz",
    "se me descompuso la lavadora otra vez",
    "mi jefe está insoportable hoy",
    "qué frío hace",
    "ya casi es viernes",
  ],
  plans: [
    "vamos al cine el sábado?",
    "te late ir por un café mañana?",
    "paso por ti a las 8",
    "qué quieres cenar hoy?",
    "hay que ir a la playa el próximo mes",
    "mi mamá nos invitó a comer el domingo",
    "reservé en el lugar que te gusta",
    "nos vemos al rato?",
  ],
  love: ["te amo", "te quiero mucho", "te amo ❤️", "te extraño", "eres lo mejor que me ha pasado", "te quiero 🥰", "me haces falta", "te amo muchísimo 😘"],
  laugh: ["jajajaja", "jajaja no puede ser", "JAJAJA", "😂😂😂", "jajaja me muero", "jaja qué oso", "🤣🤣", "jajajaj ya sé"],
  ask: [
    "cómo te fue en la junta?",
    "ya te sientes mejor?",
    "qué te dijo el doctor?",
    "cómo está tu mamá?",
    "y al final qué pasó con tu amiga?",
    "quieres que hablemos de eso?",
    "a qué hora sales?",
    "te gustó la película?",
  ],
  answer: [
    "bien, gracias por preguntar",
    "sí, mucho mejor",
    "más o menos, luego te cuento",
    "todo bien",
    "al rato te marco y te platico",
    "estuvo increíble",
    "ahí va, cansado nada más",
    "sí 🙂",
  ],
  cold: ["ok", "ajá", "sí", "no sé", "luego vemos", "estoy ocupado", "k", "como quieras", "mm", "va"],
  chase: [
    "hola?",
    "sigues ahí?",
    "por qué no me contestas?",
    "hice algo malo?",
    "solo quiero saber si estás bien",
    "ya ni me escribes",
    "te marqué y no contestaste",
    "necesitamos hablar",
    "siempre es lo mismo, te desapareces",
    "me siento ignorada la verdad",
  ],
  fight: [
    "ya no quiero pelear por lo mismo",
    "siempre haces eso y luego dices que exagero",
    "estoy harta de ser la única que busca",
    "nunca me avisas nada",
    "no me hables así",
    "mejor déjame sola un rato",
    "estoy muy molesto contigo",
    "me dolió lo que dijiste ayer",
  ],
  sorry: ["perdón, tienes razón", "lo siento, no quise decir eso", "perdóname, estuvo mal", "discúlpame, me pasé", "fue mi culpa, perdón"],
  logistic: [
    "ya pagaste la luz?",
    "falta comprar leche",
    "a qué hora llegas?",
    "recoges tú a los niños?",
    "ya llegó el paquete",
    "deposité lo de la renta",
    "pásame la dirección",
    "el plomero viene mañana a las 10",
    "ok",
    "va",
    "listo",
    "ya quedó",
  ],
  control: [
    "con quién estás ahorita?",
    "mándame tu ubicación ahorita",
    "no vas a salir con ellas",
    "enséñame tu celular cuando llegues",
    "te prohíbo que le hables a ese tipo",
    "por qué tardaste 10 minutos en contestar?",
    "borra a ese de tus contactos",
    "dame tu contraseña si no tienes nada que esconder",
    "si me dejas te vas a arrepentir",
  ],
  controlled: [
    "solo estoy con mi hermana",
    "ya te mandé la ubicación",
    "perdón, no vi el cel",
    "está bien, no voy",
    "me das miedo cuando te pones así",
    "no quiero que te enojes",
    "ya lo borré",
  ],
  crush: [
    "vi esto y me acordé de ti",
    "qué haces el viernes?",
    "me caes muy bien",
    "deberíamos ir a ese concierto",
    "jaja eres muy chistoso",
    "cuéntame más de eso",
    "qué música escuchas?",
    "te ves muy bien en tu foto",
  ],
  friend: [
    "amigaaa no sabes lo que pasó",
    "TE TENGO CHISME",
    "necesito contarte algo ya",
    "wey no manches",
    "vamos por unas chelas?",
    "estás viva?",
    "te mando audio porque es mucho texto",
    "qué te vas a poner el sábado?",
    "me urge verte",
    "feliz cumple a la mejor amiga del mundo 🎉",
  ],
  group: [
    "quién va el sábado?",
    "yo llevo las bebidas",
    "confirmen porfa",
    "ya vieron lo que mandó la tía?",
    "feliz cumpleaños!! 🎂",
    "quién tiene el link?",
    "llego tarde",
    "yo no puedo, tengo trabajo",
    "jajaja ese meme",
    "alguien tiene cargador?",
    "buenos días familia",
    "qué se necesita para la carne asada?",
  ],
  long: [
    "Oye, estuve pensando en lo de ayer y quiero decirte que sí me afectó, pero prefiero que lo hablemos con calma. No quiero que pienses que no me importa; al contrario, me importa tanto que por eso me pongo así. Solo te pido que la próxima vez me avises antes.",
    "Te cuento: llegué a la junta y resulta que cambiaron todo el proyecto, entonces ahora tengo que rehacer la presentación completa para el lunes. Estoy cansadísima pero creo que puede quedar mejor que antes. Gracias por aguantarme toda la semana.",
  ],
};

const EN: Bank = {
  hi: ["hey", "good morning ☀️", "hi!", "morning", "heyy", "you up?"],
  night: ["good night 😴", "sleep well", "going to bed", "good night, love you"],
  small: ["how's your day?", "did you eat?", "what are you up to?", "traffic is awful", "just got home", "work was rough today", "watching that show again", "it's so cold out"],
  plans: ["movie on saturday?", "want to grab coffee tomorrow?", "i'll pick you up at 8", "what do you want for dinner?", "my mom invited us on sunday"],
  love: ["i love you", "love you ❤️", "i miss you", "miss you so much", "love you 🥰"],
  laugh: ["hahaha", "lol", "LMAO", "😂😂😂", "haha no way", "🤣"],
  ask: ["how did the meeting go?", "feeling better?", "what did the doctor say?", "what time are you off?", "did you like the movie?"],
  answer: ["good, thanks for asking", "yeah much better", "kind of, tell you later", "all good", "it was amazing", "yes 🙂"],
  cold: ["ok", "sure", "idk", "we'll see", "busy", "k", "whatever", "fine"],
  chase: ["hello?", "are you there?", "why aren't you answering?", "did i do something wrong?", "we need to talk", "you always disappear"],
  fight: ["i don't want to fight about this again", "you always do that", "i'm really upset with you", "that hurt yesterday"],
  sorry: ["sorry, you're right", "i'm sorry, i didn't mean that", "my bad, sorry"],
  logistic: ["did you pay the bill?", "we need milk", "what time are you home?", "package arrived", "ok", "done"],
  control: ["send me your location now", "you're not going out with them", "who are you with right now?"],
  controlled: ["i'm just with my sister", "i sent it", "sorry i didn't see my phone", "i'm scared of you when you get like this"],
  crush: ["saw this and thought of you", "what are you doing friday?", "you're so funny haha", "tell me more"],
  friend: ["girl you won't believe this", "I HAVE TEA", "drinks tonight?", "are you alive?", "happy birthday bestie 🎉"],
  group: ["who's coming saturday?", "i'll bring drinks", "please confirm", "running late", "can't make it", "haha that meme", "good morning fam"],
  long: [
    "Hey, I've been thinking about yesterday and I want you to know it did affect me, but I'd rather talk about it calmly. I don't want you to think I don't care; I care so much that's why I react like that.",
  ],
};

const PT: Bank = {
  hi: ["oi", "bom dia ☀️", "oii", "e aí", "tudo bem?"],
  night: ["boa noite 😴", "dorme bem", "vou dormir", "boa noite, te amo"],
  small: ["como tá seu dia?", "já comeu?", "o que você tá fazendo?", "trânsito horrível", "cheguei em casa", "trabalho foi puxado hoje"],
  plans: ["cinema no sábado?", "bora tomar um café amanhã?", "passo aí às 8", "o que você quer jantar?"],
  love: ["eu te amo", "te amo ❤️", "saudade de você", "amo você 🥰"],
  laugh: ["kkkkkk", "kkkk não acredito", "rsrsrs", "😂😂😂", "kkkkkkkk"],
  ask: ["como foi a reunião?", "tá melhor?", "que horas você sai?", "gostou do filme?"],
  answer: ["foi bom, obrigada por perguntar", "sim, bem melhor", "mais ou menos, depois te conto", "tudo certo", "sim 🙂"],
  cold: ["ok", "aham", "sei lá", "depois a gente vê", "tô ocupado", "tá"],
  chase: ["oi?", "tá aí?", "por que você não responde?", "eu fiz alguma coisa?", "a gente precisa conversar"],
  fight: ["não quero brigar por isso de novo", "você sempre faz isso", "tô muito chateada com você"],
  sorry: ["desculpa, você tem razão", "desculpa, não quis dizer isso"],
  logistic: ["pagou a conta?", "falta leite", "que horas você chega?", "ok", "pronto"],
  control: ["com quem você tá agora?", "me manda sua localização agora"],
  controlled: ["tô só com minha irmã", "já mandei", "desculpa, não vi o celular"],
  crush: ["vi isso e lembrei de você", "o que você vai fazer sexta?", "você é muito engraçado kkk"],
  friend: ["amigaaa você não sabe", "TENHO FOFOCA", "bora beber hoje?", "feliz aniversário 🎉"],
  group: ["quem vai sábado?", "eu levo as bebidas", "confirmem por favor", "vou atrasar", "kkkk esse meme", "bom dia família"],
  long: ["Oi, fiquei pensando no que aconteceu ontem e quero te dizer que me afetou sim, mas prefiro conversar com calma."],
};

const BANKS = { es: ES, en: EN, pt: PT };
const EMOJIS = ["😂", "❤️", "🥰", "😘", "😅", "🙄", "😭", "🔥", "👀", "🤣", "😴", "🎉", "🙏", "😡", "🥺"];

interface Draft {
  t: number;
  who: number;
  text: string;
  kind?: "media" | "deleted" | "edited" | "audio" | "sticker" | "image";
}

interface Behavior {
  /** probabilidad de que el día tenga conversación */
  active: (day: number, days: number) => number;
  /** peso de cada persona para iniciar */
  initWeights: number[];
  /** mediana de respuesta en segundos por persona */
  replySec: number[];
  /** proporción de mensajes por persona dentro de una conversación */
  talk: number[];
  /** horas preferidas de inicio */
  hours: number[];
  /** mezcla de categorías por persona */
  mix: Array<Record<string, number>>;
  /** multiplicador de volumen a lo largo del tiempo */
  volumeCurve?: (day: number, days: number) => number;
}

function behaviorFor(spec: SynthSpec): Behavior {
  const n = spec.people.length;
  const even = new Array(n).fill(1);
  const day = [8, 9, 12, 13, 14, 18, 19, 20, 21, 22];
  const base = { small: 4, plans: 1.2, laugh: 1.8, ask: 1.6, answer: 1.6, love: 0.7, hi: 1, night: 0.6, long: 0.08 };
  switch (spec.pattern) {
    case "sano":
      return { active: () => 0.93, initWeights: [1, 1], replySec: [150, 190], talk: [1, 1], hours: day, mix: [base, base] };
    case "intensos":
      return { active: () => 0.99, initWeights: [1, 1.1], replySec: [45, 55], talk: [1, 1], hours: [7, 8, 10, 12, 14, 16, 18, 20, 22, 23], mix: [{ ...base, love: 1.6, laugh: 2.4 }, { ...base, love: 1.5, laugh: 2.4 }] };
    case "buhos":
      return { active: () => 0.85, initWeights: [1, 1], replySec: [120, 140], talk: [1, 1], hours: [23, 23, 0, 0, 1, 1, 2, 22, 21], mix: [base, base] };
    case "ansioso_evitativo":
      return {
        active: () => 0.82,
        initWeights: [4.2, 1],
        replySec: [70, 5400],
        talk: [1.9, 1],
        hours: day,
        mix: [
          { small: 3, ask: 2.5, chase: 2.2, love: 1.4, fight: 0.7, hi: 1.2, night: 0.8, laugh: 0.6, long: 0.15 },
          { cold: 4, answer: 2, small: 1.2, sorry: 0.25, laugh: 0.4 },
        ],
      };
    case "ghosting":
      return {
        active: (d, total) => (d < total * 0.55 ? 0.9 : d < total * 0.75 ? 0.45 : 0.16),
        initWeights: [3, 1],
        replySec: [90, 2400],
        talk: [1.6, 1],
        hours: day,
        mix: [
          { small: 3, ask: 2, chase: 1.6, love: 0.8, hi: 1.2, plans: 1.2, laugh: 0.8 },
          { cold: 2.5, answer: 2, small: 1.5, laugh: 0.8 },
        ],
        volumeCurve: (d, total) => (d < total * 0.55 ? 1 : d < total * 0.75 ? 0.5 : 0.2),
      };
    case "enfriando":
      return {
        active: (d, total) => 0.95 - 0.55 * (d / total),
        initWeights: [1.4, 1],
        replySec: [200, 900],
        talk: [1.2, 1],
        hours: day,
        mix: [{ ...base, love: 0.5 }, { ...base, love: 0.3, cold: 1.5 }],
        volumeCurve: (d, total) => 1.3 - 1.0 * (d / total),
      };
    case "control":
      return {
        active: () => 0.9,
        initWeights: [3, 1],
        replySec: [60, 240],
        talk: [1.5, 1],
        hours: [7, 9, 11, 13, 15, 17, 19, 21, 22],
        mix: [
          { control: 2.6, ask: 1, small: 1.5, fight: 1.2, love: 0.9, sorry: 0.4 },
          { controlled: 3, answer: 2, small: 1.2, sorry: 1.4, love: 0.5 },
        ],
      };
    case "crush_mutuo":
      return { active: () => 0.8, initWeights: [1, 1.1], replySec: [180, 150], talk: [1, 1.05], hours: [13, 18, 20, 21, 22, 23], mix: [{ crush: 3, small: 3, laugh: 2.2, ask: 2 }, { crush: 3, small: 3, laugh: 2.4, ask: 2.2 }] };
    case "crush_unilateral":
      return { active: () => 0.6, initWeights: [6, 1], replySec: [60, 9000], talk: [2.1, 1], hours: [13, 18, 20, 21, 22], mix: [{ crush: 3.5, small: 3, ask: 2.5, laugh: 1.5, chase: 0.5 }, { cold: 3, answer: 2.2, laugh: 0.5 }] };
    case "logistica":
      return { active: () => 0.9, initWeights: [1, 1], replySec: [600, 800], talk: [1, 1], hours: [8, 12, 14, 17, 18, 19], mix: [{ logistic: 6, ask: 0.6 }, { logistic: 6, answer: 0.6 }] };
    case "amistad":
      return { active: () => 0.7, initWeights: [1.2, 1], replySec: [400, 600], talk: [1.1, 1], hours: [11, 14, 17, 20, 22, 23], mix: [{ friend: 3.5, laugh: 3, small: 2.5, ask: 1.2, plans: 1 }, { friend: 3.2, laugh: 3.2, small: 2.5, answer: 1.2, plans: 1 }] };
    case "grupo": {
      const weights = spec.people.map((_, i) => [5, 3.5, 2.5, 1.2, 0.7, 0.3, 0.15, 0.1][i] ?? 0.1);
      return {
        active: () => 0.75,
        initWeights: weights,
        replySec: spec.people.map((_, i) => 120 + i * 200),
        talk: weights,
        hours: [8, 10, 13, 15, 19, 21, 22, 0],
        mix: spec.people.map(() => ({ group: 5, laugh: 2, small: 1.5, plans: 1 })),
      };
    }
  }
  return { active: () => 0.9, initWeights: even, replySec: new Array(n).fill(200), talk: even, hours: day, mix: spec.people.map(() => base) };
}

function pickWeighted<T>(rand: () => number, items: T[], weights: number[]): T {
  let total = 0;
  for (const w of weights) total += w;
  let r = rand() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

function two(n: number) {
  return n < 10 ? "0" + n : String(n);
}

function header(format: SynthFormat, t: number): string {
  const d = new Date(t);
  const D = d.getUTCDate();
  const M = d.getUTCMonth() + 1;
  const Y = d.getUTCFullYear();
  const yy = two(Y % 100);
  const h = d.getUTCHours();
  const m = two(d.getUTCMinutes());
  const s = two(d.getUTCSeconds());
  const h12 = h % 12 === 0 ? 12 : h % 12;
  switch (format) {
    case "ios_es_24":
      return `[${D}/${M}/${yy}, ${two(h)}:${m}:${s}] `;
    case "ios_es_12":
      return `[${D}/${M}/${yy}, ${h12}:${m}:${s} ${h < 12 ? "a" : "p"}. m.] `;
    case "android_es_24":
      return `${D}/${M}/${yy}, ${two(h)}:${m} - `;
    case "android_es_12":
      return `${D}/${M}/${Y}, ${h12}:${m} ${h < 12 ? "a" : "p"}. m. - `;
    case "android_en_us":
      return `${M}/${D}/${yy}, ${h12}:${m} ${h < 12 ? "AM" : "PM"} - `;
    case "ios_en_us":
      return `[${M}/${D}/${yy}, ${h12}:${m}:${s} ${h < 12 ? "AM" : "PM"}] `;
    case "android_pt_br":
      return `${two(D)}/${two(M)}/${Y} ${two(h)}:${m} - `;
    case "android_de":
      return `${two(D)}.${two(M)}.${yy}, ${two(h)}:${m} - `;
  }
}

const SYSTEM_TEXT: Record<"es" | "en" | "pt", { e2e: string; media: string; deleted: string; edited: string; image: string; audio: string; sticker: string }> = {
  es: {
    e2e: "Los mensajes y las llamadas están cifrados de extremo a extremo. Nadie fuera de este chat, ni siquiera WhatsApp, puede leerlos ni escucharlos.",
    media: "<Multimedia omitido>",
    deleted: "Se eliminó este mensaje.",
    edited: " <Se editó este mensaje.>",
    image: "imagen omitida",
    audio: "audio omitido",
    sticker: "sticker omitido",
  },
  en: {
    e2e: "Messages and calls are end-to-end encrypted. No one outside of this chat, not even WhatsApp, can read or listen to them.",
    media: "<Media omitted>",
    deleted: "This message was deleted",
    edited: " <This message was edited>",
    image: "image omitted",
    audio: "audio omitted",
    sticker: "sticker omitted",
  },
  pt: {
    e2e: "As mensagens e as chamadas são protegidas com a criptografia de ponta a ponta.",
    media: "<Mídia oculta>",
    deleted: "Mensagem apagada",
    edited: " <Mensagem editada>",
    image: "imagem ocultada",
    audio: "áudio ocultado",
    sticker: "figurinha omitida",
  },
};

export function generateChat(spec: SynthSpec): string {
  const rand = mulberry32(spec.seed);
  const lang = spec.lang ?? (spec.format.includes("_en_") ? "en" : spec.format.includes("_pt_") ? "pt" : "es");
  const bank = BANKS[lang];
  const sys = SYSTEM_TEXT[lang];
  const beh = behaviorFor(spec);
  const ios = spec.format.startsWith("ios");
  const n = spec.people.length;
  const startMs = Date.parse(spec.start + "T00:00:00Z");
  const drafts: Draft[] = [];

  const phrase = (who: number): string => {
    const mix = beh.mix[who] ?? beh.mix[0];
    const cats = Object.keys(mix).filter((c) => bank[c] && bank[c].length);
    const cat = pickWeighted(rand, cats, cats.map((c) => mix[c]));
    const list = bank[cat];
    let text = list[Math.floor(rand() * list.length)];
    if (rand() < 0.18) text += " " + EMOJIS[Math.floor(rand() * EMOJIS.length)];
    return text;
  };

  let weekIndex = -1;
  let weekFactor = 1;
  for (let day = 0; day < spec.days; day++) {
    if (rand() > beh.active(day, spec.days)) continue;
    const curve = beh.volumeCurve ? beh.volumeCurve(day, spec.days) : 1;
    // semanas con más y menos movimiento (trabajo, viajes, temporadas), como en la vida real
    const week = Math.floor(day / 7);
    if (week !== weekIndex) {
      weekIndex = week;
      weekFactor = 0.55 + rand() * 0.9 + 0.25 * Math.sin(week / 4.5 + spec.seed);
      if (rand() < 0.07) weekFactor *= 0.3;
    }
    let budget = Math.max(2, Math.round(spec.volume * curve * weekFactor * (0.5 + rand())));
    const convs = Math.max(1, Math.min(4, Math.round(budget / 25) + (rand() < 0.4 ? 1 : 0)));
    const usedHours = new Set<number>();
    for (let c = 0; c < convs && budget > 0; c++) {
      let hour = beh.hours[Math.floor(rand() * beh.hours.length)];
      let guard = 0;
      while (usedHours.has(hour) && guard++ < 6) hour = beh.hours[Math.floor(rand() * beh.hours.length)];
      usedHours.add(hour);
      // las horas de madrugada pertenecen al día siguiente del calendario
      let t = startMs + day * 86_400_000 + (hour < 5 ? 86_400_000 : 0) + hour * 3_600_000 + Math.floor(rand() * 3000) * 1000;
      const len = Math.max(2, Math.round((budget / (convs - c)) * (0.6 + rand() * 0.8)));
      budget -= len;
      let who = pickWeighted(rand, spec.people.map((_, i) => i), beh.initWeights);
      for (let k = 0; k < len; k++) {
        const r = rand();
        let draft: Draft = { t, who, text: phrase(who) };
        if (r < 0.035) draft = { t, who, text: "", kind: rand() < 0.5 ? "image" : rand() < 0.6 ? "audio" : "sticker" };
        else if (r < 0.045) draft = { t, who, text: "", kind: "deleted" };
        else if (r < 0.055) draft.kind = "edited";
        drafts.push(draft);
        // ¿quién sigue?
        const stay = rand() < 0.28 * (beh.talk[who] / Math.max(...beh.talk));
        if (stay) {
          t += (4 + Math.floor(rand() * 40)) * 1000;
        } else {
          const others = spec.people.map((_, i) => i).filter((i) => i !== who);
          const next = n === 2 ? others[0] : pickWeighted(rand, others, others.map((i) => beh.talk[i]));
          const median = beh.replySec[next] ?? 200;
          // log-normal aproximada alrededor de la mediana
          const delay = median * Math.exp((rand() + rand() + rand() - 1.5) * 1.1);
          t += Math.max(5, Math.min(delay, 5 * 3600)) * 1000;
          who = next;
        }
        // nadie se queda platicando hasta el amanecer (salvo los búhos)
        const hourNow = new Date(t).getUTCHours();
        if (spec.pattern !== "buhos" && hourNow >= 1 && hourNow < 7) break;
      }
      // insistencia sin respuesta (patrones de persecución)
      if ((spec.pattern === "ansioso_evitativo" || spec.pattern === "ghosting" || spec.pattern === "crush_unilateral") && rand() < 0.35) {
        const chaser = 0;
        const chase = bank.chase ?? bank.small;
        const extra = 1 + Math.floor(rand() * 3);
        for (let e = 0; e < extra; e++) {
          t += (25 + Math.floor(rand() * 90)) * 60_000;
          drafts.push({ t, who: chaser, text: chase[Math.floor(rand() * chase.length)] });
        }
      }
    }
  }

  drafts.sort((a, b) => a.t - b.t);
  const lines: string[] = [];
  const first = drafts.length ? drafts[0].t - 60_000 : startMs;
  if (ios) lines.push(`${header(spec.format, first)}${n > 2 ? "Grupo de ejemplo" : spec.people[1]}: ‎${sys.e2e}`);
  else lines.push(`${header(spec.format, first)}${sys.e2e}`);
  if (n > 2 && !ios) lines.push(`${header(spec.format, first)}${spec.people[0]} creó el grupo "Grupo de ejemplo"`);

  for (const d of drafts) {
    const name = spec.people[d.who];
    const head = header(spec.format, d.t);
    if (d.kind === "deleted") {
      lines.push(ios ? `${head}${name}: ‎${sys.deleted}` : `${head}${name}: ${sys.deleted}`);
    } else if (d.kind === "image" || d.kind === "audio" || d.kind === "sticker") {
      if (ios) lines.push(`‎${head}${name}: ‎${sys[d.kind]}`);
      else lines.push(`${head}${name}: ${sys.media}`);
    } else {
      const text = d.kind === "edited" ? d.text + (ios ? ` ‎${sys.edited.trim()}` : sys.edited) : d.text;
      // algunos mensajes largos van en varias líneas, como en la vida real
      const multi = text.length > 160 ? text.replace(/\. /, ".\n") : text;
      lines.push(`${head}${name}: ${multi}`);
    }
  }
  return lines.join("\n") + "\n";
}

/** Los 20 chats del set de evaluación (más uno enorme para pruebas de rendimiento). */
export const EVAL_SET: SynthSpec[] = [
  { id: "01-sano-ios24", pattern: "sano", format: "ios_es_24", people: ["Mariana", "Diego"], start: "2025-02-01", days: 660, seed: 101, volume: 38 },
  { id: "02-sano-android12", pattern: "sano", format: "android_es_12", people: ["Fernanda", "Emilio"], start: "2026-01-05", days: 330, seed: 102, volume: 30 },
  { id: "03-ansioso-evitativo-ios12", pattern: "ansioso_evitativo", format: "ios_es_12", people: ["Valeria", "Rodrigo"], start: "2025-09-10", days: 440, seed: 103, volume: 34 },
  { id: "04-ansioso-evitativo-android24", pattern: "ansioso_evitativo", format: "android_es_24", people: ["Camila", "Iván"], start: "2026-02-14", days: 290, seed: 104, volume: 28 },
  { id: "05-ghosting-ios24", pattern: "ghosting", format: "ios_es_24", people: ["Regina", "Santiago"], start: "2026-03-01", days: 270, seed: 105, volume: 26 },
  { id: "06-ghosting-android12", pattern: "ghosting", format: "android_es_12", people: ["Ximena", "Mateo"], start: "2026-05-20", days: 190, seed: 106, volume: 24 },
  { id: "07-control-ios24", pattern: "control", format: "ios_es_24", people: ["Bruno", "Daniela"], start: "2026-01-15", days: 320, seed: 107, volume: 30 },
  { id: "08-control-android24", pattern: "control", format: "android_es_24", people: ["Héctor", "Paola"], start: "2025-11-01", days: 400, seed: 108, volume: 26 },
  { id: "09-amistad-ios12", pattern: "amistad", format: "ios_es_12", people: ["Sofía", "Renata"], start: "2024-08-01", days: 860, seed: 109, volume: 22 },
  { id: "10-amistad-android24", pattern: "amistad", format: "android_es_24", people: ["Andrea", "Lucía"], start: "2026-01-01", days: 345, seed: 110, volume: 20 },
  { id: "11-grupo-familia-android12", pattern: "grupo", format: "android_es_12", people: ["Tía Lety", "Carlos", "Mamá", "Paty", "Memo", "Abue", "Kike"], start: "2025-06-01", days: 560, seed: 111, volume: 40 },
  { id: "12-grupo-amigos-ios24", pattern: "grupo", format: "ios_es_24", people: ["Pau", "Nico", "Majo", "Rafa", "Dani", "Lalo"], start: "2026-01-10", days: 335, seed: 112, volume: 55 },
  { id: "13-crush-mutuo-ios24", pattern: "crush_mutuo", format: "ios_es_24", people: ["Natalia", "Sebastián"], start: "2026-10-01", days: 72, seed: 113, volume: 30 },
  { id: "14-crush-unilateral-android12", pattern: "crush_unilateral", format: "android_es_12", people: ["Julia", "Alex"], start: "2026-09-15", days: 88, seed: 114, volume: 14 },
  { id: "15-enfriando-ios12", pattern: "enfriando", format: "ios_es_12", people: ["Elena", "Marco"], start: "2025-12-01", days: 375, seed: 115, volume: 36 },
  { id: "16-intensos-android24", pattern: "intensos", format: "android_es_24", people: ["Abril", "Leo"], start: "2026-04-01", days: 255, seed: 116, volume: 150 },
  { id: "17-buhos-ios24", pattern: "buhos", format: "ios_es_24", people: ["Ivanna", "Gael"], start: "2026-02-01", days: 315, seed: 117, volume: 45 },
  { id: "18-logistica-android24", pattern: "logistica", format: "android_es_24", people: ["Laura", "Jorge"], start: "2024-01-01", days: 1075, seed: 118, volume: 9 },
  { id: "19-sano-en-us-android", pattern: "sano", format: "android_en_us", people: ["Emma", "Noah"], start: "2026-01-03", days: 340, seed: 119, volume: 30 },
  { id: "20-sano-pt-br-android", pattern: "sano", format: "android_pt_br", people: ["Beatriz", "Lucas"], start: "2026-02-10", days: 300, seed: 120, volume: 28 },
];

export const EXTRA_FORMATS: SynthSpec[] = [
  { id: "x1-sano-ios-en-us", pattern: "sano", format: "ios_en_us", people: ["Olivia", "Liam"], start: "2026-03-01", days: 120, seed: 201, volume: 25 },
  { id: "x2-sano-android-de", pattern: "sano", format: "android_de", people: ["Hanna", "Jonas"], start: "2026-03-01", days: 120, seed: 202, volume: 25, lang: "en" },
];

export const HUGE: SynthSpec = {
  id: "99-enorme-ios24",
  pattern: "intensos",
  format: "ios_es_24",
  people: ["Regina", "Emiliano"],
  start: "2022-06-01",
  days: 1650,
  seed: 999,
  volume: 165,
};
