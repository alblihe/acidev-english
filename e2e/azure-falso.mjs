// Imita el texto a voz de Azure en las pruebas: nunca se llama al servicio real.
// Responde con medio segundo de silencio en WAV, que el navegador sabe reproducir.
import { createServer } from "node:http";

const samples = 4000;
const wav = Buffer.alloc(44 + samples * 2);
wav.write("RIFF", 0);
wav.writeUInt32LE(36 + samples * 2, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(8000, 24);
wav.writeUInt32LE(16000, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(samples * 2, 40);

const requests = [];
createServer((request, response) => {
  if (request.method === "GET") {
    response.setHeader("Content-Type", "application/json");
    return response.end(JSON.stringify(requests));
  }
  // Evaluación de pronunciación (D-064): nota por palabra de la frase de referencia.
  if (request.url?.startsWith("/speech/recognition")) {
    const chunks = [];
    request.on("data", (chunk) => chunks.push(chunk));
    request.on("end", () => {
      const assessment = JSON.parse(Buffer.from(request.headers["pronunciation-assessment"] ?? "", "base64").toString() || "{}");
      const audio = Buffer.concat(chunks);
      requests.push({
        path: request.url,
        assessment,
        contentType: request.headers["content-type"],
        bytes: audio.length,
        riff: audio.subarray(0, 4).toString(),
      });
      response.setHeader("Content-Type", "application/json");
      const reference = String(assessment.ReferenceText ?? "");
      // «Stop the bus!» simula una grabación sin voz; «Thank you very much.», una avería.
      if (reference.startsWith("Thank you")) {
        response.statusCode = 500;
        return response.end("{}");
      }
      if (reference.startsWith("Stop the bus")) return response.end(JSON.stringify({ RecognitionStatus: "InitialSilenceTimeout" }));
      const words = reference.replace(/[^\p{L}\p{N}' ]/gu, "").split(/\s+/).filter(Boolean);
      response.end(
        JSON.stringify({
          RecognitionStatus: "Success",
          NBest: [
            {
              AccuracyScore: 81,
              FluencyScore: 90,
              CompletenessScore: 100,
              PronScore: 84.4,
              Words: words.map((word, i) => ({
                Word: word.toLowerCase(),
                AccuracyScore: i === 1 ? 42 : i === 2 ? 70 : 95,
                ErrorType: i === 1 ? "Mispronunciation" : "None",
              })),
            },
          ],
        }),
      );
    });
    return;
  }
  let body = "";
  request.on("data", (chunk) => (body += chunk));
  request.on("end", () => {
    requests.push({ body, format: request.headers["x-microsoft-outputformat"] });
    // Un mensaje que contenga «fallo» simula una avería.
    response.statusCode = body.includes("fallo") ? 503 : 200;
    response.end(response.statusCode === 200 ? wav : "");
  });
}).listen(Number(process.argv[2]));
