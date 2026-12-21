/** La ficha de un tema de «Retos por nivel» (D-056). Sin «server-only»: la muestran también los retos. */
export type FichaWord = [en: string, es: string, example: string, exampleEs: string];

export type FichaPoint = { title: string; text: string; examples: [en: string, es: string][] };

export type Ficha = { intro: string; words: FichaWord[]; points: FichaPoint[]; tip?: string };
