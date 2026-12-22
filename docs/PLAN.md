# Plan de crecimiento de contenidos y aprendizaje

**Fecha:** 2026-12-21 · **Estado:** aceptado. Fase A hecha (D-058). Fase B en curso: los cuatro mapas tienen 60 paradas (D-059 y D-061). Fase C hecha: misiones de conversación (D-062) y pronunciación (D-063 y D-064). Fase D hecha: historias (D-065) y Radio Acidev (D-066). Fase E en curso: C1 y C2 separados en el perfil (D-067), primer mapa de C1 (D-068) y contenido de C2 (D-069). Fase F en curso: meta diaria, plan de la semana e informe para el tutor (D-070); faltan los recordatorios.

## 1. Dónde estamos

Cada nivel tiene un mapa de diez zonas con estas paradas (desde D-059):

| Nivel | Paradas | Tiempo aproximado |
|---|---|---|
| Inicial | 60 | 6–10 h |
| A1–A2 | 60 | 7–11 h |
| B1 | 60 | 7–11 h |
| B2 y C1–C2 (comparten mapa) | 60 | 7–11 h |

- Cada parada es una ronda de 3 a 8 retos, una escena, un audio, una canción, un juego o un texto.
- Fuera del mapa hay práctica sin límite con IA: conversación con Lemon, Writing, Descifra y retos de un tema.

Como referencia, Cambridge calcula que hacen falta unas **90–100 horas guiadas para el A1, 180–200 para el A2, 350–400 para el B1, 500–600 para el B2, 700–800 para el C1 y 1000–1200 para el C2**. Las fuentes no se ponen de acuerdo sobre si son horas acumuladas o por nivel, pero el orden de magnitud está claro.

**Conclusión:** 22 paradas son una buena primera vuelta, pero no bastan para consolidar un nivel y mucho menos para hablar con soltura. Ninguna app lo consigue sola: Duolingo, la más grande, llega como mucho al B2. Lo realista es que la app **complemente las clases**, con práctica diaria, repaso de lo que se olvida y mucha conversación. Para eso hacen falta tres cosas que ahora faltan: **más contenido, repaso espaciado y práctica oral con corrección**.

## 2. Qué hacen otras apps y qué nos falta

| App | Lo que hace bien | ¿Lo tenemos? |
|---|---|---|
| Duolingo | Cientos de unidades por curso hasta B2; historias y «DuoRadio» para leer y escuchar; repaso de errores; videollamada y rol con IA (Max). | Contenido: poco. Historias: no. Repaso: no. Conversación con IA: sí. |
| Babbel | Cursos por niveles del A1 al C1 con lecciones cortas; **Review** con repetición espaciada que avisa cuándo repasar cada palabra. | Niveles: hasta B2. Repetición espaciada: no. |
| Loora | Tutor de IA para hablar: conversación por temas y rol, corrección inmediata de pronunciación y gramática, resumen al final. | Conversación y gramática: sí. Pronunciación: no. Resumen: en parte. |
| Speak | Currículo hecho por profesores y adaptado por IA, repaso a partir de los errores y tutor que vigila los fallos que se repiten. | Adaptación: en parte (nivel y edad). Repaso de errores: solo «Temas para repasar». |

Lo que **ya nos distingue** y conviene mantener:
- pensada para la familia, con un tutor que ve el progreso;
- sin anuncios;
- privacidad para menores;
- Descifra, para trabajar con textos reales;
- Arcade como recompensa.

## 3. El plan, por fases

Cada fase se publica por separado, con sus pruebas y su decisión en `DECISIONS.md`. El orden va de más a menos impacto por esfuerzo.

### Fase A · Repaso diario con repetición espaciada (lo primero)

Es lo que más ayuda a consolidar, y aprovecha el contenido que ya existe.
- **Qué se repasa:**
  - cada reto fallado;
  - cada palabra de las fichas que se ha visto;
  - cada expresión guardada en el cajón.

  Todo pasa a una cola de repaso personal.
- **Cómo se repasa:** «Repaso de hoy», de 5 a 10 minutos. Los intervalos crecen al acertar (1, 3, 7, 16 y 35 días) y vuelven a empezar al fallar.
- **Vocabulario aprendido:** un contador de palabras aprendidas (las que superan el repaso de 7 días) en Mi progreso. El prototipo de Figma ya lo tiene («Vocabulario: 186, 12 palabras nuevas»).
- **Lo que necesita:** una tabla nueva en la base de datos y una parada de repaso en Inicio. No necesita IA.

### Fase B · Triplicar el contenido de cada nivel

- **Mapa más largo:** unas **60 paradas** por nivel en una sola ruta, con el castillo al final. Las zonas se abren en orden (D-059).
  - **Hecho:** Inicial, de 22 a 45 paradas en 10 zonas, A1–A2, de 28 a 50; B1, de 25 a 48, y B2 y C1–C2, de 24 a 47, todos en 10 zonas.
  - **60 paradas (D-061):** hecho en los cuatro mapas, con 6 paradas por zona.
- **Fichas para todos los temas:** hecho; también los 16 temas de examen de B1 y B2. Cada tema nuevo llevará la suya.
- **Más de cada tipo:** retos, escenas, audios, juegos y tareas de Writing nuevos en cada zona, siguiendo los temarios oficiales de Primaria, ESO y Cambridge (A2 Key, B1 Preliminary y B2 First).
- **Cómo se hace:** contenido fijo preparado y revisado por una IA (D-055). Se comprueba con guiones:
  - que no se repiten retos;
  - que las respuestas están repartidas;
  - que los ejemplos de las fichas no dan las soluciones.
- **Por qué niveles empezar:** Inicial y A1–A2, que son los de la familia.
- **Esfuerzo:** es la fase más larga. Por nivel, unos 300 retos y unas 30 escenas y audios.

### Fase C · Hablar: pronunciación y misiones

- **Pronunciación (hecho, D-063 y D-064):** 16 grupos de 5 frases. Repetir una frase y recibir una nota por palabra, con la evaluación de pronunciación de Azure Speech. Es el mismo servicio que ya pone la voz natural.
  - **Ojo:** envía la voz del alumno a Microsoft. Hay que revisar si lo cubre el permiso 2 o hace falta una versión nueva, sobre todo para los menores de 14.
- **Misiones de conversación (hecho, D-062):** 20 misiones, 5 por nivel. Lemon propone un objetivo concreto, por ejemplo «pide un helado, pregunta el precio y paga». Al terminar marca qué objetivos se han cumplido y da un resumen de errores, como Loora y el rol de Duolingo.
- **Lo que necesita:** IA y voz en el servidor, con los límites diarios que ya existen.

### Fase D · Leer y escuchar más: historias y audios

- **Historias por niveles (hecho, D-065):** 8 historias cortas, 2 por nivel, que avanzan frase a frase con preguntas por el camino. Son contenido fijo con voz natural.
- **Más audios en Listening (hecho, D-066):** la serie «Radio Acidev», con unas noticias inventadas y una entrevista corta por nivel.

### Fase E · Niveles C1 y C2

- **Separar los niveles (en el perfil, hecho, D-067):**
  - C1–C2 deja de compartir mapa con B2;
  - en Ajustes y en la prueba de nivel se puede elegir C1 o C2.
- **Contenido C1 (primer mapa de 22 paradas, hecho, D-068):**
  - registro formal e informal;
  - colocaciones, *idioms* y *phrasal verbs* avanzados;
  - inversión y estructuras enfáticas;
  - matices de significado;
  - ejercicios como los de C1 Advanced (Use of English, ensayo, informe y propuesta en Writing).
- **Contenido C2 (hecho, D-069):** ironía, humor y dobles sentidos; textos auténticos en Descifra; debate con Lemon. El mapa «C1 o más» pasa a 8 zonas y 34 paradas.
- **Prueba de nivel** para C1 y C2. Lemon se adapta a esos niveles en la conversación, Writing y Descifra.

### Fase F · Constancia y seguimiento

- **Meta diaria** a elegir (5, 10 o 20 minutos) y un plan semanal sugerido: lunes repaso y retos, martes escucha… (hecho, D-070)
- **Informe semanal para el tutor (hecho, D-070):**
  - minutos de práctica;
  - temas trabajados;
  - errores que se repiten;
  - palabras aprendidas.
- **Recordatorios** opcionales con notificaciones del navegador, más adelante.

## 4. Objetivo de horas

Con las fases A a D, cada nivel tendría:
- unas **10–15 horas de contenido guiado**;
- el **repaso diario**, que recicla lo aprendido;
- **práctica sin límite con IA** (conversación, misiones, Writing y Descifra).

Con 15–20 minutos al día, un nivel daría para **3 a 6 meses** de uso con sentido. Es un buen complemento de clase, pero no sustituye las horas de curso que indica Cambridge.

## Fuentes

- [Cambridge English: Guided learning hours](https://support.cambridgeenglish.org/hc/en-gb/articles/202838506-Guided-learning-hours)
- [Duolingo: cómo enseña inglés (unidades B1 y B2)](https://blog.duolingo.com/how-duolingo-teaches-english)
- [TechCrunch, abril de 2026: contenido avanzado de Duolingo (B2, historias, DuoRadio)](https://techcrunch.com/2026/04/22/duolingo-is-now-giving-users-access-to-advanced-learning-content/)
- [Duolingo Max: videollamada y rol](https://blog.duolingo.com/duolingo-max)
- [Babbel: cómo funciona](https://www.babbel.com/how-babbel-works) y [reseña con niveles A1–C1](https://www.fluentu.com/blog/reviews/babbel)
- [Loora: App Store](https://apps.apple.com/us/app/loora-learn-english-with-ai/id1552708303) y [web](https://loora.com)
- [Speak](https://www.speak.com/) y [Android Authority: tutor de IA de Speak](https://androidauthority.com/speak-ai-tutor-call-3725246)
