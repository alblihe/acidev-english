// Comprueba las escenas y las guarda en un documento cómodo de leer.
// node scripts/escenas/leer.mjs <archivo.md>
import fs from "node:fs";
import { registerHooks } from "node:module";

// En el código los archivos se importan sin extensión; Node la necesita.
registerHooks({ resolve: (name, context, next) => next(/^\.\/\w+$/.test(name) ? `${name}.ts` : name, context) });
const { AVATARS } = await import("../../src/lib/avatars.ts");
const { SCENES } = await import("../../src/lib/scenes/content.ts");

const LEVELS = { inicial: "Muy sencillas", a1_a2: "Nivel A1-A2", b1: "Nivel B1", b2: "Nivel B2 o más" };
const nameOf = (id) => AVATARS.find((avatar) => avatar.id === id)?.name;

const problems = [];
const slugs = new Set();
for (const scene of SCENES) {
  const bad = (text) => problems.push(`${scene.slug}: ${text}`);
  if (slugs.has(scene.slug)) bad("repetida");
  slugs.add(scene.slug);
  if (!scene.cast.every(nameOf)) bad("personaje desconocido");
  if (scene.lines.length < 4 || scene.lines.length > 6) bad("tiene que tener de 4 a 6 frases");
  if (scene.expressions.length < 2 || scene.expressions.length > 4) bad("tiene que tener de 2 a 4 expresiones");
  for (const { text } of scene.expressions) if (!scene.lines.some(([, en]) => en.includes(text))) bad(`«${text}» no está en el diálogo`);
  if (scene.level === "inicial") for (const [, en] of scene.lines) if (en.split(" ").length > 6) bad(`frase larga: ${en}`);
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

let out = "# Escenas de «Expresiones»\n";
let level = "";
SCENES.forEach((scene, i) => {
  if (scene.level !== level) {
    level = scene.level;
    out += `\n# ${LEVELS[level]}\n`;
  }
  out += `\n## ${i + 1}. ${scene.title}\n\n*${scene.titleEs} · ${scene.genre} · ${scene.place}*\n\n`;
  for (const [who, en, es] of scene.lines) out += `- **${nameOf(scene.cast[who])}:** ${en}  \n  *${es}*\n`;
  out += "\n| Expresión | Significado | Cuándo se usa | Ejemplos |\n|---|---|---|---|\n";
  for (const { text, meaning, use, examples } of scene.expressions) {
    out += `| **${text}** | ${meaning} | ${use} | ${examples.map(([en, es]) => `${en} *(${es})*`).join("<br>")} |\n`;
  }
});
fs.writeFileSync(process.argv[2], out);
console.log(`${SCENES.length} escenas y ${SCENES.reduce((n, scene) => n + scene.expressions.length, 0)} expresiones, sin problemas.`);
