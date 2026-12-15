// Estructura de los textos largos (privacidad, términos, metodología y guías).
export interface DocSection {
  h: string;
  p?: string[];
  list?: string[];
  /** Pasos en orden (se numeran). */
  steps?: string[];
  /** Párrafos que van después de la lista. */
  after?: string[];
}

export interface DocPage {
  title: string;
  intro: string;
  sections: DocSection[];
}

export interface Guide extends DocPage {
  slug: string;
  description: string;
}

export interface SiteContent {
  /** Fecha AAAA-MM-DD de la última revisión de los textos legales. */
  updated: string;
  privacy: DocPage;
  terms: DocPage;
  method: DocPage;
  guidesTitle: string;
  guidesIntro: string;
  guides: Guide[];
}
