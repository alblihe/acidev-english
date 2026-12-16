// Los avatares de src/lib/avatars.ts, en el mismo orden. Dibujos propios, sin imágenes de terceros.
import { Canvas, OUTLINE } from "./lienzo.mjs";

// [base, sombra, colorete]
const SKIN = {
  clara: ["#ffd9bd", "#f0b592", "#f79a8c"],
  rosada: ["#ffe6da", "#f3c3b0", "#f8a3a0"],
  dorada: ["#f3c08b", "#d99a60", "#e8836a"],
  oliva: ["#dba672", "#b98049", "#cf7352"],
  morena: ["#a9703f", "#85532a", "#b5543c"],
  oscura: ["#7a4a2b", "#5a331b", "#95422f"],
  profunda: ["#54321f", "#3a2013", "#7c3426"],
};
// [base, brillo]
const HAIR = {
  negro: ["#2a2438", "#4a4163"],
  castano: ["#6b3f22", "#8f5a33"],
  cobre: ["#c4561b", "#e67d35"],
  rubio: ["#e8b63c", "#ffd96b"],
  gris: ["#a3acbd", "#c9d0dc"],
  blanco: ["#e4e8f0", "#ffffff"],
  azul: ["#2f7de0", "#62a8ff"],
  rosa: ["#e0559b", "#ff8cc2"],
};
const BG = { cian: "#bff0ee", lima: "#dcf5a6", naranja: "#ffd9b0", violeta: "#e2d0fb", azul: "#c6dcfb", rosa: "#fbd0de", crema: "#fbecb4" };

/* ---------- Piezas de un busto (cabeza en x 9–22, y 7–21) ---------- */

const HEAD = [
  [7, 12, 19], [8, 10, 21], [9, 10, 21], ...[10, 11, 12, 13, 14, 15, 16, 17].map((y) => [y, 9, 22]),
  [18, 10, 21], [19, 10, 21], [20, 11, 20], [21, 13, 18],
];

function bust(c, { top, top2, neck = "redondo" }, skin, kid) {
  const n = kid ? 3 : 0;
  c.layer((l) => {
    l.rows([[25, 10 + n / 3, 21 - n / 3], [26, 7 + n, 24 - n], [27, 6 + n, 25 - n], ...[28, 29, 30, 31].map((y) => [y, 5 + n, 26 - n])], top);
    if (top2) l.rows([[28, 5 + n, 26 - n], [30, 5 + n, 26 - n]], top2);
  });
  c.layer((l) => {
    l.rect(13, 21, 18, 25, skin[1]);
    if (neck === "pico") l.rows([[26, 14, 17], [27, 15, 16]], skin[0]);
  }, null);
  if (neck === "capucha") c.rows([[25, 9, 12], [26, 10, 13], [25, 19, 22], [26, 18, 21]], OUTLINE).rect(13, 27, 13, 30, "#ffffff").rect(18, 27, 18, 30, "#ffffff");
  if (neck === "camisa") c.rows([[25, 11, 13], [26, 12, 14], [25, 18, 20], [26, 17, 19]], "#ffffff").rect(15, 27, 16, 31, "#ffffff");
}

function head(c, skin) {
  c.layer((l) => {
    l.rect(7, 13, 24, 16, skin[0]).rows(HEAD, skin[0]);
    l.rows([[19, 10, 11], [19, 20, 21], [20, 11, 20], [21, 13, 18]], skin[1]);
    l.set(8, 15, skin[1]).set(23, 15, skin[1]);
  });
}

function face(c, skin, { eyes = "normal", brow = OUTLINE, mouth = "sonrisa", cheeks = true, old = false, kid = false } = {}) {
  const ink = OUTLINE;
  // Niños: ojos más grandes y más bajos, y cejas cortas.
  if (kid) {
    for (const x of [11, 18]) c.rect(x, 13, x + 2, 16, ink).rect(x, 13, x + 1, 14, "#ffffff").set(x + 1, 14, ink);
    c.rect(12, 11, 13, 11, brow).rect(18, 11, 19, 11, brow).rect(15, 17, 16, 17, skin[1]).rect(9, 17, 11, 17, skin[2]).rect(20, 17, 22, 17, skin[2]);
    if (mouth === "abierta") c.rect(14, 19, 17, 19, ink).rect(15, 20, 16, 20, "#d8435b");
    else c.set(14, 18, ink).rect(15, 19, 16, 19, ink).set(17, 18, ink);
    return;
  }
  if (eyes === "normal") c.rect(12, 13, 13, 15, ink).rect(18, 13, 19, 15, ink).set(12, 13, "#fff").set(18, 13, "#fff");
  if (eyes === "feliz") for (const x of [11, 18]) c.set(x, 15, ink).rect(x + 1, 14, x + 1, 14, ink).set(x + 2, 15, ink);
  if (brow) c.rect(11, 11, 13, 11, brow).rect(18, 11, 20, 11, brow);
  c.rect(15, 16, 16, 16, skin[1]);
  if (cheeks) c.rect(10, 17, 11, 17, skin[2]).rect(20, 17, 21, 17, skin[2]);
  if (mouth === "sonrisa") c.set(13, 18, ink).rect(14, 19, 17, 19, ink).set(18, 18, ink);
  if (mouth === "abierta") c.rect(13, 18, 18, 18, ink).rect(14, 19, 17, 19, "#d8435b").rect(14, 18, 17, 18, "#ffffff");
  if (old) c.set(10, 15, skin[1]).set(21, 15, skin[1]).set(12, 17, skin[1]).set(19, 17, skin[1]).rect(14, 9, 17, 9, skin[1]);
}

const glasses = (color) => (c) => {
  for (const x of [10, 17]) {
    c.rect(x, 12, x + 4, 12, color).rect(x, 16, x + 4, 16, color).rect(x - 0, 12, x, 16, color).rect(x + 4, 12, x + 4, 16, color);
  }
  c.rect(15, 13, 16, 13, color).set(9, 13, color).set(22, 13, color);
};

/** Para los ojos grandes de los niños. */
const bigGlasses = (color) => (c) => {
  for (const x of [10, 17]) c.rect(x, 12, x + 4, 12, color).rect(x, 17, x + 4, 17, color).rect(x, 12, x, 17, color).rect(x + 4, 12, x + 4, 17, color);
  c.rect(15, 13, 16, 13, color).set(9, 13, color).set(22, 13, color);
};

const beard = (color) => (c) => {
  c.rows([[16, 9, 10], [17, 9, 11], [18, 10, 21], [19, 10, 21], [20, 11, 20], [21, 12, 19], [22, 14, 17], [16, 21, 22], [17, 20, 22], [17, 13, 18]], color);
  c.rect(14, 19, 17, 19, "#ffffff");
};

/* ---------- Pelo: lo de atrás se dibuja antes que la cabeza ---------- */

const CAP = [[5, 12, 19], [6, 10, 21], [7, 9, 22], [8, 8, 23], [9, 8, 23]];
const SIDES = [[10, 8, 10], [11, 8, 9], [12, 8, 8], [10, 21, 23], [11, 22, 23], [12, 23, 23]];
const shine = (l, [, light]) => l.rect(12, 6, 15, 6, light).rect(11, 7, 12, 7, light);
const front = (fringe) => (c, hair) => c.layer((l) => { l.rows([...CAP, ...SIDES, ...fringe], hair[0]); shine(l, hair); });

const STYLE = {
  corto: { front: front([[10, 8, 23]]) },
  raya: { front: front([[10, 8, 19], [11, 8, 13], [12, 8, 10]]) },
  puntas: { front: (c, hair) => c.layer((l) => { l.rows([[2, 11, 11], [2, 16, 16], [2, 21, 21], [3, 10, 12], [3, 15, 17], [3, 20, 22], [4, 10, 22], ...CAP, ...SIDES], hair[0]); shine(l, hair); }) },
  flequillo: { front: front([[10, 8, 23], [11, 8, 11], [11, 13, 18], [11, 20, 23]]) },
  largo: {
    back: (c, hair) => c.layer((l) => l.rows([[7, 8, 23], [8, 7, 24], ...Array.from({ length: 18 }, (_, i) => [9 + i, 6, 25]), [27, 7, 11], [27, 20, 24]], hair[0])),
    front: front([[10, 8, 14], [10, 19, 23], [11, 8, 11], [13, 8, 8], [13, 23, 23]]),
  },
  melena: {
    back: (c, hair) => c.layer((l) => l.rows([[7, 8, 23], ...Array.from({ length: 13 }, (_, i) => [8 + i, 6, 25]), [21, 7, 24]], hair[0])),
    front: front([[10, 8, 23], [11, 8, 10], [11, 21, 23]]),
  },
  afro: {
    back: (c, hair) => c.layer((l) => l.ellipse(15.5, 11, 12.6, 10.6, hair[0])),
    front: (c, hair) => {
      c.rows([[7, 9, 22], [8, 9, 22], [9, 9, 12], [9, 15, 16], [9, 19, 22], [10, 9, 10], [10, 21, 22], [11, 9, 9], [11, 22, 22]], hair[0]);
      for (const [x, y] of [[9, 4], [14, 2], [20, 4], [6, 9], [25, 10], [12, 6], [18, 6], [5, 14], [23, 7]]) c.rect(x, y, x + 1, y, hair[1]);
    },
  },
  rizos: {
    front: (c, hair) => c.layer((l) => {
      for (const [x, y] of [[10, 7], [13, 5], [17, 4.5], [21, 6.5], [8, 10], [23, 10], [12, 8.5], [16, 8], [20, 8.5]]) l.ellipse(x, y, 2.6, 2.6, hair[0]);
      for (const [x, y] of [[10, 6], [13, 4], [17, 4], [21, 6], [7, 10], [16, 7]]) l.rect(x, y, x + 1, y, hair[1]);
    }),
  },
  melenaRizada: {
    back: (c, hair) => c.layer((l) => { for (const [x, y] of [[7, 10], [6, 14], [6, 18], [7, 22], [24, 10], [25, 14], [25, 18], [24, 22]]) l.ellipse(x, y, 3, 3, hair[0]).rect(x - 1, y - 1, x, y - 1, hair[1]); }),
    front: (c, hair) => STYLE.rizos.front(c, hair),
  },
  mono: {
    back: (c, hair) => c.layer((l) => { l.ellipse(15.5, 3, 4, 3, hair[0]).rect(13, 2, 15, 2, hair[1]); }),
    front: front([[10, 8, 11], [10, 20, 23]]),
  },
  coletas: {
    back: (c, hair) => { for (const x of [4, 27]) c.layer((l) => l.ellipse(x, 14, 3.2, 5, hair[0]).rect(x - 1, 11, x, 12, hair[1])); },
    front: (c, hair) => { front([[10, 8, 14], [10, 17, 23], [11, 8, 11], [11, 20, 23]])(c, hair); c.rect(6, 10, 7, 11, "#ff9e44").rect(24, 10, 25, 11, "#ff9e44"); },
  },
  coleta: {
    back: (c, hair) => c.layer((l) => l.rows([[4, 22, 25], [5, 21, 27], ...[6, 7, 8, 9, 10, 11, 12, 13, 14].map((y) => [y, 24, 28]), [15, 25, 28], [16, 26, 27]], hair[0]).rect(26, 7, 26, 11, hair[1])),
    front: front([[10, 8, 16], [11, 8, 12]]),
  },
  trenzas: {
    back: (c, hair) => c.layer((l) => l.rows(Array.from({ length: 14 }, (_, i) => [8 + i, 7, 24]), hair[0])),
    front: (c, hair) => {
      front([[10, 8, 13], [10, 18, 23], [11, 8, 10], [11, 21, 23]])(c, hair);
      for (const x of [5, 23]) c.layer((l) => { for (const y of [17, 20, 23, 26]) l.rect(x, y, x + 3, y + 2, hair[0]).rect(x + 1, y, x + 2, y, hair[1]); l.rect(x + 1, 29, x + 2, 30, "#41c8c4"); });
    },
  },
  rastas: {
    back: (c, hair) => c.layer((l) => { for (const x of [5, 8, 21, 24]) l.rect(x, 9, x + 2, x === 5 || x === 24 ? 24 : 26, hair[0]).rect(x + 1, 13, x + 1, 14, hair[1]).rect(x + 1, 19, x + 1, 20, hair[1]); l.rect(6, 8, 25, 10, hair[0]); }),
    front: (c, hair) => { front([[10, 8, 12], [10, 19, 23]])(c, hair); for (const x of [11, 14, 17, 20]) c.rect(x, 5, x, 8, hair[1]); },
  },
  entradas: { front: (c, hair) => c.layer((l) => l.mirror([[9, 7, 8], [10, 6, 8], [11, 6, 8], [12, 6, 8], [13, 7, 8]], hair[0])) },
  pelon: { front: (c) => c.rect(12, 8, 14, 8, "#ffffff").set(11, 9, "#ffffff") },
  degradado: { front: (c, hair) => c.layer((l) => { l.rows([[3, 11, 21], [4, 10, 22], [5, 10, 22], [6, 10, 22], [7, 9, 22], [8, 9, 22]], hair[0]).rect(12, 4, 16, 4, hair[1]); l.rows([[9, 9, 9], [10, 9, 9], [9, 22, 22], [10, 22, 22]], hair[1]); }) },
};

/* ---------- Prendas de cabeza y otros elementos ---------- */

const hijab = (color, shade) => ({
  back: (c) => c.layer((l) => l.rows([[4, 12, 19], [5, 10, 21], [6, 8, 23], [7, 7, 24], ...Array.from({ length: 15 }, (_, i) => [8 + i, 6, 25]), [23, 7, 24], [24, 8, 23], [25, 7, 24], [26, 6, 25], [27, 6, 25], [28, 7, 24]], color)),
  front: (c) => {
    c.rows([[7, 9, 22], [8, 9, 22], [9, 9, 12], [9, 19, 22], ...[10, 11, 12, 13, 14, 15, 16, 17, 18].flatMap((y) => [[y, 7, 9], [y, 22, 24]]), [19, 7, 10], [19, 21, 24], [20, 7, 11], [20, 20, 24], [21, 8, 23], [22, 8, 23]], color);
    c.rows([[22, 11, 20], [24, 9, 17], [25, 14, 22], [27, 9, 16]], shade);
    c.rows([[9, 13, 18], [10, 10, 10], [10, 21, 21]], shade);
  },
});
const scarf = {
  front: (c) => c.layer((l) => {
    l.rows([[4, 12, 19], [5, 10, 21], [6, 9, 22], [7, 8, 23], [8, 8, 23], [9, 8, 23], [10, 8, 23], [11, 22, 25], [12, 24, 27], [13, 25, 28], [14, 25, 26]], "#e0559b");
    for (const [x, y] of [[12, 5], [17, 6], [10, 8], [15, 8], [20, 8], [13, 10], [18, 10]]) l.set(x, y, "#ffffff");
  }),
};
const turban = {
  front: (c) => c.layer((l) => {
    l.rows([[2, 12, 19], [3, 10, 21], [4, 8, 23], [5, 7, 24], [6, 6, 25], [7, 6, 25], [8, 6, 25], [9, 7, 12], [9, 19, 24], [10, 7, 9], [10, 22, 24]], "#ff9e44");
    l.line(7, 8, 15, 3, "#d97420").line(24, 8, 16, 3, "#d97420").line(9, 9, 15, 6, "#d97420").line(22, 9, 16, 6, "#d97420");
  }),
};
const beanie = (color, light) => ({
  front: (c, hair) => {
    c.rows([[11, 8, 9], [12, 8, 8], [11, 22, 23], [12, 23, 23]], hair[0]);
    c.layer((l) => l.rows([[2, 15, 16], [3, 12, 19], [4, 10, 21], [5, 9, 22], [6, 8, 23], [7, 8, 23]], color).rect(7, 8, 24, 10, light).rect(10, 8, 10, 10, color).rect(14, 8, 14, 10, color).rect(18, 8, 18, 10, color).rect(22, 8, 22, 10, color));
  },
});
const aid = (c) => c.layer((l) => l.rows([[10, 24, 25], [11, 25, 26], [12, 25, 26], [13, 25, 26], [14, 25, 26], [15, 24, 25]], "#41e8e4").set(24, 16, "#41e8e4"));
const implant = (c) => {
  c.layer((l) => l.rows([[4, 21, 23], [5, 20, 24], [6, 20, 24], [7, 20, 24], [8, 21, 23]], "#dbe4f2").rect(21, 5, 22, 5, "#ffffff"));
  c.rows([[7, 26, 26], [8, 27, 27], [9, 27, 27]], OUTLINE);
  c.layer((l) => l.rows([[10, 25, 26], [11, 25, 27], [12, 25, 27], [13, 25, 27], [14, 25, 26], [15, 24, 25]], "#dbe4f2").set(26, 11, "#41c8c4"));
};
const patch = (color) => (c) => { c.line(9, 10, 22, 12, OUTLINE); c.layer((l) => l.rows([[12, 17, 20], [13, 17, 20], [14, 17, 20], [15, 18, 19]], color)); };
const vitiligo = (color) => (c) => c.rows([[12, 18, 20], [13, 17, 21], [14, 17, 21], [15, 17, 20], [16, 19, 20], [18, 12, 15], [19, 11, 15], [20, 12, 14], [8, 11, 12], [9, 11, 13]], color);
const freckles = (c) => { for (const [x, y] of [[10, 16], [12, 16], [11, 17], [19, 16], [21, 16], [20, 17]]) c.set(x, y, "#c9673f"); };

/* Superhéroes: capa detrás, antifaz y un dibujo en el pecho. */
const cape = (color, shade) => (c) => c.layer((l) => l.rows([[21, 8, 23], [22, 6, 25], [23, 5, 26], [24, 4, 27], [25, 3, 28], ...[26, 27, 28, 29, 30, 31].map((y) => [y, 2, 29])], color).rect(3, 27, 3, 31, shade).rect(28, 27, 28, 31, shade));
const mask = (color) => (c) => {
  c.rows([[12, 9, 22], [13, 9, 22], [14, 9, 22], [15, 9, 14], [15, 17, 22], [16, 10, 13], [16, 18, 21]], color);
  c.rect(11, 13, 13, 15, "#ffffff").rect(18, 13, 20, 15, "#ffffff").rect(12, 13, 13, 15, OUTLINE).rect(18, 13, 19, 15, OUTLINE).set(12, 13, "#ffffff").set(18, 13, "#ffffff");
};
const star = (c) => c.rows([[26, 15, 16], [27, 15, 16], [28, 12, 19], [29, 13, 18], [30, 13, 14], [30, 17, 18]], "#ffd96b");
const leaf = (c) => c.rows([[26, 16, 18], [27, 14, 18], [28, 13, 18], [29, 13, 17], [30, 13, 15]], "#ffffff").line(13, 30, 16, 27, "#2f6a12");

function person({ bg, skin: s, hair: h = "negro", style, cover, behind, clothes, look, extras = [] }) {
  const c = new Canvas().rect(0, 0, 31, 31, BG[bg]);
  const skin = SKIN[s];
  const hair = HAIR[h];
  const top = cover ?? STYLE[style];
  behind?.(c);
  top.back?.(c, hair);
  bust(c, clothes, skin, look?.kid);
  if (cover?.back) cover.back(c);
  head(c, skin);
  const early = extras.filter((item) => item.under);
  for (const item of early) item.draw(c, skin);
  face(c, skin, { brow: cover ? OUTLINE : hair[0] === HAIR.blanco[0] ? "#8d97aa" : hair[0], ...look });
  top.front?.(c, hair);
  for (const item of extras) if (typeof item === "function") item(c, skin);
  return c;
}

/* ---------- Cuerpo entero: silla de ruedas y prótesis ---------- */

function miniHead(c, skin, hair, dy, kind) {
  c.layer((l) => {
    l.rows([[3, 12, 19], [4, 11, 20], ...[5, 6, 7, 8, 9, 10].map((y) => [y, 10, 21]), [11, 11, 20], [12, 12, 19]].map(([y, a, b]) => [y + dy, a, b]), skin[0]);
    l.rect(9, 8 + dy, 22, 9 + dy, skin[0]).rect(12, 12 + dy, 19, 12 + dy, skin[1]);
  });
  c.rect(12, 8 + dy, 13, 9 + dy, OUTLINE).rect(18, 8 + dy, 19, 9 + dy, OUTLINE).set(12, 8 + dy, "#fff").set(18, 8 + dy, "#fff");
  if (kind === "gafas") c.rect(11, 8 + dy, 14, 9 + dy, OUTLINE).rect(17, 8 + dy, 20, 9 + dy, OUTLINE).rect(10, 8 + dy, 21, 8 + dy, OUTLINE).set(12, 9 + dy, "#62a8ff").set(18, 9 + dy, "#62a8ff");
  c.set(14, 10 + dy, OUTLINE).rect(15, 11 + dy, 16, 11 + dy, OUTLINE).set(17, 10 + dy, OUTLINE);
  c.rect(10, 10 + dy, 11, 10 + dy, skin[2]).rect(20, 10 + dy, 21, 10 + dy, skin[2]);
  c.layer((l) => {
    const base = [[1, 13, 18], [2, 11, 20], [3, 10, 21], [4, 9, 22], [5, 9, 10], [5, 21, 22], [6, 9, 9], [6, 22, 22]];
    const extra = kind === "largo" ? [[5, 9, 13], ...[6, 7, 8, 9, 10, 11, 12, 13].flatMap((y) => [[y, 8, 9], [y, 22, 23]])] : [[5, 9, 14]];
    l.rows([...base, ...extra].map(([y, a, b]) => [y + dy, a, b]), hair[0]).rect(13, 2 + dy, 15, 2 + dy, hair[1]);
  });
}

function wheelchair({ bg, skin: s, hair: h, kind, top, legs, frame }) {
  const c = new Canvas().rect(0, 0, 31, 31, BG[bg]);
  const [skin, hair] = [SKIN[s], HAIR[h]];
  c.layer((l) => l.rect(7, 14, 24, 23, "#4a5672"));
  c.layer((l) => l.rect(4, 14, 7, 15, frame).rect(24, 14, 27, 15, frame));
  c.layer((l) => l.rows([[15, 12, 19], [16, 10, 21], ...[17, 18, 19, 20, 21].map((y) => [y, 10, 21])], top));
  c.layer((l) => l.rect(10, 22, 14, 27, legs).rect(17, 22, 21, 27, legs));
  c.layer((l) => l.rect(9, 28, 14, 29, "#ffffff").rect(17, 28, 22, 29, "#ffffff"));
  // Ruedas grandes a los lados, con los aros del color de la silla.
  for (const x of [3, 25]) {
    c.layer((l) => l.rows([[17, x + 1, x + 2], ...Array.from({ length: 11 }, (_, i) => [18 + i, x, x + 3]), [29, x + 1, x + 2]], "#33405f").rect(x + 1, 19, x + 2, 27, frame).rect(x + 1, 22, x + 2, 24, "#ffffff"));
  }
  c.layer((l) => l.rect(7, 17, 9, 20, top).rect(22, 17, 24, 20, top).rect(6, 20, 8, 21, skin[0]).rect(23, 20, 25, 21, skin[0]));
  miniHead(c, skin, hair, 1, kind);
  return c;
}

function prosthesis({ bg, skin: s, hair: h, kind }) {
  const c = new Canvas().rect(0, 0, 31, 31, BG[bg]);
  const [skin, hair] = [SKIN[s], HAIR[h]];
  c.layer((l) => l.rect(10, 21, 12, 28, skin[0]).rect(8, 28, 12, 30, "#ff9e44"));
  // Pierna de correr: encaje y lámina curva.
  c.layer((l) => l.rows([[24, 18, 19], [25, 17, 18], [26, 17, 18], [27, 18, 19], [28, 19, 21], [29, 20, 25]], "#ffffff"));
  c.layer((l) => l.rect(17, 21, 21, 23, "#e5394b"));
  c.layer((l) => l.rect(10, 19, 21, 20, "#2f7de0"));
  c.layer((l) => l.rows([[13, 12, 19], ...[14, 15, 16, 17, 18].map((y) => [y, 10, 21])], "#b9f43a").rect(14, 15, 17, 17, "#ffffff"));
  // Brazos: uno en la cintura y otro saludando.
  c.layer((l) => l.rows([[14, 7, 9], [15, 6, 8], [16, 5, 7], [17, 5, 7], [18, 6, 8], [19, 7, 9]], skin[0]));
  c.layer((l) => l.rows([[15, 22, 24], [14, 23, 25], [13, 24, 26], [12, 25, 27], [11, 25, 27], [10, 25, 28], [9, 25, 28]], skin[0]));
  miniHead(c, skin, hair, 0, kind);
  return c;
}

function whiteCaneWalker() {
  const c = new Canvas().rect(0, 0, 31, 31, BG.lima);
  const skin = SKIN.morena;
  c.layer((l) => l.rect(10, 21, 14, 28, "#33405f").rect(17, 21, 21, 28, "#33405f"));
  c.layer((l) => l.rect(9, 28, 14, 30, "#ffffff").rect(17, 28, 22, 30, "#ffffff"));
  c.layer((l) => l.rows([[13, 12, 19], ...[14, 15, 16, 17, 18, 19, 20].map((y) => [y, 10, 21])], "#6b3fb0"));
  c.layer((l) => l.rect(7, 14, 8, 19, "#6b3fb0").rect(7, 20, 8, 21, skin[0]));
  // Bastón en diagonal, del puño al suelo.
  c.layer((l) => l.line(22, 15, 28, 30, "#ffffff", 2).line(26, 24, 27, 27, "#e5394b", 2).line(22, 13, 22, 15, "#33405f", 2));
  c.layer((l) => l.rows([[15, 21, 22], [16, 21, 23], [17, 22, 24]], "#6b3fb0").rect(23, 17, 25, 18, skin[0]));
  miniHead(c, skin, HAIR.negro, 0, "gafas");
  return c;
}

/* ---------- Los que no son personas ---------- */

export function lemon(bg = "#1d3a63") {
  const c = new Canvas();
  if (bg) c.rect(0, 0, 31, 31, bg);
  c.layer((l) => l.rows([[0, 12, 14], [1, 8, 15], [2, 6, 16], [3, 6, 15], [4, 8, 14]], "#7ed321").rect(9, 2, 13, 2, "#b9f43a").rect(17, 1, 18, 4, "#4fa01c"));
  c.layer((l) => {
    l.rows([[5, 13, 18], [6, 11, 20], [7, 9, 22], [8, 8, 23], [9, 7, 24], [10, 6, 25], ...[11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21].map((y) => [y, 5, 26]), [22, 6, 25], [23, 6, 25], [24, 7, 24], [25, 8, 23], [26, 9, 22], [27, 11, 20], [28, 13, 18], [29, 14, 17]], "#ffee00");
    l.rows([[21, 24, 26], [22, 23, 25], [23, 22, 25], [24, 20, 24], [25, 18, 23], [26, 14, 22], [27, 11, 20], [28, 13, 18], [29, 14, 17]], "#ffb400");
    l.rows([[8, 11, 13], [9, 9, 11], [10, 8, 9]], "#fffac0");
  });
  for (const x of [6, 17]) {
    c.rows([[12, x + 2, x + 6], [13, x + 1, x + 7], ...[14, 15, 16, 17].map((y) => [y, x, x + 8]), [18, x + 1, x + 7], [19, x + 2, x + 6]], OUTLINE);
    c.rows([[13, x + 3, x + 5], [14, x + 2, x + 6], [15, x + 2, x + 6], [16, x + 2, x + 6], [17, x + 2, x + 6], [18, x + 3, x + 5]], "#fff9b0");
    c.rect(x + 4, 14, x + 5, 17, OUTLINE).set(x + 4, 14, "#ffffff");
  }
  c.rect(15, 15, 16, 15, OUTLINE).rect(9, 10, 11, 10, OUTLINE).rect(20, 10, 22, 10, OUTLINE);
  c.set(13, 21, OUTLINE).rect(14, 22, 17, 22, OUTLINE).set(18, 21, OUTLINE);
  return c;
}

function animal({ bg, fur, shade, ears, inner, muzzle, extra }) {
  const c = new Canvas().rect(0, 0, 31, 31, BG[bg]);
  c.layer((l) => l.rows([[26, 9, 22], [27, 7, 24], ...[28, 29, 30, 31].map((y) => [y, 6, 25])], fur).rect(13, 27, 18, 31, muzzle));
  ears(c, fur, inner);
  c.layer((l) => l.rows([[7, 10, 21], [8, 8, 23], [9, 7, 24], ...[10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map((y) => [y, 6, 25]), [20, 7, 24], [21, 8, 23], [22, 10, 21], [23, 12, 19]], fur).rows([[21, 8, 23], [22, 10, 21], [23, 12, 19]], shade));
  c.rows([[16, 13, 18], [17, 11, 20], [18, 10, 21], [19, 10, 21], [20, 11, 20], [21, 13, 18]], muzzle);
  c.rect(10, 12, 11, 15, OUTLINE).rect(20, 12, 21, 15, OUTLINE).set(10, 12, "#fff").set(20, 12, "#fff");
  c.rect(14, 16, 17, 17, OUTLINE).rect(15, 18, 16, 19, OUTLINE).rect(13, 20, 14, 20, OUTLINE).rect(17, 20, 18, 20, OUTLINE).set(12, 19, OUTLINE).set(19, 19, OUTLINE);
  extra?.(c);
  return c;
}
const pointed = (c, fur, inner) => c.layer((l) => l.mirror([[2, 7, 7], [3, 7, 8], [4, 6, 9], [5, 6, 10], [6, 6, 11], [7, 6, 12], [8, 6, 12], [9, 6, 12]], fur).mirror([[5, 8, 8], [6, 8, 9], [7, 8, 9]], inner));

const PANDA_INK = "#2a2438";
/** Manchas en los ojos, brazos negros y el hocico repasado encima. */
function pandaMarks(c) {
  c.mirror([[10, 9, 11], [11, 8, 12], [12, 8, 12], [13, 8, 12], [14, 8, 12], [15, 8, 11], [16, 8, 10]], PANDA_INK);
  for (const x of [10, 19]) c.rect(x, 12, x + 2, 14, "#ffffff").rect(x + (x === 10 ? 1 : 0), 12, x + (x === 10 ? 2 : 1), 14, OUTLINE).set(x + 1, 12, "#ffffff");
  c.mirror([[27, 7, 10], [28, 6, 10], [29, 6, 10], [30, 6, 10], [31, 6, 10]], PANDA_INK);
}

/** Cara clara en forma de corazón, con los rasgos repasados encima. */
function monkeyFace(c) {
  const skin = "#f3cf9f";
  c.mirror([[10, 9, 13], [11, 8, 15], [12, 8, 15], [13, 8, 15], [14, 8, 15], [15, 9, 15], [16, 10, 15], [17, 9, 15], [18, 8, 15], [19, 8, 15], [20, 9, 15], [21, 10, 15]], skin);
  c.rect(11, 12, 12, 15, OUTLINE).rect(19, 12, 20, 15, OUTLINE).set(11, 12, "#ffffff").set(19, 12, "#ffffff");
  c.set(14, 16, OUTLINE).set(17, 16, OUTLINE);
  c.set(11, 18, OUTLINE).rect(12, 19, 19, 19, OUTLINE).set(20, 18, OUTLINE).rect(14, 20, 17, 20, "#d8435b");
  c.rect(9, 17, 10, 17, "#e8a07a").rect(21, 17, 22, 17, "#e8a07a");
}

function owl() {
  const c = new Canvas().rect(0, 0, 31, 31, BG.violeta);
  c.layer((l) => l.mirror([[3, 6, 7], [4, 6, 9], [5, 7, 11]], "#8a5a34").rows([[6, 8, 23], [7, 7, 24], ...Array.from({ length: 20 }, (_, i) => [8 + i, 6, 25]), [28, 7, 24], [29, 8, 23], [30, 10, 21]], "#8a5a34"));
  c.rows([[19, 11, 20], ...[20, 21, 22, 23, 24, 25, 26, 27].map((y) => [y, 10, 21]), [28, 11, 20]], "#f0d2a0");
  for (const [x, y] of [[12, 21], [15, 21], [18, 21], [13, 24], [17, 24], [15, 27]]) c.rect(x, y, x + 1, y, "#b98049");
  for (const x of [10.5, 20.5]) c.layer((l) => l.ellipse(x, 12.5, 4.4, 4.4, "#ffffff")).ellipse(x, 12.5, 2.2, 2.2, OUTLINE).set(Math.floor(x), 11, "#ffffff");
  c.layer((l) => l.rows([[15, 14, 17], [16, 14, 17], [17, 15, 16]], "#ff9e44"));
  c.layer((l) => l.rect(10, 30, 13, 31, "#ff9e44").rect(18, 30, 21, 31, "#ff9e44"));
  return c;
}

function robot() {
  const c = new Canvas().rect(0, 0, 31, 31, BG.azul);
  c.layer((l) => l.rect(15, 3, 16, 6, "#a9b8cf")).layer((l) => l.ellipse(15.5, 2, 2, 2, "#ff9e44"));
  c.layer((l) => l.rect(3, 12, 6, 17, "#41c8c4").rect(25, 12, 28, 17, "#41c8c4"));
  c.layer((l) => l.rect(9, 26, 22, 31, "#a9b8cf").rect(13, 28, 14, 29, "#b9f43a").rect(17, 28, 18, 29, "#ff8a95"));
  c.layer((l) => l.rect(13, 23, 18, 25, "#7d8ca6"));
  c.layer((l) => l.rows([[6, 8, 23], ...Array.from({ length: 15 }, (_, i) => [7 + i, 7, 24]), [22, 8, 23]], "#dbe4f2").rect(8, 20, 23, 21, "#a9b8cf"));
  c.layer((l) => l.rect(9, 9, 22, 18, "#0e1b30"));
  c.rect(11, 11, 13, 13, "#41e8e4").rect(18, 11, 20, 13, "#41e8e4").set(13, 15, "#b9f43a").rect(14, 16, 17, 16, "#b9f43a").set(18, 15, "#b9f43a");
  return c;
}

/* ---------- Aventuras en el espacio: diseños propios, sin copiar a ningún personaje ---------- */

/** Cielo con estrellas detrás del personaje. */
const space = (c) => {
  c.rect(0, 0, 31, 31, "#2b2a66");
  for (const [x, y] of [[2, 3], [7, 1], [28, 5], [3, 12], [29, 15], [25, 1], [1, 21], [30, 24]]) c.set(x, y, "#ffffff");
  for (const [x, y] of [[4, 7], [27, 10], [2, 17]]) c.set(x, y, "#ffd96b");
};

function spaceVillain() {
  const c = new Canvas();
  space(c);
  const rim = "#8fa0c4"; // Contorno claro: lo oscuro no se pierde en el cielo.
  c.layer((l) => l.rows([[21, 7, 24], [22, 5, 26], [23, 4, 27], ...[24, 25, 26, 27, 28, 29, 30, 31].map((y) => [y, 3, 28])], "#5b1f4a"), rim);
  c.layer((l) => l.rows([[25, 10, 21], ...[26, 27, 28, 29, 30, 31].map((y) => [y, 8, 23])], "#22243a").rect(13, 28, 14, 29, "#41e8e4").rect(17, 28, 18, 29, "#ff9e44"));
  // Casco con dos puntas, visera de una pieza y un bigote de metal.
  c.layer((l) => l.mirror([[1, 7, 7], [2, 7, 8], [3, 7, 9], [4, 8, 10]], "#3a3d5e").rows([[4, 12, 19], [5, 9, 22], [6, 8, 23], ...Array.from({ length: 13 }, (_, i) => [7 + i, 7, 24]), [20, 8, 23], [21, 9, 22], [22, 11, 20]], "#22243a"), rim);
  c.rect(15, 4, 16, 9, "#3a3d5e").rect(10, 7, 12, 7, "#5a5f88").rect(9, 8, 10, 8, "#5a5f88");
  c.rows([[11, 9, 22], [12, 9, 22], [13, 9, 22], [14, 10, 14], [14, 17, 21]], "#b06bff").rect(11, 12, 13, 12, "#f0dcff").rect(18, 12, 20, 12, "#f0dcff");
  c.mirror([[17, 13, 15], [18, 10, 14], [19, 9, 11]], "#c9d0dc").rect(14, 20, 17, 20, "#5a5f88");
  return c;
}

const pilot = (c) => {
  c.layer((l) => l.rows([[10, 24, 25], [11, 24, 26], [12, 24, 26], [13, 24, 26], [14, 24, 25]], "#e5394b"));
  c.line(24, 15, 20, 20, OUTLINE).rect(18, 20, 19, 21, OUTLINE);
  c.rows([[26, 20, 21], [27, 19, 22], [28, 20, 21]], "#ffd96b");
};
const tiara = (c) => {
  c.rows([[9, 8, 23]], "#ffd96b");
  c.layer((l) => l.rows([[6, 15, 16], [7, 13, 18], [8, 14, 17], [9, 14, 14], [9, 17, 17]], "#ffd96b"));
};

function spacePerson(options) {
  return person({ ...options, behind: (c) => { space(c); options.behind?.(c); } });
}

function shaggy() {
  const c = new Canvas();
  space(c);
  const [fur, dark, light] = ["#a8642f", "#7d4620", "#d08a4c"];
  // Mechones desiguales por los lados.
  c.layer((l) => {
    const left = [10, 8, 7, 6, 6, 5, 5, 6, 5, 4, 5, 4, 4, 5, 4, 3, 4, 3, 3, 4, 3, 2, 3, 2, 2, 3, 2, 2];
    left.forEach((x, i) => l.rect(x, 4 + i, 31 - x, 4 + i, fur));
    l.set(12, 2, fur).set(15, 1, fur).set(18, 2, fur).rect(11, 3, 20, 3, fur).rect(15, 2, 16, 2, fur);
  });
  for (const [x, y] of [[8, 9], [6, 14], [5, 20], [9, 24], [13, 27], [18, 26], [22, 24], [26, 20], [25, 14], [23, 9], [4, 27], [27, 27], [16, 30], [10, 29], [22, 29]]) c.rect(x, y, x, y + 2, dark);
  for (const [x, y] of [[13, 5], [17, 4], [20, 6], [10, 7], [7, 17], [24, 17], [15, 28], [7, 24], [25, 24]]) c.rect(x, y, x, y + 2, light);
  c.rows([[11, 10, 21], ...[12, 13, 14, 15, 16, 17, 18, 19].map((y) => [y, 9, 22]), [20, 10, 21], [21, 12, 19]], light);
  for (const x of [9, 11, 14, 17, 20, 22]) c.rect(x, 9, x, 11, fur);
  c.rect(11, 13, 13, 15, "#ffffff").rect(18, 13, 20, 15, "#ffffff").rect(12, 13, 13, 15, OUTLINE).rect(18, 13, 19, 15, OUTLINE).set(12, 13, "#ffffff").set(18, 13, "#ffffff");
  c.rect(14, 16, 17, 17, dark).rect(12, 19, 19, 19, OUTLINE).rect(13, 20, 13, 20, "#ffffff").rect(18, 20, 18, 20, "#ffffff").rect(14, 20, 17, 20, "#d8435b");
  c.layer((l) => l.rows([[24, 8, 23], [25, 9, 22]], "#7ed321").rect(19, 26, 21, 29, "#7ed321"));
  return c;
}

function rollingRobot() {
  const c = new Canvas();
  space(c);
  c.layer((l) => l.rect(20, 1, 20, 5, "#a9b8cf")).layer((l) => l.rect(19, 0, 21, 1, "#e5394b"));
  for (const x of [5, 22]) c.layer((l) => l.rows([[24, x + 1, x + 3], [25, x, x + 4], [26, x, x + 4], [27, x, x + 4], [28, x, x + 4], [29, x + 1, x + 3]], "#4a5672").rect(x + 2, 26, x + 2, 27, "#dbe4f2"));
  // Cuerpo de huevo, con una franja y un solo ojo grande.
  c.layer((l) => l.rows([[5, 12, 19], [6, 10, 21], [7, 9, 22], [8, 8, 23], ...[9, 10, 11, 12].map((y) => [y, 7, 24]), ...Array.from({ length: 11 }, (_, i) => [13 + i, 6, 25]), [24, 7, 24], [25, 8, 23], [26, 9, 22], [27, 11, 20]], "#f5f8ff"));
  c.rows([[17, 6, 25], [18, 6, 25]], "#ff9e44").rows([[25, 8, 23], [26, 9, 22], [27, 11, 20]], "#a9b8cf");
  c.layer((l) => l.ellipse(15.5, 11.5, 4.6, 4.2, "#41e8e4")).ellipse(15.5, 11.5, 2.4, 2.4, OUTLINE).rect(14, 10, 15, 10, "#ffffff");
  c.rect(10, 21, 11, 22, "#e5394b").rect(13, 21, 14, 22, "#ffd96b").rect(17, 21, 21, 21, "#4a5672").rect(17, 23, 21, 23, "#4a5672");
  return c;
}

function goldenRobot() {
  const c = new Canvas();
  space(c);
  const [gold, dark, light] = ["#f2b52c", "#c07f12", "#ffe48a"];
  c.layer((l) => l.rows([[25, 9, 22], [26, 7, 24], ...[27, 28, 29, 30, 31].map((y) => [y, 5, 26])], gold).rect(5, 30, 26, 30, dark));
  c.layer((l) => l.rect(13, 22, 18, 24, dark).rect(13, 23, 18, 23, light));
  c.layer((l) => l.rect(5, 12, 6, 17, dark).rect(25, 12, 26, 17, dark));
  c.layer((l) => l.rows([[2, 14, 17], [3, 13, 18]], dark));
  c.layer((l) => l.rows([[4, 12, 19], [5, 10, 21], [6, 9, 22], ...Array.from({ length: 12 }, (_, i) => [7 + i, 8, 23]), [19, 9, 22], [20, 10, 21], [21, 12, 19]], gold));
  c.rect(11, 6, 14, 6, light).rect(10, 7, 11, 7, light).rect(9, 18, 22, 18, dark);
  for (const x of [11.5, 19.5]) c.layer((l) => l.ellipse(x, 12.5, 2.5, 2.5, "#fff9d6"));
  c.rect(11, 12, 12, 13, OUTLINE).rect(19, 12, 20, 13, OUTLINE).rect(10, 8, 12, 8, dark).rect(19, 8, 21, 8, dark);
  c.rect(13, 17, 18, 17, OUTLINE).set(12, 16, OUTLINE).set(19, 16, OUTLINE);
  c.layer((l) => l.mirror([[26, 11, 12], [27, 11, 14], [28, 11, 12]], "#e5394b").rect(15, 27, 16, 27, "#ff8a95"));
  return c;
}

const tee = (top, neck, top2) => ({ top, neck, top2 });
const under = (draw) => ({ under: true, draw });

/** Orden de la pantalla: todos mezclados, sin agrupar por edad, sexo ni condición. */
export const AVATARS = [
  ["Lemon", () => lemon()],
  ["Niña con coletas", () => person({ bg: "cian", skin: "clara", hair: "castano", style: "coletas", clothes: tee("#ff9e44"), look: { kid: true, mouth: "abierta" } })],
  ["Hombre con barba", () => person({ bg: "crema", skin: "oliva", hair: "negro", style: "degradado", clothes: tee("#2f7de0", "camisa"), look: { mouth: null, cheeks: false }, extras: [beard(HAIR.negro[0])] })],
  ["Señora mayor con moño y gafas", () => person({ bg: "violeta", skin: "rosada", hair: "blanco", style: "mono", clothes: tee("#00707a", "pico"), look: { old: true }, extras: [glasses("#a04800")] })],
  ["Chico con silla de ruedas", () => wheelchair({ bg: "lima", skin: "dorada", hair: "castano", kind: "corto", top: "#e5394b", legs: "#2b4a80", frame: "#41e8e4" })],
  ["Chica con afro", () => person({ bg: "naranja", skin: "oscura", hair: "negro", style: "afro", clothes: tee("#b9f43a"), look: { mouth: "abierta" } })],
  ["Gato", () => animal({ bg: "rosa", fur: "#8d97aa", shade: "#6c778d", inner: "#f8a3a0", muzzle: "#ffffff", ears: pointed, extra: (c) => c.rect(12, 8, 12, 10, "#5b6579").rect(15, 8, 16, 10, "#5b6579").rect(19, 8, 19, 10, "#5b6579").rect(6, 17, 8, 17, OUTLINE).rect(23, 17, 25, 17, OUTLINE) })],
  ["Niño con audífono", () => person({ bg: "azul", skin: "clara", hair: "rubio", style: "puntas", clothes: tee("#e5394b", "redondo", "#ffffff"), look: { kid: true }, extras: [aid] })],
  ["Mujer con pañuelo", () => person({ bg: "rosa", skin: "oliva", cover: hijab("#00707a", "#005961"), clothes: tee("#6b3fb0") })],
  ["Señor mayor", () => person({ bg: "lima", skin: "clara", hair: "blanco", style: "entradas", clothes: tee("#a04800", "camisa"), look: { old: true }, extras: [(c) => c.rows([[17, 13, 18], [18, 12, 19]], "#e4e8f0").rect(14, 19, 17, 19, OUTLINE)] })],
  ["Chica pelirroja con pecas", () => person({ bg: "cian", skin: "rosada", hair: "cobre", style: "largo", clothes: tee("#2f6a12", "capucha"), extras: [freckles] })],
  ["Chico con rastas", () => person({ bg: "crema", skin: "profunda", hair: "negro", style: "rastas", clothes: tee("#ff9e44", "capucha"), look: { mouth: "abierta" } })],
  ["Robot", robot],
  ["Niña con parche", () => person({ bg: "violeta", skin: "morena", hair: "negro", style: "trenzas", clothes: tee("#ffd96b"), look: { kid: true, mouth: "abierta" }, extras: [patch("#ff8cc2")] })],
  ["Mujer con vitíligo", () => person({ bg: "lima", skin: "morena", hair: "negro", style: "melenaRizada", clothes: tee("#e0559b", "pico"), extras: [under(vitiligo("#f0cba6"))] })],
  ["Chico asiático con gafas", () => person({ bg: "naranja", skin: "dorada", hair: "negro", style: "flequillo", clothes: tee("#33405f", "capucha"), extras: [glasses("#e5394b")] })],
  ["Deportista con prótesis", () => prosthesis({ bg: "azul", skin: "oscura", hair: "negro", kind: "corto" })],
  ["Perro", () => animal({ bg: "lima", fur: "#d99a60", shade: "#b87b44", inner: "#85532a", muzzle: "#fff3df", ears: (c) => { for (const x of [5, 26]) c.layer((l) => l.ellipse(x, 14, 2.8, 6.5, "#85532a")); }, extra: (c) => c.rect(15, 21, 16, 22, "#f2667c") })],
  ["Persona con el pelo azul", () => person({ bg: "rosa", skin: "clara", hair: "azul", style: "raya", clothes: tee("#0e1b30", "redondo"), extras: [(c) => c.set(8, 17, "#ffd96b").set(23, 17, "#ffd96b")] })],
  ["Niño con turbante", () => person({ bg: "cian", skin: "oliva", cover: turban, clothes: tee("#6b3fb0"), look: { kid: true, mouth: "abierta" } })],
  ["Mujer sin pelo, con pañuelo de flores", () => person({ bg: "crema", skin: "clara", cover: scarf, clothes: tee("#41c8c4", "pico") })],
  ["Hombre con gafas oscuras y bastón blanco", whiteCaneWalker],
  ["Zorro", () => animal({ bg: "azul", fur: "#f08030", shade: "#cf621a", inner: "#33405f", muzzle: "#ffffff", ears: pointed, extra: (c) => c.mirror([[15, 6, 7], [16, 6, 8], [17, 6, 9], [18, 6, 9], [19, 6, 9]], "#ffffff") })],
  ["Chica con implante coclear", () => person({ bg: "naranja", skin: "dorada", hair: "castano", style: "raya", clothes: tee("#2f7de0"), look: { mouth: "abierta" }, extras: [implant] })],
  ["Señora mayor de pelo corto", () => person({ bg: "cian", skin: "oscura", hair: "gris", style: "rizos", clothes: tee("#e5394b", "pico"), look: { old: true, eyes: "feliz" } })],
  ["Chico con gorro", () => person({ bg: "violeta", skin: "rosada", hair: "cobre", cover: beanie("#2f6a12", "#7ed321"), clothes: tee("#ff9e44", "capucha") })],
  ["Mujer con silla de ruedas", () => wheelchair({ bg: "rosa", skin: "clara", hair: "rubio", kind: "largo", top: "#6b3fb0", legs: "#33405f", frame: "#ff9e44" })],
  ["Niño sin pelo", () => person({ bg: "azul", skin: "dorada", style: "pelon", clothes: tee("#b9f43a", "redondo", "#7ed321"), look: { kid: true, mouth: "abierta" } })],
  ["Búho", owl],
  ["Mujer con media melena", () => person({ bg: "crema", skin: "dorada", hair: "negro", style: "melena", clothes: tee("#e5394b", "camisa") })],
  ["Niña rubia con gafas", () => person({ bg: "violeta", skin: "clara", hair: "rubio", style: "largo", clothes: tee("#41c8c4"), look: { kid: true, mouth: "abierta" }, extras: [bigGlasses("#6b3fb0")] })],
  ["Niño de pelo castaño", () => person({ bg: "lima", skin: "clara", hair: "castano", style: "raya", clothes: tee("#2f7de0", "redondo", "#62a8ff"), look: { kid: true } })],
  ["Superheroína", () => person({ bg: "cian", skin: "morena", hair: "castano", style: "melenaRizada", behind: cape("#e5394b", "#b3261e"), clothes: tee("#6b3fb0"), look: { mouth: "abierta" }, extras: [mask("#ffb400"), star] })],
  ["Superhéroe", () => person({ bg: "crema", skin: "dorada", hair: "negro", style: "puntas", behind: cape("#6b3fb0", "#4a2a80"), clothes: tee("#4fa01c"), extras: [mask("#7ed321"), leaf] })],
  ["Oso panda", () => animal({ bg: "lima", fur: "#ffffff", shade: "#d3dbe8", muzzle: "#ffffff", ears: (c) => { for (const x of [7.5, 23.5]) c.layer((l) => l.ellipse(x, 6.5, 3.6, 3.6, PANDA_INK)); }, extra: pandaMarks })],
  ["Mono", () => animal({ bg: "naranja", fur: "#8a5a34", shade: "#6b3f22", muzzle: "#f3cf9f", ears: (c) => { for (const x of [4.5, 26.5]) c.layer((l) => l.ellipse(x, 14, 3.6, 4, "#8a5a34").ellipse(x, 14, 1.8, 2.2, "#f3cf9f")); }, extra: monkeyFace })],
  ["Villano del espacio", spaceVillain],
  ["Piloto espacial", () => spacePerson({ bg: "azul", skin: "clara", hair: "rubio", style: "raya", clothes: tee("#2f7de0", "camisa"), extras: [pilot] })],
  ["Princesa del espacio", () => spacePerson({ bg: "azul", skin: "dorada", hair: "castano", style: "largo", behind: cape("#e0559b", "#a8326e"), clothes: tee("#f5f8ff", "pico"), look: { mouth: "abierta" }, extras: [tiara] })],
  ["Monstruo peludo", shaggy],
  ["Robot pequeño con ruedas", rollingRobot],
  ["Robot dorado con pajarita", goldenRobot],
];
