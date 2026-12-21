// Los premios (D-050): medallas, copas, cofres y tesoros. Dibujos propios.
// node scripts/dibujos/premios.mjs [lámina.png]
import fs from "node:fs";
import sharp from "sharp";

import { Canvas, OUTLINE } from "./lienzo.mjs";

const S = 24;
const art = (...layers) => {
  const c = new Canvas(S);
  for (const draw of layers) c.layer(draw);
  return c;
};

/* ---------- Medallas: una por zona ---------- */

const EMBLEMS = {
  pueblo: ["#5aa9f0", "#e0553f", (l) => l.rows([[12, 11, 12], [13, 10, 13], [14, 9, 14]], "#e0553f").rect(10, 15, 13, 18, "#fff1d6").rect(11, 17, 12, 18, "#7a4a2b")],
  bosque: ["#8fe08a", "#25807a", (l) => l.rows([[11, 11, 12], [12, 10, 13], [13, 9, 14], [14, 10, 13], [15, 8, 15], [16, 8, 15]], "#1c5a4c").rect(11, 17, 12, 18, "#7a4a2b")],
  playa: ["#ffc873", "#2aa5c4", (l) => l.ellipse(11.5, 14, 2.6, 2.6, "#fffbe0").rect(7, 15, 16, 16, "#2aa5c4").rect(8, 17, 15, 18, "#1f7f9c")],
  montana: ["#c3b1f0", "#6a5acb", (l) => l.rows([[14, 10, 13], [15, 9, 14], [16, 8, 15], [17, 7, 16]], "#62629a").rows([[11, 11, 12], [12, 11, 12], [13, 10, 13]], "#ffffff")],
  castillo: ["#343d86", "#b9f43a", (l) => l.rect(8, 13, 15, 18, "#a9b2cc").rect(8, 11, 9, 12, "#a9b2cc").rect(11, 11, 12, 12, "#a9b2cc").rect(14, 11, 15, 12, "#a9b2cc").rect(11, 16, 12, 18, "#5a331b")],
  // Ruta 2 (D-059)
  puerto: ["#7cbdf3", "#e0443f", (l) => l.rect(11, 10, 12, 18, "#3a3f5c").rect(9, 12, 14, 12, "#3a3f5c").rect(8, 15, 8, 17, "#3a3f5c").rect(15, 15, 15, 17, "#3a3f5c").rect(9, 18, 14, 18, "#3a3f5c")],
  granja: ["#a5d65c", "#c9392f", (l) => l.rows([[10, 10, 13], [11, 9, 14], [12, 8, 15]], "#8a2a22").rect(8, 13, 15, 18, "#c9392f").rect(10, 15, 13, 18, "#ffffff")],
  ciudad: ["#45558f", "#f0a46a", (l) => l.rect(11, 12, 12, 19, "#2b2f45").rect(9, 9, 14, 11, "#ffe066")],
  lago: ["#b5def0", "#3a9ad0", (l) => l.rect(7, 16, 16, 18, "#3a9ad0").rows([[14, 8, 15], [15, 9, 14]], "#b5703c").rect(11, 10, 11, 13, "#7a4a2b")],
  torre: ["#fad6a6", "#2f7de0", (l) => l.rect(10, 11, 13, 19, "#c8b8a0").set(10, 10, "#c8b8a0").set(13, 10, "#c8b8a0").rect(11, 13, 12, 14, "#5a331b").rect(11, 17, 12, 19, "#5a331b")],
};

const medal = ([field, ribbon, emblem]) => {
  const c = art(
    (l) => l.line(6, 1, 10, 7, ribbon, 3).line(15, 1, 11, 7, ribbon, 3),
    (l) => l.ellipse(11.5, 14.5, 8, 8, "#ffc93d"),
  );
  c.ellipse(11.5, 14.5, 6, 6, field);
  c.set(5, 11, "#fff6c4").set(6, 10, "#fff6c4").set(7, 9, "#fff6c4");
  emblem(c);
  return c;
};

/* ---------- Copas: una por nivel ---------- */

const CUPS = {
  inicial: ["#d98a4a", "#f3b27a", "#a35f2a"],
  a1_a2: ["#b9c4d8", "#eef3fb", "#8390aa"],
  b1: ["#ffc93d", "#fff0a8", "#d9961a"],
  b2: ["#5fd8ea", "#d5fbff", "#2b97b5"],
};

const cup = ([base, light, dark]) => {
  const c = art(
    (l) => l.rect(2, 4, 4, 5, base).rect(2, 6, 3, 8, base).rect(3, 9, 5, 10, base).rect(19, 4, 21, 5, base).rect(20, 6, 21, 8, base).rect(18, 9, 20, 10, base),
    (l) => l.rect(5, 2, 18, 8, base).rows([[9, 6, 17], [10, 6, 17], [11, 7, 16], [12, 8, 15], [13, 10, 13]], base),
    (l) => l.rect(11, 14, 12, 17, dark),
    (l) => l.rect(8, 18, 15, 18, base).rect(6, 19, 17, 21, "#5a331b").rect(9, 20, 14, 20, "#ffe066"),
  );
  c.rect(5, 2, 18, 2, light).rect(7, 4, 7, 9, light).rect(16, 4, 17, 8, dark);
  // La estrella.
  c.rows([[4, 11, 12], [5, 10, 13], [6, 9, 14], [7, 10, 13], [8, 10, 10], [8, 13, 13]], "#ffffff");
  return c;
};

/* ---------- Cofre ---------- */

const [WOOD, WOOD_DARK, GOLD] = ["#b5713a", "#7a4a2b", "#ffc93d"];

const chest = () => {
  const c = art((l) => l.rows([[6, 4, 19], [7, 3, 20]], WOOD).rect(2, 8, 21, 11, WOOD).rect(2, 12, 21, 20, WOOD));
  c.rect(2, 12, 21, 12, OUTLINE).rect(2, 16, 21, 16, WOOD_DARK).rect(2, 20, 21, 20, WOOD_DARK).rect(5, 8, 18, 8, "#d99a60");
  for (const x of [5, 17]) c.rect(x, 6, x + 1, 20, GOLD);
  return c.layer((l) => l.rect(10, 11, 13, 15, GOLD).rect(11, 13, 12, 14, OUTLINE));
};

const chestOpen = () => {
  const c = art(
    (l) => l.rows([[1, 4, 19], [2, 3, 20]], WOOD).rect(2, 3, 21, 8, WOOD_DARK),
    (l) => l.rect(2, 13, 21, 20, WOOD),
  );
  for (const x of [5, 17]) c.rect(x, 1, x + 1, 3, GOLD).rect(x, 13, x + 1, 20, GOLD);
  c.rect(3, 9, 20, 12, "#fff0a8").rect(5, 8, 18, 8, "#fff6c4").rect(8, 6, 15, 7, "#fff6c4").rect(10, 4, 13, 5, "#ffffff");
  c.rect(2, 17, 21, 17, WOOD_DARK).rect(2, 20, 21, 20, WOOD_DARK);
  return c.layer((l) => l.rect(10, 13, 13, 15, GOLD));
};

/* ---------- Tesoros, en el orden de src/lib/rewards/content.ts ---------- */

const TREASURES = {
  llave: () => {
    const c = art((l) => l.ellipse(6.5, 11.5, 5, 5, GOLD).rect(11, 10, 21, 12, GOLD).rect(16, 13, 17, 15, GOLD).rect(20, 13, 21, 16, GOLD));
    c.ellipse(6.5, 11.5, 2, 2, OUTLINE).rect(12, 10, 20, 10, "#fff0a8");
    return c;
  },
  gema: () => {
    const c = art((l) => l.rows([[6, 6, 17], [7, 5, 18], [8, 4, 19], [9, 3, 20], ...Array.from({ length: 9 }, (_, i) => [10 + i, 3 + i, 20 - i])], "#41c8e8"));
    c.rows([[6, 7, 10], [7, 6, 9], [8, 5, 8]], "#d5fbff").rect(3, 9, 20, 9, "#2b97b5").rows([[11, 9, 14], [12, 9, 14], [13, 10, 13], [14, 10, 13], [15, 11, 12]], "#8fe9f8");
    return c;
  },
  tarta: () => {
    const c = art(
      (l) => l.rows([[8, 13, 19], [9, 9, 20], [10, 5, 21], [11, 3, 21]], "#fff1f5").rect(3, 12, 21, 19, "#f3c08b"),
      (l) => l.ellipse(16, 5.5, 2.5, 2.5, "#e0443f"),
    );
    c.rect(3, 15, 21, 16, "#ff8cc2").rect(3, 12, 21, 12, "#ffd0e0").set(15, 5, "#ffd0c2");
    return c;
  },
  estrella: () => {
    const c = art((l) =>
      l.rows([[2, 11, 12], [3, 11, 12], [4, 10, 13], [5, 10, 13], [6, 9, 14], [7, 9, 14], [8, 2, 21], [9, 3, 20], [10, 4, 19], [11, 5, 18], [12, 6, 17], [13, 6, 17], [14, 5, 18], [15, 5, 18], [16, 4, 19], [17, 4, 10], [17, 13, 19], [18, 3, 8], [18, 15, 20], [19, 3, 6], [19, 17, 20]], GOLD),
    );
    c.rect(9, 9, 10, 12, OUTLINE).rect(13, 9, 14, 12, OUTLINE).rect(10, 14, 13, 14, OUTLINE).rect(5, 9, 7, 9, "#fff6c4");
    return c;
  },
  paraguas: () => {
    const c = art(
      (l) => l.rect(11, 12, 12, 20, "#7a4a2b").rect(7, 20, 12, 21, "#7a4a2b").rect(7, 18, 8, 21, "#7a4a2b"),
      (l) => l.rows([[2, 11, 12], [3, 8, 15], [4, 6, 17], [5, 5, 18], [6, 4, 19], [7, 3, 20], [8, 2, 21], [9, 2, 21], [10, 2, 21], [11, 2, 4], [11, 9, 14], [11, 19, 21]], "#8a5cd0"),
    );
    c.rows([[4, 10, 13], [5, 10, 13], [6, 9, 14], [7, 9, 14], [8, 9, 14], [9, 9, 14], [10, 9, 14], [11, 9, 14]], "#c99bff");
    return c;
  },
  manzana: () => {
    const c = art(
      (l) => l.ellipse(8, 13, 5.5, 7, "#e0443f").ellipse(15, 13, 5.5, 7, "#e0443f").rect(9, 9, 14, 19, "#e0443f"),
      (l) => l.rect(11, 3, 12, 8, "#7a4a2b"),
      (l) => l.rows([[2, 15, 18], [3, 14, 19], [4, 14, 18]], "#57b95c"),
    );
    c.rect(5, 10, 6, 13, "#ffb0a8").set(7, 9, "#ffb0a8");
    return c;
  },
  nube: () => {
    const c = art((l) => l.ellipse(8, 10, 5, 5, "#ffffff").ellipse(14.5, 8.5, 5.5, 5.5, "#ffffff").rect(2, 11, 21, 16, "#ffffff"));
    c.rect(3, 15, 20, 16, "#c6dcfb").rect(8, 11, 9, 12, OUTLINE).rect(14, 11, 15, 12, OUTLINE).rect(10, 14, 13, 14, OUTLINE).rect(6, 13, 7, 13, "#f8a3a0").rect(16, 13, 17, 13, "#f8a3a0");
    return c;
  },
  huevo: () => {
    const c = art((l) => l.ellipse(11.5, 14, 7.5, 7, "#fff1d6").ellipse(11.5, 10, 6, 8, "#fff1d6"));
    c.rect(8, 11, 9, 13, OUTLINE).rect(14, 11, 15, 13, OUTLINE).rect(10, 16, 13, 16, OUTLINE).set(9, 15, OUTLINE).set(14, 15, OUTLINE);
    c.rect(8, 5, 9, 6, "#ffffff").rect(6, 15, 7, 15, "#f8a3a0").rect(16, 15, 17, 15, "#f8a3a0");
    return c;
  },
  reloj: () => {
    const c = art(
      (l) => l.ellipse(5.5, 5, 3, 3, "#e0443f").ellipse(17.5, 5, 3, 3, "#e0443f").line(6, 19, 4, 21, "#7a4a2b", 2).line(16, 19, 18, 21, "#7a4a2b", 2),
      (l) => l.ellipse(11.5, 12.5, 8, 8, "#e0443f"),
    );
    c.ellipse(11.5, 12.5, 6, 6, "#ffffff").rect(11, 8, 12, 13, OUTLINE).rect(13, 12, 15, 13, OUTLINE);
    return c;
  },
  libro: () => {
    const c = art((l) => l.rect(1, 6, 22, 19, "#2f7de0"), (l) => l.rows([[4, 3, 9], [5, 2, 10]], "#ffffff").rows([[4, 14, 20], [5, 13, 21]], "#ffffff").rect(2, 6, 11, 17, "#ffffff").rect(12, 6, 21, 17, "#ffffff"));
    c.rect(11, 5, 12, 17, "#a9b2cc");
    for (const y of [8, 11, 14]) c.rect(4, y, 9, y, "#8390aa").rect(14, y, 19, y, "#8390aa");
    return c;
  },
  brujula: () => {
    const c = art((l) => l.rect(10, 1, 13, 3, GOLD), (l) => l.ellipse(11.5, 13, 9, 9, GOLD));
    c.ellipse(11.5, 13, 7, 7, "#fff1d6").rows([[7, 11, 12], [8, 11, 12], [9, 10, 13], [10, 10, 13], [11, 9, 14], [12, 9, 14]], "#e0443f");
    c.rows([[13, 9, 14], [14, 9, 14], [15, 10, 13], [16, 10, 13], [17, 11, 12], [18, 11, 12]], "#2f7de0").rect(11, 12, 12, 13, "#ffffff");
    return c;
  },
  cohete: () => {
    const c = art(
      (l) => l.rect(9, 17, 14, 19, "#ff7a2f").rect(10, 20, 13, 22, "#ffc93d"),
      (l) => l.rows([[12, 5, 7], [13, 4, 7], [14, 4, 7], [15, 4, 7], [16, 4, 6]], "#e0443f").rows([[12, 16, 18], [13, 16, 19], [14, 16, 19], [15, 16, 19], [16, 17, 19]], "#e0443f"),
      (l) => l.rows([[1, 11, 12], [2, 10, 13], [3, 9, 14], [4, 9, 14]], "#e0443f").rect(8, 5, 15, 15, "#eef3fb").rect(9, 16, 14, 16, "#8390aa"),
    );
    c.ellipse(11.5, 8.5, 2.6, 2.6, OUTLINE).ellipse(11.5, 8.5, 1.6, 1.6, "#41e8e4");
    return c;
  },
};

const DRAWINGS = {
  ...Object.fromEntries(Object.entries(EMBLEMS).map(([zone, values]) => [`medalla-${zone}`, () => medal(values)])),
  ...Object.fromEntries(Object.entries(CUPS).map(([level, colors]) => [`copa-${level}`, () => cup(colors)])),
  cofre: chest,
  "cofre-abierto": chestOpen,
  ...Object.fromEntries(Object.entries(TREASURES).map(([name, draw]) => [`tesoro-${name}`, draw])),
};

fs.mkdirSync("public/premios", { recursive: true });
for (const [name, draw] of Object.entries(DRAWINGS)) fs.writeFileSync(`public/premios/${name}.svg`, draw().svg());

if (process.argv[2]) {
  const cols = 6;
  const size = 144;
  const list = Object.values(DRAWINGS);
  const layers = await Promise.all(
    list.map(async (draw, i) => ({
      input: await sharp(Buffer.from(draw().svg()), { density: 72 * 6 }).resize(size, size, { kernel: "nearest" }).png().toBuffer(),
      left: 12 + (i % cols) * (size + 12),
      top: 12 + Math.floor(i / cols) * (size + 12),
    })),
  );
  await sharp({ create: { width: cols * (size + 12) + 12, height: Math.ceil(list.length / cols) * (size + 12) + 12, channels: 4, background: "#0e1b30" } })
    .composite(layers).png().toFile(process.argv[2]);
}
