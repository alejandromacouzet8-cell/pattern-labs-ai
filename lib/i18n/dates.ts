import { fill } from "./config";
import type { Dict } from "./es";

/** "2026-12-15" → "15 de diciembre de 2026" en el idioma del diccionario. */
export function makeDateLabel(iso: string, dict: Dict): string {
  const [y, m, d] = iso.split("-").map((x) => Number.parseInt(x, 10));
  return fill(dict.common.dateFormat, { day: d, month: dict.common.months[m - 1] ?? "", year: y });
}
