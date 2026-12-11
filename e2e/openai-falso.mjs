// Imita la API Responses de OpenAI en las pruebas: nunca se llama al servicio real.
// GET devuelve las peticiones recibidas; DELETE las olvida.
import { createServer } from "node:http";

const requests = [];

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
    return response.end();
  }
  let raw = "";
  request.on("data", (chunk) => (raw += chunk));
  request.on("end", () => {
    const body = JSON.parse(raw);
    requests.push({ body, authorization: request.headers.authorization, path: request.url });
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
