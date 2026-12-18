/** Arcade (D-053): los juegos y sus textos. Todo lo que se ve al jugar va en inglés. */

export type ArcadeGame = {
  slug: string;
  title: string;
  /** Qué es, en español, para el menú. */
  titleEs: string;
  /** El avatar que acompaña el juego (src/lib/avatars.ts). */
  host: number;
  hostRole: string;
  /** Lo máximo que se puede conseguir: una puntuación mayor no se guarda. */
  maxScore: number;
  how: [en: string, es: string][];
  words: [en: string, es: string][];
};

export const ARCADE_GAMES: ArcadeGame[] = [
  {
    slug: "penalties",
    title: "Penalty Shootout",
    titleEs: "Tanda de penaltis",
    host: 13,
    hostRole: "goalkeeper",
    maxScore: 750,
    how: [
      ["You have five shots.", "Tienes cinco tiros."],
      ["Pick a spot in the goal.", "Elige a qué parte de la portería tiras."],
      ["Stop the power bar in the green zone.", "Para la barra de fuerza en la zona verde."],
      ["A goal is 100 points. A top corner is 150.", "Un gol son 100 puntos. Por la escuadra, 150."],
    ],
    words: [
      ["goal", "gol, portería"],
      ["goalkeeper", "portero"],
      ["top corner", "la escuadra"],
      ["save", "parada"],
      ["over the bar", "por encima del larguero"],
    ],
  },
  {
    slug: "basketball",
    title: "Hoop Shot",
    titleEs: "Tiro a canasta",
    host: 17,
    hostRole: "coach",
    maxScore: 31,
    how: [
      ["You have eight shots.", "Tienes ocho tiros."],
      ["Choose where to shoot from.", "Elige desde dónde tiras."],
      ["Stop the power bar in the green zone.", "Para la barra de fuerza en la zona verde."],
      [
        "Close shots are 2 points. Long shots are 3, but harder.",
        "Los tiros cerca valen 2. Los lejanos, 3, pero son más difíciles.",
      ],
      ["Two baskets in a row: 1 bonus point.", "Dos canastas seguidas: 1 punto extra."],
    ],
    words: [
      ["hoop", "aro, canasta"],
      ["shot", "tiro"],
      ["three-pointer", "triple"],
      ["in a row", "seguidos"],
      ["swish", "canasta limpia, sin tocar el aro"],
    ],
  },
  {
    slug: "space",
    title: "Star Defenders",
    titleEs: "Marcianitos",
    host: 38,
    hostRole: "captain",
    maxScore: 99999,
    how: [
      ["Move your ship left and right.", "Mueve tu nave a izquierda y derecha."],
      ["Fire at the space bugs before they land.", "Dispara a los bichos espaciales antes de que aterricen."],
      ["Catch the falling stars for bonus points.", "Atrapa las estrellas que caen para ganar puntos extra."],
      ["You have three lives and 90 seconds.", "Tienes tres vidas y 90 segundos."],
    ],
    words: [
      ["ship", "nave"],
      ["fire", "disparar"],
      ["wave", "oleada"],
      ["lives", "vidas"],
      ["watch out", "¡cuidado!"],
    ],
  },
];

export const findArcadeGame = (slug: string) => ARCADE_GAMES.find((game) => game.slug === slug);

/** Felicitaciones al terminar, de los avatares. Escritas para la app. */
export const CHEERS: { avatar: number; en: string; es: string }[] = [
  { avatar: 13, en: "Beep boop! That was a great game!", es: "¡Bip bup! ¡Qué buena partida!" },
  { avatar: 17, en: "Nice moves! Practice makes perfect.", es: "¡Buenos movimientos! La práctica hace al maestro." },
  { avatar: 38, en: "Mission complete, pilot. Well done!", es: "Misión cumplida, piloto. ¡Bien hecho!" },
  {
    avatar: 33,
    en: "You played like a real hero!",
    es: "¡Has jugado como una auténtica heroína o un auténtico héroe!",
  },
  { avatar: 18, en: "Woof! You're on fire today!", es: "¡Guau! ¡Hoy estás que te sales!" },
  {
    avatar: 7,
    en: "Purr-fect! Try to beat your record next time.",
    es: "¡Perfecto! La próxima vez intenta batir tu récord.",
  },
  {
    avatar: 35,
    en: "Great job! Now, back to learning English!",
    es: "¡Muy bien! ¡Y ahora, a seguir aprendiendo inglés!",
  },
  {
    avatar: 1,
    en: "Fantastic! Finish another activity to play again.",
    es: "¡Fantástico! Termina otra actividad para volver a jugar.",
  },
];

export const cheerFor = (seed: number) => CHEERS[Math.abs(seed) % CHEERS.length];

export const MAX_TOKENS = 3;

/** El tutor activa el Arcade cuenta a cuenta (D-053). El administrador lo tiene siempre, para probarlo. */
export function arcadeOpen(profile: { arcade_enabled: boolean; role: string }) {
  return profile.arcade_enabled || profile.role === "admin";
}
