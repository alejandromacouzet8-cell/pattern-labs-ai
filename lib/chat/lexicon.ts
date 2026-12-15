// lib/chat/lexicon.ts
// Listas y patrones de lenguaje (español, inglés, portugués). Solo conteos: nada aquí "interpreta".

export const RE_EMOJI =
  /(?:\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*|[\u{1F1E6}-\u{1F1FF}]{2})/gu;

export const RE_LAUGH =
  /(?:\b(?:[jh]+[aeiou]+){2,}[jh]*\b|\bk{3,}\b|\brs(?:rs)+\b|\b(?:lol|lmao|lmfao|xd+)\b|😂|🤣|💀|😹)/i;

export const RE_LOVE =
  /\b(?:te\s+amo+|te\s+quiero+|te\s+adoro|i\s+love\s+(?:you|u)|love\s+(?:you|u|ya)|eu\s+te\s+amo|amo\s+voc[eê]|amo\s+vc|tqm+|tkm+|ily)\b/i;

export const RE_MISS =
  /\b(?:te\s+extra[ñn]o+|te\s+echo\s+de\s+menos|me\s+haces\s+falta|i\s+miss\s+(?:you|u)|miss\s+(?:you|u)|saudades?(?:\s+de\s+voc[eê])?)\b/i;

export const RE_SORRY =
  /\b(?:perd[oó]n(?:a|ame)?|lo\s+siento|disc[uú]lpa(?:me)?|sorry|i'?m\s+sorry|desculpa|me\s+equivoqu[eé]|fue\s+mi\s+culpa)\b/i;

export const RE_THANKS = /\b(?:gracias|thanks?|thank\s+(?:you|u)|thx|obrigad[oa]|valeu)\b/i;

export const RE_GOOD_MORNING = /\b(?:buen(?:os)?\s+d[ií]as?|good\s+morning|bom\s+dia)\b/i;
export const RE_GOOD_NIGHT = /\b(?:buenas\s+noches|good\s+night|boa\s+noite|dulces\s+sue[ñn]os|descansa)\b/i;

export const RE_LINK = /\bhttps?:\/\/\S+|\bwww\.\S+/i;

/** Marcadores de tensión: solo sirven para elegir qué momentos lee la IA. */
export const RE_TENSION =
  /\b(?:pelea(?:r|mos)?|enojad[oa]|molest[oa]|hart[oa]|ya\s+no\s+(?:quiero|puedo)|termin(?:ar|amos|emos)|d[eé]jame|no\s+me\s+hables|siempre\s+(?:haces|es\s+lo\s+mismo)|nunca\s+me|celos[oa]?|mentir(?:a|oso|osa)?|me\s+ignoras|no\s+te\s+importo|estoy\s+cansad[oa]|necesitamos\s+hablar|upset|angry|we\s+need\s+to\s+talk|break\s+up|brig(?:a|ar)|chatead[oa])\b/i;

/**
 * Frases que ameritan cuidado. Son deliberadamente específicas para no dispararse con bromas
 * comunes; la valoración fina la hace la IA con contexto. Si aparecen, se ofrecen recursos de ayuda.
 */
export const RE_VIOLENCE =
  /\b(?:te\s+voy\s+a\s+(?:matar|pegar|golpear|romper|hacer\s+da[ñn]o)|me\s+(?:peg[oó]|pegaste|golpe[oó]|golpeaste|empuj[oó]|empujaste|ahorc[oó])|me\s+das\s+miedo|te\s+tengo\s+miedo|si\s+me\s+dejas\s+te|i(?:'ll|\s+will)\s+kill\s+you|you\s+hit\s+me|i'?m\s+(?:scared|afraid)\s+of\s+you|vou\s+te\s+(?:matar|bater)|voc[eê]\s+me\s+bateu)\b/i;

export const RE_SELF_HARM =
  /\b(?:me\s+quiero\s+morir|quiero\s+morirme|me\s+quiero\s+matar|quitarme\s+la\s+vida|no\s+quiero\s+(?:seguir\s+)?viv(?:ir|iendo)|suicid\w*|hacerme\s+da[ñn]o|kill\s+myself|want\s+to\s+die|end\s+my\s+life|quero\s+morrer|me\s+matar)\b/i;

export const RE_CONTROL =
  /\b(?:no\s+vas\s+a\s+(?:salir|ir)|te\s+proh[ií]bo|m[aá]ndame\s+(?:tu\s+)?ubicaci[oó]n|d[aá]me\s+tu\s+contrase[ñn]a|ens[eé][ñn]ame\s+tu\s+(?:cel|celular|tel[eé]fono)|con\s+qui[eé]n\s+est[aá]s\s+ahorita|borra\s+a\s+(?:ese|esa)|no\s+te\s+dejo|you'?re\s+not\s+(?:going|allowed)|send\s+me\s+your\s+location\s+now)\b/i;

const STOP = `
a al algo algunas algunos ante antes aqui aquí asi así aun aún bien cada casi como cómo con contra cual cuál cuando cuándo de del desde donde dónde dos el él ella ellas ellos en entre era eran eres es esa esas ese eso esos esta está están estar estas este esto estos estoy fue fueron fui ha había hace hacer han has hasta hay he la las le les lo los mas más me mi mí mis mucho muy nada ni no nos nosotros o os otra otro para pero poco por porque que qué quien quién se sea ser si sí sido sin sobre solo sólo son soy su sus tambien también te tengo tiene tienen todo todos tu tú tus un una uno unos va vamos van voy vez y ya yo
pues ps osea sea ok okay oki vale va sale sip nop nel simon ahi ahí ahora ahorita luego entonces tons igual bueno buena oye oyes mira ver vea creo estaba estaba estabas estamos tenia tenía tienes tener puedo puede puedes quiero quiere quieres dijo dije dice dices digo hacia hice hizo haces hago iba ibas voy vas fui cosa cosas algo alguien nadie hoy ayer mañana manana dia día dias días noche tarde rato poquito tantito aja ajá mmm hmm eh ah oh uy ay wey guey güey we bro
the and for are but not you your yours with that this these those have has had was were will would can could should from they them their there here what when where why how who its it's i'm im i'll i've dont don't didnt didn't just like yeah yes nope got get did does doing done been being than then too very much more some any all out about into over also only really well gonna wanna lemme okay
que não nao sim uma um uns umas com para por mas mais como isso esse essa este esta eu você voce vc ele ela nós nos eles elas meu minha seu sua dos das nas nos tem tenho tinha vai vou foi ser estar está estou são era também tambem só so já ja aqui ali agora depois então entao muito pouco bem tudo nada quem onde quando porque pra pro né ne tá ta
jpg png webp opus mp4 pdf https http www com
`;

export const STOPWORDS: ReadonlySet<string> = new Set(STOP.split(/\s+/).filter(Boolean));

/** Normaliza una palabra para contar (minúsculas, sin alargamientos tipo "holaaaa"). */
export function normalizeWord(w: string): string {
  return w.toLowerCase().replace(/(.)\1{2,}/g, "$1$1");
}
