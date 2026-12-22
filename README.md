# Acidev English

App web para aprender inglés en familia, con Lemon, un tutor con inteligencia artificial. Está publicada en **https://english.acidev.dev**.

Estado (18 de diciembre de 2026): **en uso**. Las seis fases del [documento de arranque](docs/ARRANQUE.md) están hechas, salvo las estadísticas detalladas del administrador.

## Qué tiene

| Apartado | Qué se hace | Decisiones |
|---|---|---|
| Acceso y cuentas | Entrar con usuario y contraseña, sin correo. El tutor crea las cuentas y da los permisos | D-003, D-012, D-015, D-026 |
| Perfil inicial y test de nivel | Nivel, objetivos y ayuda en español al empezar | D-032 |
| Inicio y mapa | Bienvenida con racha, misiones y un camino por niveles que se abre zona a zona hasta el castillo | D-049, D-059, D-068, D-069 |
| Conversación con Lemon | Hablar por texto o voz, con historial y retos al terminar | D-018 a D-031 |
| Practicar un tema | Retos sobre lo que se pida, para clase o un examen | D-035 |
| Expresiones | Escenas originales para escuchar, entender e interpretar un personaje | D-040 a D-042 |
| Listening | Audios con preguntas, en modo práctica o examen, y la serie «Radio Acidev» | D-045, D-066 |
| Historias | Cuentos cortos por niveles que avanzan frase a frase, con preguntas por el camino | D-065 |
| Writing | Tareas por nivel o texto libre, con corrección de Lemon | D-046 a D-048 |
| Descifra un texto | Lemon explica un fragmento de una canción, serie, libro o noticia; las expresiones se guardan en un cajón | D-052 |
| Canciones | Canciones tradicionales para cantar, entender y practicar | D-044 |
| Juegos | Chistes, juegos de palabras, ordenar y parejas | D-043 |
| Arcade | Partidas cortas en inglés como premio: penaltis, canasta, marcianitos, béisbol, coches, un parque con obstáculos y saltos de esquí. Cada actividad da una ficha. Lo activa el tutor en cada cuenta | D-053 |
| Repaso de hoy | Repetición espaciada de los retos fallados, las palabras de las fichas y las expresiones del cajón, y contador de vocabulario aprendido | D-058 |
| Progreso | Reloj de práctica, puntos, objetivo semanal, meta diaria, plan de la semana, informe para el tutor, logros, premios y cofres | D-036 a D-038, D-050, D-070 |
| Prueba de nivel | Al conquistar el castillo, para subir de nivel | D-051 |
| Ayuda | Cómo se usa cada parte, con un ejemplo y una captura. La parte del tutor solo la ve el administrador | D-054 |
| Administración | Cuentas, permisos del tutor, uso de IA y voz, textos y cajón de cada alumno | D-015, D-022, D-033, D-047 |

Todo funciona sin claves en **modo demostración**: Lemon da respuestas de ejemplo, marcadas como tales, y no se envía nada fuera (D-020).

## Requisitos

- Node.js 20.9 o superior (desarrollado con Node 24)
- Docker en marcha, para Supabase en local

## Ejecutar en local

```bash
npm install
npm run db:start          # arranca Supabase en Docker y muestra las claves locales
cp .env.example .env.local
# Copia en .env.local la API URL, la clave publicable y la secreta que muestra db:start
npm run admin:create -- --email tu@correo.es --usuario admin
npm run dev
```

Abre http://localhost:3000. El panel de Supabase local está en http://127.0.0.1:54323.

## Variables de entorno

Están explicadas en [.env.example](.env.example). Solo las de Supabase y `ACCOUNT_EMAIL_DOMAIN` son obligatorias.

| Variable | Para qué | Sin ella |
|---|---|---|
| `AI_PROVIDER`, `OPENAI_API_KEY`, `OPENAI_MODEL` | Lemon con OpenAI, corrección de Writing, Descifra y micrófono | Modo demostración |
| `AI_MONTHLY_BUDGET_USD` | Gasto máximo de la app al mes | Con 0, la IA real no responde |
| `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION` | Voz natural, solo en regiones de la UE | Se usan las voces del dispositivo |

Las claves solo van en `.env.local` (local) o en Vercel (producción), nunca en git.

## Scripts

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` / `npm start` | Compilar y servir en modo producción |
| `npm run lint` / `npm run typecheck` | Revisar el código |
| `npm run db:start` / `db:stop` | Arrancar o parar Supabase en local |
| `npm run db:reset` | Borrar la base de datos local y volver a aplicar las migraciones |
| `npm run db:types` | Regenerar los tipos de TypeScript desde la base de datos local |
| `npm run admin:create` | Crear la cuenta del administrador (pide la contraseña sin mostrarla) |
| `npm run test:rls` | Comprobar las reglas de acceso contra la base de datos local |
| `npm run test:e2e` | Pruebas en el navegador (Edge) contra la app y la base de datos local. Con `E2E_PORT=3100` no usa el puerto 3000 |

Las pruebas en el navegador nunca llaman a OpenAI ni a Azure: usan servidores de imitación (`e2e/openai-falso.mjs` y `e2e/azure-falso.mjs`). La batería completa tarda unos 10 minutos.

## Organización del código

- `src/app/(app)/`: las pantallas, una carpeta por apartado (`descifra`, `writing`, `listening`…).
- `src/lib/`: la lógica, también por apartado. Los archivos `service.ts` solo corren en el servidor; `content.ts` guarda los contenidos escritos para la app.
- `supabase/migrations/`: la base de datos, con RLS en todas las tablas. Con la sesión solo se lee; escribe el servidor (D-007).
- `e2e/`: pruebas en el navegador. `scripts/`: crear el administrador y comprobar RLS.

## Documentación

- [docs/ARRANQUE.md](docs/ARRANQUE.md): documento de arranque, con el alcance y las fases.
- [docs/DECISIONS.md](docs/DECISIONS.md): registro de decisiones (D-001 a D-053).
- [docs/PRIVACIDAD.md](docs/PRIVACIDAD.md): datos que se guardan, consentimiento y quién ve qué.
- [docs/DESPLIEGUE.md](docs/DESPLIEGUE.md): guía para publicar la app con Supabase y Vercel.
- [design/figma/README.md](design/figma/README.md): dónde dejar el prototipo de Figma.
