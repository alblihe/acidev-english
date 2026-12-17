// Los paisajes del mapa (D-049), la llama de la racha y la bandera. Dibujos propios.
// node scripts/dibujos/mapa.mjs [lámina.png]
import fs from "node:fs";
import sharp from "sharp";

import { Canvas, OUTLINE } from "./lienzo.mjs";

const [W, H] = [192, 44];
const landscape = (sky) => {
  const c = new Canvas(W, H);
  const band = Math.ceil(H / sky.length);
  sky.forEach((color, i) => c.rect(0, i * band, W - 1, (i + 1) * band - 1, color));
  return c;
};
/** Suelo con dos tonos y, encima, el camino que lleva a la primera parada. */
const ground = (c, y, [base, dark], path = "#ffd98a") => {
  c.rect(0, y, W - 1, H - 1, base);
  for (let x = 3; x < W; x += 11) c.rect(x, y + 2 + (x % 3), x + 2, y + 2 + (x % 3), dark);
  if (path) for (let x = 2; x < W; x += 8) c.rect(x, H - 4, x + 4, H - 3, path);
  return c;
};
const cloud = (c, x, y, color = "#ffffff") => c.rect(x + 3, y, x + 8, y, color).rect(x + 1, y + 1, x + 11, y + 1, color).rect(x, y + 2, x + 13, y + 3, color);
const hill = (c, cx, cy, rx, ry, color) => c.ellipse(cx, cy, rx, ry, color);
const pine = (c, x, base, size, color, light) =>
  c.layer((l) => {
    l.rect(x - 1, base - 2, x, base, "#6b3f22");
    for (let i = 0; i < size; i += 1) {
      const half = 1 + Math.floor((i % 5) * 0.7 + i * 0.28);
      l.rect(x - half, base - 2 - size + i, x + half - 1, base - 2 - size + i, color);
      l.set(x - half, base - 2 - size + i, light);
    }
  });
const tree = (c, x, base, r, color, light) =>
  c.layer((l) => {
    l.rect(x - 1, base - 6, x + 1, base, "#7a4a2b");
    l.ellipse(x, base - 5 - r, r + 1, r, color).ellipse(x - 2, base - 7 - r, Math.max(1, r - 3), Math.max(1, r - 4), light);
  });
const house = (c, x, base, w, wall, roof) =>
  c.layer((l) => {
    l.rect(x, base - 9, x + w, base, wall);
    for (let i = 0; i < 6; i += 1) l.rect(x - 2 + i, base - 10 - i, x + w + 2 - i, base - 10 - i, roof);
    l.rect(x + 2, base - 5, x + 5, base, "#7a4a2b").rect(x + w - 5, base - 7, x + w - 2, base - 4, "#ffe680");
    l.set(x + 5, base - 3, "#ffe680");
  });

function pueblo() {
  const c = landscape(["#5aa9f0", "#76bbf5", "#98cff8", "#bce2fb"]);
  cloud(c, 18, 6); cloud(c, 92, 4); cloud(c, 158, 9);
  hill(c, 30, 44, 46, 16, "#6cc06a"); hill(c, 120, 46, 60, 18, "#5bb05e"); hill(c, 185, 44, 34, 15, "#6cc06a");
  ground(c, 33, ["#86d65a", "#5fae3c"]);
  tree(c, 12, 34, 6, "#3f9a4a", "#69c468"); tree(c, 180, 34, 6, "#3f9a4a", "#69c468");
  house(c, 30, 34, 16, "#fff1d6", "#e0553f"); house(c, 62, 35, 18, "#ffe0c2", "#2f7de0");
  // La torre del reloj, en el centro.
  c.layer((l) => {
    l.rect(91, 12, 101, 35, "#f6e3bd");
    for (let i = 0; i < 6; i += 1) l.rect(89 + i, 11 - i, 103 - i, 11 - i, "#e0553f");
    l.ellipse(96, 17, 3, 3, "#ffffff").rect(96, 15, 96, 17, OUTLINE).set(97, 17, OUTLINE);
    l.rect(94, 29, 98, 35, "#7a4a2b").rect(94, 23, 98, 25, "#ffe680");
  });
  house(c, 115, 35, 17, "#fff1d6", "#8a5cd0"); house(c, 147, 34, 16, "#ffe0c2", "#e08a2f");
  return c;
}

function bosque() {
  const c = landscape(["#1d6a6a", "#25807a", "#33978a", "#49ae98"]);
  for (let x = 4; x < W; x += 13) pine(c, x, 33, 17 + (x % 7), "#1c5a4c", "#2b7561");
  ground(c, 33, ["#4c9e4a", "#37803a"]);
  for (const [x, r] of [[14, 8], [44, 7], [76, 9], [128, 9], [156, 7], [182, 8]]) tree(c, x, 36, r, "#2f8f45", "#57b95c");
  // Una seta gigante y unos ojos curiosos.
  c.layer((l) => l.rect(99, 28, 104, 37, "#fff1d6").ellipse(101.5, 25, 9, 6, "#e0443f").rect(91, 28, 112, 33, null));
  c.layer((l) => l.rect(99, 28, 104, 37, "#fff1d6"));
  c.rect(96, 23, 97, 24, "#ffffff").rect(102, 21, 104, 22, "#ffffff").rect(107, 25, 108, 26, "#ffffff").set(100, 32, OUTLINE).set(103, 32, OUTLINE);
  for (const [x, y] of [[60, 28], [64, 28], [142, 25], [146, 25]]) c.rect(x, y, x + 1, y + 1, "#ffe680");
  return c;
}

function playa() {
  const c = landscape(["#ff9a56", "#ffb062", "#ffc873", "#ffdc8c"]);
  c.ellipse(96, 24, 11, 11, "#fff0a8").ellipse(96, 24, 9, 9, "#fffbe0");
  cloud(c, 28, 7, "#ffe9c9"); cloud(c, 142, 5, "#ffe9c9");
  c.rect(0, 25, W - 1, 34, "#2aa5c4").rect(0, 25, W - 1, 25, "#7fe0e8");
  for (let x = 5; x < W; x += 17) c.rect(x, 28 + (x % 4), x + 5, 28 + (x % 4), "#7fe0e8");
  c.rect(90, 27, 102, 27, "#fff0a8").rect(93, 30, 99, 30, "#fff0a8");
  ground(c, 35, ["#ffe0a0", "#e8bd6e"], "#fff7dd");
  // Un barco de vela, una palmera y una caracola.
  c.layer((l) => {
    l.rows([[28, 130, 148], [29, 131, 147], [30, 133, 145]], "#b5543c");
    l.rect(139, 13, 139, 27, "#7a4a2b");
    for (let i = 0; i < 12; i += 1) l.rect(141, 14 + i, 141 + Math.floor(i * 0.8), 14 + i, "#ffffff");
    for (let i = 0; i < 9; i += 1) l.rect(137 - Math.floor(i * 0.7), 17 + i, 137, 17 + i, "#ffd0c2");
  });
  for (const x of [22, 172]) {
    c.layer((l) => {
      l.line(x, 38, x + 3, 18, "#9a6234", 2);
      l.line(x + 3, 17, x - 6, 20, "#3f9a4a", 2).line(x + 3, 17, x + 13, 20, "#3f9a4a", 2).line(x + 3, 16, x - 3, 11, "#57b95c", 2).line(x + 3, 16, x + 10, 11, "#57b95c", 2);
      l.rect(x + 2, 19, x + 3, 20, "#7a4a2b");
    });
  }
  c.layer((l) => l.ellipse(60, 37, 4, 3, "#ff9cae").rect(58, 36, 61, 36, "#ffd3da"));
  return c;
}

function montana() {
  const c = landscape(["#6a5acb", "#8270d8", "#a08ce4", "#c3b1f0"]);
  const peak = (cx, top, color, shade) => {
    for (let y = top; y < H; y += 1) {
      const half = Math.round((y - top) * 1.15);
      c.rect(cx - half, y, cx, y, color).rect(cx + 1, y, cx + half, y, shade);
      if (y - top < 8) c.rect(cx - half, y, cx + half - (y - top > 5 ? 3 : 0), y, "#ffffff");
    }
  };
  peak(28, 14, "#7f7fb0", "#62629a"); peak(164, 12, "#7f7fb0", "#62629a"); peak(62, 18, "#8d8dbd", "#6c6ca4"); peak(130, 17, "#8d8dbd", "#6c6ca4");
  peak(96, 5, "#9a9ac8", "#7474ac");
  cloud(c, 6, 6, "#e6dcff"); cloud(c, 118, 8, "#e6dcff");
  ground(c, 35, ["#8fae9a", "#6f917d"]);
  for (const x of [10, 46, 76, 116, 148, 182]) pine(c, x, 37, 11 + (x % 4), "#2f6d5a", "#4c8f76");
  // La bandera de la cima.
  c.layer((l) => l.rect(96, 0, 96, 5, "#ffffff").rect(97, 0, 101, 2, "#e0443f"));
  return c;
}

function castillo() {
  const c = landscape(["#141a44", "#1c2459", "#27306f", "#343d86"]);
  for (const [x, y] of [[9, 5], [24, 13], [41, 4], [57, 10], [70, 3], [122, 5], [137, 13], [150, 4], [178, 17], [186, 6]]) c.set(x, y, "#ffffff");
  c.ellipse(164, 10, 6, 6, "#fff0a8").ellipse(167, 8, 5, 5, "#1c2459");
  hill(c, 40, 46, 50, 14, "#22305e"); hill(c, 152, 46, 54, 15, "#22305e");
  ground(c, 36, ["#3d6a52", "#2d523f"]);
  const [stone, dark, light] = ["#a9b2cc", "#8088a8", "#ffe066"];
  const tower = (l, x, w, top) => {
    l.rect(x, top, x + w, 37, stone).rect(x + w - 1, top, x + w, 37, dark);
    for (let i = x - 1; i <= x + w; i += 3) l.rect(i, top - 2, i + 1, top, stone);
    l.rect(x + Math.floor(w / 2) - 1, top + 5, x + Math.floor(w / 2) + 1, top + 8, light);
  };
  c.layer((l) => { tower(l, 70, 10, 15); tower(l, 112, 10, 15); });
  c.layer((l) => {
    l.rect(80, 24, 112, 37, stone);
    for (let x = 80; x < 112; x += 4) l.rect(x, 22, x + 1, 24, stone);
    l.rect(82, 28, 85, 30, dark).rect(106, 31, 109, 33, dark);
  });
  c.layer((l) => tower(l, 89, 14, 9));
  c.layer((l) => l.ellipse(96, 33, 4, 5, "#5a331b").rect(92, 33, 100, 37, "#5a331b"));
  c.set(98, 34, light);
  for (const [x, y] of [[75, 5], [96, 0], [117, 5]]) c.layer((l) => l.rect(x, y, x, y + 7, "#ffffff").rect(x + 1, y, x + 5, y + 2, "#b9f43a"));
  for (const x of [14, 34, 54, 138, 158, 178]) pine(c, x, 38, 11 + (x % 3), "#234b45", "#33645a");
  return c;
}

function racha() {
  const c = new Canvas(16, 18);
  c.layer((l) => {
    l.rows([[1, 8, 8], [2, 7, 8], [3, 6, 9], [4, 6, 9], [5, 5, 10], [6, 4, 11], [7, 3, 11], [8, 3, 12], [9, 2, 13], [10, 2, 13], [11, 2, 13], [12, 2, 13], [13, 3, 12], [14, 3, 12], [15, 5, 10]], "#ff7a2f");
    l.rows([[7, 8, 8], [8, 7, 9], [9, 6, 9], [10, 5, 10], [11, 5, 11], [12, 4, 11], [13, 5, 10], [14, 5, 10]], "#ffc93d");
    l.rows([[11, 7, 8], [12, 6, 9], [13, 6, 9], [14, 7, 8]], "#fff6c4");
  });
  return c;
}

function bandera() {
  const c = new Canvas(16, 18);
  c.layer((l) => l.rect(3, 1, 4, 16, "#e4e8f0").rows([[2, 5, 13], [3, 5, 12], [4, 5, 11], [5, 5, 10], [6, 5, 11], [7, 5, 12], [8, 5, 13]], "#b9f43a").rect(5, 8, 12, 8, "#7ed321"));
  return c;
}

const DRAWINGS = { pueblo, bosque, playa, montana, castillo, racha, bandera };
fs.mkdirSync("public/mapa", { recursive: true });
for (const [name, draw] of Object.entries(DRAWINGS)) fs.writeFileSync(`public/mapa/${name}.svg`, draw().svg());

if (process.argv[2]) {
  let top = 10;
  const layers = [];
  for (const draw of Object.values(DRAWINGS)) {
    const c = draw();
    const scale = c.size === W ? 5 : 8;
    layers.push({ input: await sharp(Buffer.from(c.svg()), { density: 72 * scale }).resize(c.size * scale, c.height * scale, { kernel: "nearest" }).png().toBuffer(), left: 10, top });
    top += c.height * scale + 10;
  }
  await sharp({ create: { width: W * 5 + 20, height: top, channels: 4, background: "#0e1b30" } }).composite(layers).png().toFile(process.argv[2]);
}
