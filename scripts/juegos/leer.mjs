// Comprueba las bromas y las guarda en un documento cómodo de leer.
// node scripts/juegos/leer.mjs <archivo.md>
import fs from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

registerHooks({
  resolve: (name, context, next) =>
    name === "server-only"
      ? { url: "data:text/javascript,", shortCircuit: true }
      : next(name.startsWith("@/") ? `${pathToFileURL(path.resolve("src", name.slice(2)))}.ts` : name, context),
});
const { JOKES } = await import("../../src/lib/games/jokes.ts");
const { JOKE_ROUNDS } = await import("../../src/lib/games/rounds.ts");

const LEVELS = { inicial: "Muy sencilla", a1_a2: "A1–A2", b1: "B1", b2: "B2 o más" };
const problems = [];
let out = "# Entiende la broma\n\nLa primera explicación es la correcta; en la app salen mezcladas.\n";
for (const { slug, title, level } of JOKE_ROUNDS) {
  const jokes = JOKES[slug] ?? [];
  if (jokes.length !== 3) problems.push(`${slug}: tiene ${jokes.length} bromas`);
  out += `\n## ${title} (${LEVELS[level]})\n`;
  for (const joke of jokes) {
    const bad = (text) => problems.push(`${slug}: ${text}: ${joke.prompt}`);
    if (joke.prompt.split("\n").length !== 2) bad("faltan las dos líneas");
    if (![3, 5].includes(joke.prompt.split("*").length)) bad("falta marcar la clave");
    if (new Set(joke.options).size !== 3) bad("opciones repetidas");
    if (joke.prompt.length > 300 || joke.explanation.length > 600 || joke.hint.length > 300) bad("demasiado larga");
    const [question, punchline] = joke.prompt.split("\n");
    const plain = question.replaceAll("*", "");
    out += `\n**${plain}**  \n${punchline.replace(/\*(.+?)\*/g, "**$1**")}\n\n`;
    if (joke.context) out += `*${joke.context}*\n\n`;
    joke.options.forEach((option, i) => (out += `${i + 1}. ${option} — ${joke.optionFeedback[i]}\n`));
    out += `\n- Explicación: ${joke.explanation}\n- Pista: ${joke.hint}\n`;
  }
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
fs.writeFileSync(process.argv[2], out);
console.log(`${JOKE_ROUNDS.length} rondas, ${Object.values(JOKES).flat().length} bromas`);
