# Privacidad y datos de menores

Documento vivo: se actualiza cuando cambian los datos que guarda la app o quién los trata.

## Quién usa la app

- De momento, una familia. Incluye menores de 14 años.
- El administrador es la persona responsable del proyecto y actúa también como madre, padre o tutor.

## Consentimiento del tutor (LOPDGDD, art. 7)

- Tratar datos de menores de 14 años requiere el consentimiento de quien ejerce la patria potestad o la tutela.
- En el uso familiar, lo da el propio administrador al crear la cuenta de un menor.
- Cada consentimiento queda registrado en `public.guardian_consents`:
  - qué cuenta lo da;
  - para qué alumno;
  - cuándo;
  - qué permiso es;
  - qué versión del texto se aceptó;
  - cuándo se retiró o se sustituyó, si es el caso.
- La base de datos no deja crear la cuenta de un menor de 14 años sin ese registro.
- **Si algún día la usan otras familias:** cada familia necesitará su propio tutor que dé el consentimiento. Además, habrá que revisar este documento, el texto del consentimiento y la base legal antes de abrir el acceso.

### Texto del consentimiento, versión `2026-12-v8` (actual)

Cada permiso tiene su casilla, sin marcar de partida (D-026). Está en `src/lib/consent.ts`.

- **Menores de 14:** los permisos 1, 2, 3, 4 y 5. El 1 es obligatorio.
- **De 14 a 17:** solo el 3 y el 4, los de OpenAI, porque su contrato exige el permiso del tutor (D-030 y D-031). Para lo demás deciden ellos (LOPDGDD, art. 7).

> Puedes aceptar solo una parte. El permiso 1 es necesario para tener cuenta; los demás son opcionales.
>
> **1. Cuenta y conversaciones.** Autorizo que Acidev English guarde el nombre de usuario, el tramo de edad, las conversaciones con Lemon y los datos de uso y progreso de este alumno, para que aprenda inglés. No se piden su nombre real ni su fecha de nacimiento. Los datos se alojan en Supabase y la web funciona en Vercel. Sé que quien administra la app puede leer las conversaciones, como tutor, y que el alumno ve un aviso.
>
> **2. Voz natural de Lemon.** Autorizo que los mensajes de Lemon que el alumno quiera escuchar se envíen a Microsoft para convertirlos en voz, en la Unión Europea. Pueden repetir algo que haya escrito el alumno. Microsoft indica que no guarda el texto ni el audio. Sin este permiso se usa la voz del dispositivo.
>
> **3. Respuestas con inteligencia artificial.** Autorizo que el tema, el tramo de edad, el nivel de inglés y los objetivos de aprendizaje que haya elegido y los últimos mensajes de la conversación se envíen a OpenAI para que Lemon responda y prepare ejercicios, también sobre los temas que el alumno pida practicar. También los textos que el alumno escriba en Writing, para corregirlos, y los fragmentos en inglés que traiga, para explicárselos. Esos textos y sus correcciones se guardan en su cuenta: el alumno puede borrarlos y quien administra la app puede leerlos, como tutor. No se envía el nombre de usuario. OpenAI puede tratarlos fuera de la Unión Europea, también en Estados Unidos, y conservarlos hasta 30 días para detectar abusos. Indica que no los usa para entrenar sus modelos, salvo que se le autorice. La inteligencia artificial puede equivocarse. Sin este permiso, Lemon solo da respuestas y ejercicios de ejemplo, y los textos de Writing ni se corrigen ni se guardan.
>
> **4. Micrófono.** Autorizo que la voz del alumno se grabe cuando pulse el micrófono y se envíe a OpenAI para pasarla a texto, también fuera de la Unión Europea. Acidev English no guarda la grabación, solo el texto que el alumno envíe. OpenAI indica que tampoco la guarda. Sin este permiso, el alumno puede escribir.
>
> **5. Pronunciación.** Autorizo que, cuando el alumno practique la pronunciación y pulse el micrófono, su voz se grabe y se envíe a Microsoft, en la Unión Europea, junto con la frase en inglés que intenta decir, para darle una nota por palabra. No se envía el nombre de usuario. Acidev English no guarda la grabación, solo las notas, como el resto de su progreso. Microsoft indica que no guarda el audio ni el resultado. La nota es orientativa y puede equivocarse. Sin este permiso, el alumno no ve los ejercicios de pronunciación.
>
> **Tus derechos.** Puedes retirar cualquier permiso cuando quieras, sin que afecte a lo hecho hasta entonces. También puedes pedir ver, corregir o borrar los datos a quien administra la app, y reclamar ante la Agencia Española de Protección de Datos (aepd.es). Las conversaciones se guardan hasta que se borren o se elimine la cuenta.
>
> Declaro que soy madre, padre o tutor legal de este alumno.

- **Introducción para 14 a 17 años:** «Con 14 años o más, el alumno puede usar su cuenta sin tu permiso. Para que Lemon responda con inteligencia artificial y para usar el micrófono, OpenAI exige además el de su madre, padre o tutor. Los dos son opcionales.»
- **Retirar el permiso 5:** el alumno deja de ver los ejercicios de pronunciación; las notas ya guardadas siguen hasta que se borre la cuenta.
- **Retirar el permiso 2, el 3 o el 4:** se aplica en la siguiente petición. Sin el 3, Lemon vuelve a las respuestas y los retos de ejemplo, y Writing deja de corregir y guardar textos (los ya guardados siguen hasta que se borren); sin el 4, desaparece el botón «Hablar».
- **Retirar el permiso 1:** retira también los demás y desactiva la cuenta. No se puede reactivar sin volver a darlo.

### Versión `2026-12-v7` (anterior)

Igual que la v8, sin el permiso 5. Una cuenta con la v7 sigue valiendo: sus permisos 1 a 4 tienen el texto actual.

### Versiones `2026-12-v6`, `2026-12-v5`, `2026-12-v4`, `2026-12-v3` y `2026-12-v2` (anteriores)

La ficha de cada alumno enseña el texto exacto que se aceptó (D-034).

- **v6:** igual que la v7, pero el permiso 3 no mencionaba los textos de Writing ni los fragmentos. Con un permiso 3 de la v6 todo lo demás funciona igual, pero **Writing no envía, no corrige y no guarda el texto** hasta que el tutor lo vuelva a dar (D-046).
- **v5:** igual que la v6, pero el permiso 3 no mencionaba los ejercicios. Con un permiso 3 de la v5, Lemon responde con el nivel y los objetivos, pero **los retos son de ejemplo y no se puede practicar un tema** hasta que el tutor lo vuelva a dar (D-035).
- **v4:** igual que la v5, pero el permiso 3 no mencionaba el nivel ni los objetivos. Con un permiso 3 de la v4 o anterior, Lemon sigue respondiendo, pero **no se envían a OpenAI el nivel, los objetivos ni la ayuda en español** hasta que el tutor lo vuelva a dar (D-032). La ficha del alumno lo avisa.
- **v3:** sin el permiso 4. **v2:** sin el 3 ni el 4.
- En todas, el permiso 1 sigue siendo válido.

### Versión `2026-12-v1` (anterior)

Las cuentas que la aceptaron siguen funcionando, sin voz natural. El panel avisa de que falta aceptar la nueva.

> Como madre, padre o tutor legal, autorizo que Acidev English trate los datos mínimos de esta cuenta (nombre de usuario, tramo de edad, actividad y progreso) para que pueda aprender inglés con la app. Sé que puedo pedir que se borren en cualquier momento.

## Datos que se guardan en la fase 1

| Dato | Dónde | Por qué |
|---|---|---|
| Nombre de usuario (sin nombre real) | `profiles.username` | Entrar en la app |
| Correo interno `<usuario>@cuentas.english.acidev.dev` | Supabase Auth | Supabase exige un correo o un teléfono. No existe ni se muestra (D-003) |
| Hash de la contraseña | Supabase Auth | Entrar. La contraseña en claro nunca se guarda, muestra ni consulta |
| Tramo de edad | `profiles.age_band` | Adaptar el contenido y saber si hace falta consentimiento |
| Rol, estado y aviso de cambio de contraseña | `profiles` | Administrar la cuenta |
| Consentimiento del tutor | `guardian_consents` | Cumplir el art. 7 de la LOPDGDD |

## Datos que se añaden en la fase 2 (conversación con Lemon)

| Dato | Dónde | Por qué |
|---|---|---|
| Tema de cada conversación | `conversations.topic` | Mostrar el historial y dar contexto al tutor |
| Pronunciación: de cada intento, qué frase, los segundos grabados y las notas, sin la grabación | `pronunciation_attempts` | Ver la mejor nota de cada frase y los límites de uso (D-064). Lo ven la persona y su tutor. Al borrar la cuenta, la cifra queda anónima |
| Misión: cuál es y qué objetivos se cumplieron, sin texto propio | `conversations.mission`, `conversations.mission_done` | Misiones de conversación (D-062). El resultado de Lemon se guarda como un mensaje más. Se borra con la conversación |
| Mensajes del alumno y respuestas de Lemon | `messages` | Ver y continuar la conversación |
| Cifras de uso: fecha, proveedor, modelo, tokens y coste, sin contenido | `ai_usage` | Límites diarios, presupuesto y, más adelante, estadísticas |
| Caracteres leídos con la voz natural: fecha, voz y cantidad, sin contenido | `voice_usage` | Límites de la voz |
| Nivel de inglés, objetivos de aprendizaje y ayuda en español (opciones fijas, sin texto libre) | `profiles` | Adaptar a Lemon y las actividades (D-032) |
| Resultado del test de nivel: aciertos, preguntas contestadas y nivel sugerido, sin las respuestas | `level_tests` | Orientar el nivel inicial. Se borra con la cuenta |
| Avatar: el número de un dibujo de la app, o nada | `profiles.avatar` | Personalizar la cuenta (D-039). No se guarda qué representa, no se usa para nada más y no se envía a la IA |
| Segundos grabados con el micrófono: fecha, modelo, segundos y coste, sin el audio ni el texto | `transcription_usage` | Límite diario del micrófono y presupuesto |
| Rondas de retos: de qué conversación, tema, escena, nivel, juego, canción o audio, los retos, la opción elegida y los aciertos | `exercise_sets`, `exercise_items` | Practicar y ver el progreso (D-035). Las de una conversación se borran con ella; las demás, con la cuenta |
| Tareas de Writing: cuál, fecha y número de palabras. Si la corrige Lemon, también el texto, la corrección y el tema de un texto libre | `writings` | Ver y mejorar los textos (D-046). El alumno puede borrar el texto y la corrección; se borra entero con la cuenta |
| Cajón de Descifra: expresión, tipo, significado, uso, ejemplos, de qué tipo de texto salió y fecha, sin el fragmento | `saved_expressions` | Repasar lo encontrado (D-052). Solo lo que el alumno elige guardar. Lo ven la persona y su tutor; el alumno puede borrarlo y se borra con la cuenta |
| Repaso: qué reto, palabra de ficha o expresión del cajón toca repasar, cuántas veces seguidas se ha acertado, cuántas se ha fallado y cuándo vuelve; sin copiar su contenido | `review_items` | Repasar con repetición espaciada y contar el vocabulario aprendido (D-058). Lo ven la persona y su tutor. Lo escribe solo el servidor. Se borra con lo que repasa (el reto o la expresión) y con la cuenta |
| Arcade: si está activado, fichas, y de cada partida el juego, las fechas y la puntuación | `profiles.arcade_enabled`, `arcade_tokens`, `arcade_plays` | Premiar la práctica con partidas cortas (D-053). Lo ven la persona y su tutor. Se borra con la cuenta |
| Preferencia de sonido del Arcade | Solo en el navegador | Recordar si se quiere sonido. No llega al servidor |
| Progreso por día: tiempo practicado, mensajes, retos contestados y acertados, rondas y puntos, sin textos | `practice_days` | «Mi progreso» (D-037). No cambia al borrar una conversación; se borra con la cuenta |
| Premios: qué medalla, copa o cofre y en qué fecha | `rewards` | Motivar (D-050). Los ven la persona y su tutor. Se borra con la cuenta |
| Prueba de nivel: nivel, versión, aciertos, si está superada, fecha y hasta cinco actividades para repasar, sin las respuestas | `level_exams` | Saber si puede subir de nivel (D-051). La ven la persona y su tutor. Se borra con la cuenta |
| Objetivo semanal (de 1 a 7 días) y semanas cumplidas | `profiles`, `practice_weeks` | Objetivo y logros (D-038). Los logros se calculan, no se guardan. Se borra con la cuenta |
| Meta diaria: 5, 10 o 20 minutos | `profiles.daily_minutes` | Meta diaria (D-070). La cambia la propia persona. Se borra con la cuenta |

- **Solo en el navegador, sin llegar al servidor:** si ya se ha saludado hoy (D-050), el tema de color, el menú, la voz elegida y el reloj de práctica (D-036). Del reloj se guardan la cuenta atrás, hasta cerrar la pestaña, y los minutos elegidos, junto al identificador interno de la cuenta para no mezclar a quienes comparten dispositivo. Los segundos practicados sí se envían (ver la tabla).
- Cada persona puede borrar sus conversaciones. El registro de uso se conserva sin el contenido, porque cuenta para el presupuesto.
- **En modo demostración, la IA no recibe ningún dato.**

### Respuestas de Lemon (OpenAI)

Comprobado en la documentación y los contratos oficiales de OpenAI el 2026-12-11 (acuerdo de tratamiento de datos y contrato de servicios, en vigor desde el 2026-01-01).

- **Quién:** adultos, el administrador y los menores con el permiso 3. El resto recibe respuestas de ejemplo, y no se envía nada.
- **Qué recibe:** el tema, el tramo de edad, el nivel de inglés, los objetivos y la ayuda en español elegidos (D-032; en menores, solo con el permiso 3 de la v5 o posterior), las instrucciones de Lemon y los últimos 40 mensajes de la conversación. Nunca el nombre de usuario.
- **Retos (D-035):** para preparar los retos de una conversación recibe el tema, el tramo de edad, el nivel de inglés y los últimos 40 mensajes. Para practicar un tema, el tema que escribe el alumno (150 caracteres como mucho), su tramo de edad, su nivel y, si ya había practicado ese tema, las frases de los retos de las 2 últimas rondas, para no repetirlas. En menores, solo con el permiso 3 de la v6; si no, los retos son de ejemplo y no se envía nada.
- **Writing (D-046):** para corregir un texto recibe el texto, la tarea (que lleva su nivel), el tramo de edad, si ha dictado algo y, en un texto libre, el tema que haya puesto. Antes de enviarlo, la pantalla recuerda no escribir datos personales. En menores, solo con el permiso 3 de la v7.
- **Misiones (D-062):** lo mismo que una conversación, más el papel de Lemon y los objetivos, que son textos fijos de la app. Para el resultado, recibe la misión y los últimos 40 mensajes. Nada más.
- **Descifra un texto (D-052):** recibe el fragmento (800 caracteres como mucho), de qué tipo de texto es, el tramo de edad, el nivel y si lo ha dictado. Ni el fragmento ni la explicación se guardan en la app; solo las expresiones que el alumno lleve a su cajón. En menores, solo con el permiso 3 de la v7.
- **Identificador de seguridad:** un resumen SHA-256 del identificador interno de la cuenta, que no permite saber quién es. OpenAI lo pide para detectar abusos sin bloquear la app entera.
- **Papel de OpenAI:** encargado del tratamiento. Su acuerdo de tratamiento de datos se acepta al usar la API y forma parte del contrato. Para el Espacio Económico Europeo, la otra parte es OpenAI Ireland Ltd.
- **Dónde:** fuera de la UE, también en Estados Unidos. La transferencia se ampara en las cláusulas contractuales tipo de la Comisión Europea (2021), incluidas en ese acuerdo. El procesamiento en Europa solo está disponible para organizaciones que apruebe su equipo de ventas.
- **Cuánto tiempo:** hasta 30 días en sus registros de vigilancia de abusos. La app pide `store: false` para que no guarde además la respuesta (30 días por defecto).
- **Entrenamiento:** no usa los datos de la API para entrenar, salvo que se autorice expresamente. La app no lo autoriza.
- **Menores:** su contrato (3.3.c) exige el consentimiento de madre, padre o tutor para que un menor use sus servicios, sin fijar edad. Por eso se pide el permiso 3 hasta los 17 años.
- **Encargados de OpenAI:** lista en platform.openai.com/subprocessors. Avisa de los cambios con 30 días para oponerse.
- **Al terminar el contrato:** borra los datos en un plazo de 30 días.

### Micrófono (OpenAI)

Comprobado en la documentación oficial de OpenAI el 2026-12-11.

- **Quién:** adultos, el administrador y los menores con el permiso 4. Sin él, el botón «Hablar» no aparece y el servidor rechaza la grabación.
- **Qué recibe:** solo la grabación, de un minuto como máximo, y una pista fija («un alumno hispanohablante que practica inglés»). Ni el nombre de usuario ni la conversación.
- **Qué guarda la app:** nada del audio. Llega en la petición, se envía a OpenAI y se descarta. El texto vuelve al cuadro de mensaje y solo se guarda si el alumno lo envía, como cualquier mensaje.
- **En Writing** (D-048): el mismo micrófono, con el mismo permiso y límite. El texto vuelve al cuadro para revisarlo y sigue las reglas de los textos de Writing. Con el permiso 4 pero sin el 3 de la v7, se puede dictar, pero el texto no se corrige ni se guarda.
- **Al interpretar un personaje** (D-042) **o repetir un verso** (D-044): el mismo micrófono, con el mismo permiso y límite. El texto se compara con el guion en el navegador y no se guarda nunca.
- **Qué guarda OpenAI:** según su tabla de controles de datos, el servicio de transcripción no conserva nada, ni siquiera en los registros de vigilancia de abusos, y no entrena con ello.
- **Dónde y contrato:** los mismos que las respuestas de Lemon: fuera de la UE, con el acuerdo de tratamiento de datos y las cláusulas contractuales tipo.
- **Permiso del navegador:** además, el propio navegador pide permiso para usar el micrófono la primera vez.

### Pronunciación (Microsoft Azure)

Permiso 5 (D-063) y ejercicio (D-064). Comprobado en la documentación oficial de Microsoft el 2026-12-22.

- **Qué recibe:** la grabación, de 15 segundos como mucho, y la frase en inglés que el alumno intenta decir, que es un texto fijo de la app. Nunca el nombre de usuario.
- **Qué guarda la app:** nada del audio. De cada intento, la frase, los segundos y las notas (`pronunciation_attempts`).
- **Dónde:** en la región de la UE del recurso de Azure, la misma que la voz natural.
- **Quién:** cuentas de 14 años o más y el administrador. Los menores de 14, solo con el permiso 5 del tutor.
- **Qué guarda Microsoft:** según su página de privacidad de voz a texto, no guarda los datos de la evaluación de pronunciación: el audio se procesa en la memoria de sus servidores y no se almacena. Esa página no dice si los usa para entrenar.
- **Datos biométricos:** la evaluación no identifica a la persona por su voz; compara cómo suena con la frase. Aun así, se pide permiso expreso y se informa de que no se guarda la grabación.

### Voz natural (Microsoft Azure)

- **Qué recibe:** el mensaje de Lemon que se quiere escuchar. Puede repetir algo que haya escrito el alumno, como el tema. Nunca el nombre de usuario.
- **Cuándo:** solo al pulsar «Escuchar» o «Más despacio» con una voz natural elegida.
- **Escenas de «Expresiones» (D-040):** se envían frases escritas para la app, iguales para todos, sin nada del alumno. Los menores de 14 necesitan igualmente el permiso 2. Los retos de las escenas no se envían a ningún servicio. **Los versos de «Canciones» (D-044)** siguen las mismas reglas; la melodía se crea en el navegador y no sale de él. **Los audios de «Listening» (D-045)**, también: las respuestas las corrige el servidor de la app y no se envían a ningún servicio. De cada audio se guarda cuál es, si se hizo en modo examen y el número de aciertos; no qué opción se eligió.
- **Dónde y cuánto tiempo:** en la región de la UE del recurso. Microsoft dice que no guarda el texto ni el audio de la síntesis en tiempo real (comprobado el 2026-12-10). Su página no aclara si los usa para entrenar; al no guardarlos, se entiende que no.
- **Quién:** cuentas de 14 años o más y el administrador. Los menores de 14, solo con el permiso 2 del tutor; sin él, usan la voz de su dispositivo.

**No se guardan:**
- fecha de nacimiento;
- nombre real;
- foto;
- correo ni teléfono de los alumnos.

## Quién ve qué

- **Cada alumno:** su propio perfil, sus conversaciones, sus retos y sus cifras de uso. Con su sesión no puede leer la respuesta correcta de un reto antes de contestarlo: la comprueba el servidor.
- **El administrador:** todos los perfiles, los consentimientos, los resultados de los retos, el progreso y las cifras de uso. Como tutor, **también lee las conversaciones de todos los alumnos**, sin poder cambiarlas (D-019), **y los textos de Writing que corrige Lemon** (D-046). La pantalla lo avisa antes de escribir. Si Lemon cree que un texto cuenta algo que preocupa, el administrador ve un aviso; el alumno lo sabe y puede borrar el texto, y con él el aviso (D-047). Cada alumno ve un aviso, y las conversaciones anteriores a ese aviso siguen siendo privadas.
- **Informe semanal (D-070):** el administrador ve en la ficha de cada alumno un resumen de la semana: minutos, días, temas trabajados, retos que ha vuelto a fallar en el repaso y palabras aprendidas. Se calcula al abrir la ficha con datos que ya podía ver; no se guarda ni se envía a nadie.
- **Sin sesión:** nada.
- Las reglas están en la base de datos (RLS) y se comprueban con `npm run test:rls`.

## Borrado y conservación

- **Borrar una cuenta:** el administrador puede hacerlo desde su ficha. Se eliminan el acceso, el perfil, las conversaciones y los consentimientos, sin vuelta atrás (D-027).
- **Lo que queda:** las cifras de uso, sin contenido ni vínculo con la persona, para el presupuesto y los topes mensuales.
- **Conservación:** las conversaciones se guardan hasta que se borren o se elimine la cuenta. No hay borrado automático (decidido el 2026-12-10).

