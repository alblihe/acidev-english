// Favicon con la cara de Lemon: src/app/favicon.ico y apple-icon.png, y public/iconos para Android.
// node scripts/dibujos/favicon.mjs
import fs from "node:fs";
import sharp from "sharp";

import { lemon } from "./avatares.mjs";
import { Canvas, OUTLINE } from "./lienzo.mjs";

/** A 16 píxeles no caben los detalles: versión simplificada, hecha aparte. */
function lemon16() {
  const c = new Canvas(16);
  c.rect(5, 0, 8, 0, "#7ed321").rect(4, 1, 8, 1, "#4fa01c");
  c.rows([[2, 5, 10], [3, 3, 12], [4, 2, 13], ...[5, 6, 7, 8, 9, 10].map((y) => [y, 1, 14]), [11, 2, 13], [12, 2, 13], [13, 4, 11], [14, 6, 9]], "#ffee00");
  c.rows([[11, 11, 13], [12, 9, 13], [13, 7, 11], [14, 6, 9]], "#ffb400");
  for (const x of [2, 9]) c.rect(x, 4, x + 4, 8, OUTLINE).rect(x + 1, 5, x + 3, 7, "#ffffff").rect(x + 2, 5, x + 2, 7, OUTLINE);
  c.rect(7, 5, 8, 5, OUTLINE).set(5, 10, OUTLINE).rect(6, 11, 9, 11, OUTLINE).set(10, 10, OUTLINE);
  return c;
}

const png = (canvas, size, background) => {
  const image = sharp(Buffer.from(canvas.svg()), { density: 72 * Math.ceil(size / 32) * 2 }).resize(size, size, { kernel: "nearest" });
  return (background ? image.flatten({ background }) : image).png().toBuffer();
};

// ICO con PNG dentro: cabecera, una entrada de 16 bytes por tamaño y los archivos.
const images = [[16, await png(lemon16(), 16)], [32, await png(lemon(null), 32)], [48, await png(lemon16(), 48)]];
const header = Buffer.alloc(6 + 16 * images.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(images.length, 4);
let offset = header.length;
images.forEach(([size, data], i) => {
  const at = 6 + 16 * i;
  header.writeUInt8(size, at);
  header.writeUInt8(size, at + 1);
  header.writeUInt16LE(1, at + 4);
  header.writeUInt16LE(32, at + 6);
  header.writeUInt32LE(data.length, at + 8);
  header.writeUInt32LE(offset, at + 12);
  offset += data.length;
});
fs.writeFileSync("src/app/favicon.ico", Buffer.concat([header, ...images.map(([, data]) => data)]));

// Pantalla de inicio del móvil: fondo lleno, porque iOS no admite transparencia.
async function homeIcon(size, face, file) {
  const margin = (size - face) / 2;
  await sharp({ create: { width: size, height: size, channels: 4, background: "#0b1930" } })
    .composite([{ input: await png(lemon(null), face), left: margin, top: margin }])
    .png()
    .toFile(file);
}
fs.mkdirSync("public/iconos", { recursive: true });
await homeIcon(180, 128, "src/app/apple-icon.png");
await homeIcon(192, 128, "public/iconos/lemon-192.png");
await homeIcon(512, 352, "public/iconos/lemon-512.png");

// Prueba: pestaña clara y oscura, y el icono del móvil.
if (process.argv[2]) {
  const tab = async (bg, left) => [
    { input: await sharp({ create: { width: 190, height: 60, channels: 4, background: bg } }).png().toBuffer(), left, top: 20 },
    { input: images[0][1], left: left + 14, top: 42 },
    { input: images[1][1], left: left + 50, top: 34 },
    { input: images[2][1], left: left + 110, top: 26 },
  ];
  await sharp({ create: { width: 840, height: 220, channels: 4, background: "#7d8ca6" } })
    .composite([
      ...(await tab("#ffffff", 20)), ...(await tab("#20242c", 230)),
      { input: "src/app/apple-icon.png", left: 440, top: 20 },
      { input: await png(lemon16(), 160), left: 650, top: 30 },
    ])
    .png().toFile(process.argv[2]);
}
