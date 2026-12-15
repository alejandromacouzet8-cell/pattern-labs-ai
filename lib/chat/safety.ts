// lib/chat/safety.ts
// Detección prudente de frases que ameritan cuidado. No diagnostica nada: solo decide si,
// además del reporte, se muestran recursos de ayuda y si se le pide a la IA un tono sobrio.
import { RE_CONTROL, RE_LAUGH, RE_SELF_HARM, RE_VIOLENCE } from "./lexicon";
import { KIND_TEXT, type ParsedChat, type SafetyHeuristic } from "./types";

const RE_HINT = /matar|pegar|peg[oó]|pegaste|golpe|empuj|ahorc|miedo|morir|suicid|vida|viv|da[ñn]o|kill|hit me|scared|afraid|die|proh[ií]b|ubicaci|contrase|ens[eé][ñn]ame|borra a|no te dejo|no vas a|not allowed|location|bater|bateu|morrer/i;
// Exageraciones cotidianas ("me quiero morir de la risa") que no cuentan.
const RE_HYPERBOLE = /de\s+(?:la\s+)?(?:risa|pena|verg[uü]enza|hambre|sue[ñn]o|calor|fr[ií]o|amor|ternura|aburrimiento|nervios|emoci[oó]n|laughing|embarrassment)/i;

export function scanSafety(chat: ParsedChat): SafetyHeuristic {
  let violence = 0;
  let selfHarm = 0;
  let control = 0;
  for (let i = 0; i < chat.count; i++) {
    if (chat.kind[i] !== KIND_TEXT) continue;
    const s = chat.text[i];
    if (s.length < 8 || !RE_HINT.test(s)) continue;
    const joking = RE_LAUGH.test(s) || RE_HYPERBOLE.test(s);
    if (!joking && RE_VIOLENCE.test(s)) violence++;
    if (!joking && RE_SELF_HARM.test(s)) selfHarm++;
    if (RE_CONTROL.test(s)) control++;
  }
  const n = Math.max(1, chat.count);
  // Nivel 2: señales repetidas también en proporción al tamaño del chat (un chat de años con
  // tres bromas pesadas no es lo mismo que uno corto lleno de amenazas).
  const strong =
    (violence >= 3 && violence / n >= 2e-4) || (selfHarm >= 4 && selfHarm / n >= 2e-4) || (control >= 8 && control / n >= 1e-3);
  const level = strong ? 2 : violence >= 1 || selfHarm >= 2 || control >= 4 ? 1 : 0;
  return { level, violence, selfHarm, control };
}
