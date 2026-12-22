// Imita la API Responses de OpenAI en las pruebas: nunca se llama al servicio real.
// GET devuelve las peticiones recibidas; DELETE las olvida.
// PUT /transcripcion/<modo> cambia la respuesta del micrófono: ok, averia, vacia o escena.
import { createServer } from "node:http";

const requests = [];
let transcriptionMode = "ok";

/** Campos de texto y nombre del archivo de un formulario multipart, sin el audio. */
function readMultipart(raw) {
  const fields = {};
  for (const [, name, value] of raw.matchAll(/name="([^"]+)"\r\n\r\n([^\r]*)/g)) {
    fields[name] = fields[name] ? [].concat(fields[name], value) : value;
  }
  const file = raw.match(/name="file"; filename="([^"]+)"\r\nContent-Type: ([^\r]+)/);
  return { fields, filename: file?.[1], contentType: file?.[2], bytes: raw.length };
}

/** Retos con formato fijo: siempre la primera opción es la correcta. */
function exercises(size) {
  const kinds = ["completar", "significado", "respuesta"];
  return {
    items: Array.from({ length: size }, (_, i) => {
      const kind = kinds[i % 3];
      return {
        kind,
        context: kind === "respuesta" ? `Situación de prueba ${i + 1}.` : "",
        prompt: kind === "completar" ? `Fake sentence ${i + 1} with ___ gap.` : `Fake expression ${i + 1}`,
        options: [`right ${i + 1}`, `wrong A ${i + 1}`, `wrong B ${i + 1}`],
        correct_index: 0,
        explanation: `Explicación de prueba ${i + 1}.`,
        option_feedback: [`Por qué vale right ${i + 1}.`, `Por qué falla wrong A ${i + 1}.`, `Por qué falla wrong B ${i + 1}.`],
        hint: `Pista de prueba ${i + 1}.`,
      };
    }),
  };
}

/** Corrección de un texto: cita la primera palabra del alumno y otra que no está, que la app debe descartar. */
function correction(body) {
  const text = body.input.at(-1).content.split("\n\n").slice(1).join("\n\n");
  const first = text.split(/\s+/)[0];
  const points = body.text.format.schema.properties.covered?.minItems ?? 0;
  return {
    worry: text.includes("hit me"),
    good: ["Has usado bien «it has got»."],
    covered: Array.from({ length: text.includes("formato") ? 0 : points }, (_, i) => i > 0),
    improvements: [
      { original: first, better: `${first} (better)`, why: "Regla de prueba." },
      { original: "palabras que no están", better: "invented", why: "Esto no debe verse." },
    ],
    rewrite: `Corrected: ${text}`,
    note: text.includes("Calle") ? "Mejor quita la dirección." : "",
  };
}

/** Explicación de un fragmento: explica sus dos primeras palabras y otra que no está, que la app debe descartar. */
function decoded(body) {
  const text = body.input.at(-1).content.split("\n\n").slice(1).join("\n\n");
  const words = text.split(/\s+/);
  const worry = text.includes("hit me");
  const expression = (phrase, i) => ({
    kind: i ? "modismo" : "phrasal",
    text: phrase,
    meaning: `Significado de prueba ${i + 1}`,
    usage: `Uso de prueba ${i + 1}.`,
    examples: [
      { en: `Example one ${i + 1}.`, es: `Ejemplo uno ${i + 1}.` },
      { en: `Example two ${i + 1}.`, es: `Ejemplo dos ${i + 1}.` },
    ],
  });
  return {
    worry,
    meaning: "Sentido de prueba.",
    tone: "Tono de prueba.",
    translation: `Traducción: ${text}`,
    expressions: [words[0], words[1], "palabras que no están"].map(expression),
    false_friends: text.toLowerCase().includes("actually")
      ? [{ word: "actually", looks_like: "actualmente", means: "En realidad." }, { word: "carpet", looks_like: "carpeta", means: "Alfombra." }]
      : [],
    note: worry ? "" : text.includes("Calle") ? "Mejor quita la dirección." : "",
  };
}

/** Resultado de una misión: el segundo objetivo sin hacer, un fallo real del alumno y otro inventado, que la app debe descartar. */
function missionResult(body) {
  const learner = body.input.at(-1).content.match(/^Learner: (.*)$/m)?.[1] ?? "";
  return {
    goals: [
      { evidence: learner, done: true },
      { evidence: "", done: false },
      { evidence: learner, done: true },
    ],
    mistakes: [
      { wrote: learner.split(/\s+/).slice(0, 2).join(" "), better: "Better version", why: "Regla de prueba." },
      { wrote: "palabras que no están", better: "invented", why: "Esto no debe verse." },
    ],
    summary: "Resumen de prueba de la misión.",
  };
}

function structured(response, body) {
  const input = body.input.at(-1)?.content ?? "";
  if (input.includes("averia")) {
    response.statusCode = 500;
    return response.end('{"error":{"message":"fallo simulado"}}');
  }
  response.setHeader("Content-Type", "application/json");
  const content = input.includes("negativa")
    ? [{ type: "refusal", refusal: "Sorry, I can't help with that." }]
    : [{ type: "output_text", text: JSON.stringify(body.text.format.name === "mission_result" ? missionResult(body) : body.text.format.name === "writing_correction" ? correction(body) : body.text.format.name === "decoded_text" ? decoded(body) : exercises(body.text.format.schema.properties.items.minItems)) }];
  response.end(
    JSON.stringify({
      status: "completed",
      output: [{ type: "message", role: "assistant", content }],
      usage: { input_tokens: 2000, output_tokens: 700 },
    }),
  );
}

function send(response, events) {
  response.writeHead(200, { "Content-Type": "text/event-stream" });
  for (const event of events) response.write(`event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`);
  response.end();
}

createServer((request, response) => {
  if (request.method === "GET") {
    response.setHeader("Content-Type", "application/json");
    return response.end(JSON.stringify(requests));
  }
  if (request.method === "DELETE") {
    requests.length = 0;
    transcriptionMode = "ok";
    return response.end();
  }
  if (request.method === "PUT") {
    transcriptionMode = request.url.split("/").at(-1);
    return response.end();
  }
  let raw = "";
  // latin1 conserva cada byte del audio como un carácter.
  request.setEncoding("latin1");
  request.on("data", (chunk) => (raw += chunk));
  request.on("end", () => {
    if (request.url === "/v1/audio/transcriptions") {
      requests.push({ multipart: readMultipart(raw), authorization: request.headers.authorization, path: request.url });
      if (transcriptionMode === "averia") {
        response.statusCode = 500;
        return response.end('{"error":{"message":"fallo simulado"}}');
      }
      response.setHeader("Content-Type", "application/json");
      const text = transcriptionMode === "vacia" ? "" : transcriptionMode === "escena" ? "Where's Tobi" : "I like trains";
      return response.end(JSON.stringify({ text, languages: [{ code: "en" }], usage: { type: "duration", seconds: 2 } }));
    }

    const body = JSON.parse(Buffer.from(raw, "latin1").toString("utf8"));
    requests.push({ body, authorization: request.headers.authorization, path: request.url });
    if (body.text?.format?.type === "json_schema") return structured(response, body);
    const last = body.input.at(-1)?.content ?? "";

    // Mensajes que contienen estas palabras simulan averías.
    if (last.includes("averia")) {
      response.statusCode = 500;
      return response.end('{"error":{"message":"fallo simulado"}}');
    }
    if (last.includes("cortada")) {
      return send(response, [
        { type: "response.output_text.delta", delta: "Half " },
        { type: "response.incomplete", response: { incomplete_details: { reason: "max_output_tokens" } } },
      ]);
    }
    if (last.includes("rechazada")) {
      return send(response, [
        { type: "response.output_text.delta", delta: "Half " },
        { type: "error", error: { code: "invalid_prompt", message: "Invalid prompt: your prompt was flagged (simulado)" } },
      ]);
    }
    if (last.includes("negativa")) {
      return send(response, [
        { type: "response.refusal.delta", delta: "Sorry, I can't " },
        { type: "response.refusal.delta", delta: "help with that." },
        { type: "response.completed", response: { usage: { input_tokens: 1000, output_tokens: 100 } } },
      ]);
    }

    const text = `AI reply number ${requests.length}: you said "${last}".`;
    send(response, [
      { type: "response.created", response: { id: "resp_prueba" } },
      ...text.split(/(?<= )/).map((delta) => ({ type: "response.output_text.delta", delta })),
      {
        type: "response.completed",
        response: {
          usage: { input_tokens: 1000, input_tokens_details: { cached_tokens: 200 }, output_tokens: 100 },
        },
      },
    ]);
  });
}).listen(Number(process.argv[2]));
