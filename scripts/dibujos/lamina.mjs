// Guarda los avatares en public/avatares y, si se indica, una lámina para revisarlos.
// node scripts/dibujos/lamina.mjs [archivo.png]
import fs from "node:fs";
import sharp from "sharp";

import { AVATARS as NAMES } from "../../src/lib/avatars.ts";
import { AVATARS } from "./avatares.mjs";

if (NAMES.length !== AVATARS.length) throw new Error("Hay distinto número de nombres y de dibujos.");
fs.mkdirSync("public/avatares", { recursive: true });
AVATARS.forEach(([, draw], i) => fs.writeFileSync(`public/avatares/${i + 1}.svg`, draw().svg()));
if (!process.argv[2]) process.exit();

const cols = 6;
const [w, h] = [210, 262];
const rows = Math.ceil(AVATARS.length / cols);
const layers = [];
let labels = "";
for (const [i, [name, draw]] of AVATARS.entries()) {
  const [x, y] = [20 + (i % cols) * w, 20 + Math.floor(i / cols) * h];
  const svg = Buffer.from(draw().svg());
  const png = (size) => sharp(svg, { density: 72 * (size / 32) * 1 }).resize(size, size, { kernel: "nearest" }).png().toBuffer();
  layers.push({ input: await png(160), left: x, top: y }, { input: await png(32), left: x + 160 - 32, top: y + 168 });
  labels += `<text x="${x}" y="${y + 190}" font-size="15" font-weight="bold">${i + 1} ${NAMES[i].name}</text>`;
  const words = name.split(" ");
  const lines = [""];
  for (const word of words) {
    if ((lines.at(-1) + word).length > 22) lines.push("");
    lines[lines.length - 1] += `${word} `;
  }
  lines.forEach((line, n) => { labels += `<text x="${x}" y="${y + 212 + n * 16}" font-size="13">${line}</text>`; });
}
const [W, H] = [cols * w + 20, rows * h + 20];
layers.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="Verdana" fill="#f5f8ff">${labels}</svg>`), left: 0, top: 0 });
await sharp({ create: { width: W, height: H, channels: 4, background: "#0e1b30" } }).composite(layers).png().toFile(process.argv[2]);
