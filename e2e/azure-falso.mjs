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
  let body = "";
  request.on("data", (chunk) => (body += chunk));
  request.on("end", () => {
    requests.push({ body, format: request.headers["x-microsoft-outputformat"] });
    // Un mensaje que contenga «fallo» simula una avería.
    response.statusCode = body.includes("fallo") ? 503 : 200;
    response.end(response.statusCode === 200 ? wav : "");
  });
}).listen(Number(process.argv[2]));
