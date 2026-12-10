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
  - qué versión del texto se aceptó.
- La base de datos no deja crear la cuenta de un menor de 14 años sin ese registro.
- **Si algún día la usan otras familias:** cada familia necesitará su propio tutor que dé el consentimiento. Además, habrá que revisar este documento, el texto del consentimiento y la base legal antes de abrir el acceso.

### Texto del consentimiento, versión `2026-12-v1`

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
| Mensajes del alumno y respuestas de Lemon | `messages` | Ver y continuar la conversación |
| Cifras de uso: fecha, proveedor, modelo, tokens y coste, sin contenido | `ai_usage` | Límites diarios, presupuesto y, más adelante, estadísticas |
| Caracteres leídos con la voz natural: fecha, voz y cantidad, sin contenido | `voice_usage` | Límites de la voz |

- Cada persona puede borrar sus conversaciones. El registro de uso se conserva sin el contenido, porque cuenta para el presupuesto.
- **En modo demostración, la IA no recibe ningún dato.** Lo único que puede salir de la app es el texto de la voz natural.

### Voz natural (Microsoft Azure)

- **Qué recibe:** el mensaje de Lemon que se quiere escuchar. Puede repetir algo que haya escrito el alumno, como el tema. Nunca el nombre de usuario.
- **Cuándo:** solo al pulsar «Escuchar» o «Más despacio» con una voz natural elegida.
- **Dónde y cuánto tiempo:** en la región de la UE del recurso. Microsoft dice que no guarda el texto ni el audio de la síntesis en tiempo real (comprobado el 2026-12-10). Su página no aclara si los usa para entrenar; al no guardarlos, se entiende que no.
- **Quién:** cuentas de 14 años o más y el administrador. Los menores de 14 usan solo la voz de su dispositivo hasta que haya un consentimiento nuevo.

**No se guardan:**
- fecha de nacimiento;
- nombre real;
- foto;
- correo ni teléfono de los alumnos.

## Quién ve qué

- **Cada alumno:** su propio perfil, sus conversaciones y sus cifras de uso.
- **El administrador:** todos los perfiles, los consentimientos y las cifras de uso. Como tutor, **también lee las conversaciones de todos los alumnos**, sin poder cambiarlas (D-019). Cada alumno ve un aviso, y las conversaciones anteriores a ese aviso siguen siendo privadas.
- **Sin sesión:** nada.
- Las reglas están en la base de datos (RLS) y se comprueban con `npm run test:rls`.

## Pendiente para fases posteriores

- **Derecho de supresión:** borrar una cuenta y sus datos a petición del tutor. Hoy solo se puede desactivar, y los datos se conservan.

- **Consentimiento nuevo:** el texto `2026-12-v1` no menciona la IA, la voz (tampoco la natural de Azure) ni la lectura de las conversaciones. Hay que ampliarlo y volver a registrarlo para los menores de 14 antes de conectar OpenAI.
- **Proveedor de IA y voz:** elegido OpenAI (2026-12-10), todavía sin conectar. Requisitos:
  - que no use las conversaciones para entrenar;
  - dónde procesa los datos;
  - cuánto tiempo los retiene.

  Comprobado en su documentación oficial el 2026-12-09:

  | | Anthropic (Claude) | OpenAI |
  |---|---|---|
  | Entrena con los datos de la API | No, por defecto | No, por defecto |
  | Retención por defecto | 30 días. Hasta 2 años si se marca por infringir sus normas | 30 días (registros de vigilancia de abusos) |
  | Procesamiento en la UE | No disponible: solo `global` o `us` | Disponible para organizaciones «elegibles» tras hablar con ventas; +10 % de precio |

  - Sin procesamiento en la UE, habrá que documentar aquí la transferencia internacional y el acuerdo de tratamiento de datos del proveedor.
  - **Menores:** el contrato de servicios de OpenAI (3.3.c) no permite que los usen sin el consentimiento de madre, padre o tutor. Falta revisar su acuerdo de tratamiento de datos.
  - **Audio:** según su documentación, OpenAI no retiene lo que recibe para transcribir ni entrena con ello (comprobado el 2026-12-10).
  - Al proveedor nunca se le envía el nombre de usuario (D-019).
- **Voz de menores:** decidido enviar el audio a OpenAI para transcribirlo, sin guardarlo en la app y solo con el consentimiento nuevo (D-023). Pendiente de construir.
- **Retención:** cuánto tiempo se guardan las conversaciones y cómo se borran.
