# Registro de decisiones

Cada decisión indica la fecha, el contexto, lo decidido y sus consecuencias. Una decisión no se borra: si cambia, se añade otra que la sustituya.

El documento de arranque del proyecto está en [ARRANQUE.md](ARRANQUE.md).

---

## D-001 · Base técnica: Next.js 16 con TypeScript y App Router

**Fecha:** 2026-12-04 · **Estado:** aceptada

- Proyecto creado con `create-next-app` (Next.js 16.5, React 19.3), carpeta `src/`, App Router y ESLint.
- Sin Tailwind ni librería de componentes: estilos en CSS propio con variables y CSS Modules, para controlar el estilo pixel art y la accesibilidad sin dependencias extra.
- Gestor de paquetes: npm.
- Rama principal: `main`.

## D-002 · Tipografía: Atkinson Hyperlegible

**Fecha:** 2026-12-04 · **Estado:** aceptada

- Kits Round, la fuente de la marca, no se puede distribuir, así que no se incluye.
- Se usa Atkinson Hyperlegible (licencia OFL), diseñada para que se lea bien.
- Se carga con `next/font/google`, que la descarga al compilar y la sirve desde la propia app. El navegador del usuario no contacta con Google.

## D-003 · Acceso sin correo: correo interno derivado del nombre de usuario

**Fecha:** 2026-12-04 · **Estado:** aceptada por el responsable del proyecto

**Contexto:** los menores no deben necesitar correo. Según la documentación de Supabase consultada el 2026-12-04, Supabase Auth solo admite contraseña con correo o teléfono, no con nombre de usuario.

**Decisión:**
- Cada alumno tiene un nombre de usuario. Por dentro, Supabase Auth guarda la cuenta como `<usuario>@cuentas.english.acidev.dev`, con las mayúsculas marcadas (D-028).
- Ese subdominio no recibe correo, y la interfaz nunca muestra esa dirección.
- El formulario pide usuario y contraseña. El servidor construye el correo interno y llama a `signInWithPassword` de Supabase. La autenticación no se programa a mano.
- Las cuentas se crean desde el servidor con `auth.admin.createUser` y `email_confirm: true`. El registro público está desactivado.
- Se aplica a todos los alumnos, también a los adultos. El administrador usa su correo real para poder recuperar su cuenta.

**Descartado:**
- teléfono, porque es un dato personal innecesario;
- acceso anónimo, porque no tiene contraseña ni sirve en varios dispositivos.

**Consecuencias:**
- La recuperación de contraseña de los alumnos la hace siempre el administrador.
- El subdominio `cuentas.english.acidev.dev` no debe tener registros MX.

## D-004 · Claves de Supabase con los nombres nuevos

**Fecha:** 2026-12-04 · **Estado:** aceptada

- Se usan la clave publicable (`sb_publishable_…`) y la secreta (`sb_secret_…`), porque Supabase retirará `anon` y `service_role` a principios de 2027.
- La clave secreta solo existe en el servidor (`SUPABASE_SECRET_KEY`).

## D-005 · Prototipo de Figma fuera de git

**Fecha:** 2026-12-04 · **Estado:** aceptada

- La exportación del prototipo se guarda en `design/figma/`, que está en `.gitignore` salvo su README.
- Es una referencia visual: su código no se ejecuta ni se copia a la app sin revisarlo antes.

## D-006 · Tramos de edad

**Fecha:** 2026-12-04 · **Estado:** aceptada

- Tramos: `6_9` (6 a 9 años), `10_13`, `14_17` y `18_mas`.
- El corte en 14 años coincide con el de la LOPDGDD: los dos primeros tramos necesitan el consentimiento del tutor.
- El prototipo usaba «8–12», «13–17» y «Adulto». Ese reparto mezcla en un mismo tramo a menores de 14 con mayores de 14, así que no sirve para saber cuándo hace falta el consentimiento.
- **Se pueden cambiar más adelante**, por ejemplo por cursos escolares (4.º de primaria, 1.º de la ESO, más de 18 años). Basta una migración que cambie el tipo `age_band` y reasigne las cuentas. Lo único fijo es que el reparto tiene que distinguir siempre a los menores de 14 años.

## D-007 · Roles y escrituras

**Fecha:** 2026-12-04 · **Estado:** aceptada

- El rol (`admin` o `alumno`) se guarda en `public.profiles`, no en los metadatos de Supabase Auth, como recomienda la guía de RBAC de Supabase.
- Las reglas RLS usan `private.is_admin()`, una función `security definer` en un esquema que la API no expone. Un administrador desactivado deja de serlo a efectos de RLS.
- Sin escrituras desde el navegador: las personas con sesión solo tienen permiso de lectura.
  - Las altas, ediciones y desactivaciones las hacen Server Actions con la clave secreta, después de comprobar que quien llama es un administrador activo.
  - El alta del perfil y del consentimiento es atómica (`admin_create_profile`), y la base de datos rechaza un menor de 14 años sin consentimiento.
- El *hook* de token personalizado de Supabase (beta) se deja para más adelante; no hace falta con este volumen.
- `scripts/probar-rls.mjs` comprueba estas reglas contra la base de datos local (`npm run test:rls`).

## D-008 · Supabase en local con Docker

**Fecha:** 2026-12-04 · **Estado:** aceptada

- Desarrollo con la CLI de Supabase (`supabase start`) en Docker. La configuración está en `supabase/config.jsonc` y las migraciones en `supabase/migrations/`.
- Registro público desactivado (`enable_signup: false`). Contraseñas de al menos 10 caracteres con letras y números.
- Realtime, almacenamiento, funciones *edge* y analítica, desactivados: la fase 1 no los usa.
- Se mantiene el entorno local estable de la CLI. La CLI ofrece uno experimental, pero no se activa.

## D-009 · Cache Components de Next.js 16

**Fecha:** 2026-12-04 · **Estado:** aceptada

- `create-next-app` activa `cacheComponents` y `partialPrefetching`.
- Todo lo que lee la sesión va dentro de `<Suspense>`: la página carga al instante y la parte personal llega después, con un estado de carga.
- `proxy.ts` refresca la sesión con `getClaims()` y manda a `/acceso` a quien no tiene sesión. Las páginas y Server Actions vuelven a comprobar la sesión, el estado de la cuenta y el rol (`src/lib/auth/session.ts`).

## D-010 · Qué se toma del prototipo de Figma y qué se cambia

**Fecha:** 2026-12-04 · **Estado:** aceptada (contraseña temporal confirmada)

**Se toma:**
- paleta navy con acentos lima, cian, naranja y violeta;
- insignias pixeladas con sombra dura;
- botones con sombra desplazada;
- barra lateral en escritorio y barra inferior en móvil (construidas en D-024);
- la mascota Lemon y los textos en español.

**Se cambia para cumplir el documento de arranque:**
- **Acceso:**
  - el campo es «Usuario» (el administrador puede escribir su correo);
  - no hay «Recordarme», porque la sesión ya se mantiene;
  - «He olvidado mi contraseña» se sustituye por un texto que remite al administrador, porque los alumnos no tienen correo;
  - «tu centro» pasa a «quien administra la app».
- **Datos personales:** no se guardan nombres reales ni correos de alumnos, y los avatares no usan iniciales de nombres reales.
- **Contraseña temporal:** la escribe el administrador en un campo de contraseña. No se genera ni se muestra en pantalla.
- **Tipografía:** el prototipo carga DM Sans y Space Grotesk desde Google en cada visita. Aquí se usan Atkinson Hyperlegible para el texto y Space Grotesk para los títulos (D-024), servidas desde la app.
- **Temas:** el prototipo solo tiene tema oscuro. Es el de partida (D-024), y se añaden el claro y la opción de seguir al sistema.
- **Datos ficticios del prototipo** (Lucía M., estadísticas…): no pasan a la app.

## D-011 · Mascota con fondo transparente

**Fecha:** 2026-12-04 · **Estado:** aceptada

- `lemon-guide.png` (1024×1024 px, 822 KB) traía el fondo azul incluido, y el prototipo lo disimulaba con `mix-blend-mode: screen`.
- Se ha quitado el fondo rellenando desde los bordes con tolerancia de color, para no tocar los azules del dibujo (contorno, gafas, ojos), y se ha recortado el margen vacío.
- Resultado: `public/mascota/lemon.png`, de 512×504 px y 72 KB, revisado sobre fondo claro, oscuro y blanco.
- Se muestra con `next/image`, que la sirve en WebP o AVIF al tamaño de cada pantalla.
## D-012 · Acceso, cambio de contraseña y sesión

**Fecha:** 2026-12-04 · **Estado:** aceptada

- **`/acceso`:**
  - pide «Usuario» y «Contraseña»; el administrador puede escribir su correo en «Usuario»;
  - ante cualquier fallo da el mismo error, para no revelar qué usuarios existen;
  - si Supabase frena por exceso de intentos (código 429), avisa de que hay que esperar.
- **Cuenta desactivada o sin perfil:** se cierra la sesión recién abierta y se explica el motivo.
- **Cambio obligatorio (`must_change_password`):** `requireUser` solo deja ver `/cambiar-contrasena`. Se pide la nueva contraseña dos veces y, al guardarla, se apaga el aviso con la clave secreta.
- **Cambio voluntario:** también pide la contraseña actual. Se comprueba con un cliente de Supabase aparte, sin tocar la sesión del navegador, y esa sesión de comprobación se cierra al momento.
- **Reglas de la contraseña** (`src/lib/auth/password.ts`):
  - de 10 a 72 caracteres, con letras y números;
  - no puede contener el nombre de usuario.

  Supabase Auth vuelve a aplicarlas por su cuenta.
- **Cerrar sesión:** cierra solo la sesión de este dispositivo (`scope: "local"`).
- **Cache Components:** `getCurrentProfile` espera a la petición (`await connection()`) antes de leer la sesión, porque Supabase comprueba la caducidad del token con la hora actual y Next.js no deja hacerlo al prerenderizar.

## D-013 · Temas claro, oscuro y sistema

**Fecha:** 2026-12-04 · **Estado:** aceptada

- **Preferencia:** se guarda en `localStorage` (`acidev-english-tema`). Un script en línea en `<head>` la aplica antes de pintar, como indica la guía de Next.js, así que no hay parpadeo.
- **Sin preferencia guardada:** tema oscuro (D-024). «Sistema» sigue a `prefers-color-scheme`.
- **Dónde se elige:** en `/acceso` y, con sesión, en la pantalla de Ajustes (`/ajustes`), enlazada en la barra lateral y en la inferior.
- **Panel de marca de `/acceso`:** siempre oscuro, como en el prototipo.
- **Contraste:** en el tema claro, los acentos se oscurecen. Se han comprobado 26 pares de colores en los dos temas y todos cumplen AA: 4,5:1 para texto y 3:1 para bordes de campos y foco.

## D-014 · Pruebas en navegador con Playwright y Edge

**Fecha:** 2026-12-04 · **Estado:** aceptada

- `npm run test:e2e` ejecuta las pruebas de `e2e/` con el Edge instalado (`channel: "msedge"`), sin descargar navegadores.
- **Cuentas de prueba:** las pruebas crean cuentas `prueba_e2e_*` en la base de datos local y las borran al terminar. Se niegan a ejecutarse contra una base de datos que no sea la local.
- **Qué cubren:**
  - redirección sin sesión, contraseña incorrecta y cuenta desactivada;
  - primer acceso con cambio obligatorio, cierre de sesión y acceso con la contraseña nueva;
  - cambio voluntario de contraseña;
  - tema guardado al recargar;
  - uso completo con teclado;
  - sin desplazamiento horizontal a 320 px y a 640 px, equivalentes al zoom del 400 % y del 200 % sobre 1280 px.
## D-015 · Panel de administración

**Fecha:** 2026-12-04 · **Estado:** aceptada

- **Solo cuentas de alumno.** El panel no crea ni edita administradores. Un administrador nuevo se crea con `npm run admin:create`. Así, un fallo en el panel no puede dar permisos de administración.
- **Lecturas con la sesión del administrador** (`src/lib/admin/queries.ts`): RLS se aplica también aquí.
- **Escrituras con la clave secreta** (`src/lib/admin/accounts.ts`): solo desde Server Actions que llaman antes a `requireAdmin()`, y solo sobre cuentas con rol `alumno`.
- **Crear una cuenta:**
  - pide usuario, tramo de edad y una contraseña temporal que escribe el administrador; no se genera ni se muestra después;
  - si el tramo es de menor de 14 años, aparece el texto del consentimiento y hay que aceptarlo;
  - si falla el alta del perfil, se borra la cuenta de Supabase Auth para no dejarla a medias.
- **Editar una cuenta:**
  - al cambiar el nombre de usuario se cambia también el correo interno; si algo falla, se deshace;
  - pasar a un tramo de menor de 14 años pide el consentimiento si no hay uno vigente.
- **Desactivar una cuenta:**
  - `profiles.active = false` más un bloqueo en Supabase Auth (`ban_duration: "876000h"`);
  - reactivarla usa `ban_duration: "none"`, comprobado en local el 2026-12-04;
  - antes de desactivar se pide confirmación.
- **Restablecer la contraseña:** el administrador escribe una nueva contraseña temporal; la anterior deja de valer y el alumno tiene que cambiarla al entrar.
- **Desactivar no borra.** Los datos se conservan. Para eliminarlos está el borrado de la cuenta (D-027).
- **Cuenta inexistente:** se muestra «Página no encontrada» (`src/app/not-found.tsx`). Como `notFound()` se lanza dentro de `<Suspense>`, la respuesta HTTP es 200.
- **Borrar a un administrador:** la base de datos no lo permite mientras haya consentimientos que dio él, porque `guardian_consents.granted_by` no se borra en cascada. Es intencionado: el registro del consentimiento se conserva.
## D-016 · Despliegue: Supabase en Frankfurt y Vercel en `fra1`

**Fecha:** 2026-12-04 · **Estado:** aceptada

- **Supabase:** proyecto en *Central EU (Frankfurt)*, `eu-central-1`. Una región concreta, no la general «Europe», que puede caer fuera de la UE.
- **Vercel:** las funciones se ejecutan en `fra1` (Frankfurt), fijado en `vercel.json`. Por defecto Vercel usa `iad1` (Washington). El plan Hobby admite una sola región.
- **Ajustes de autenticación en producción, a mano en el panel** (registro desactivado y política de contraseñas). No se usa `supabase config push`, porque sube todo lo que declara `config.jsonc`, incluidos valores pensados solo para local.
- **Migraciones:** con `supabase db push --remote`, primero con `--dry-run`.
- **Variables de entorno de Vercel, solo en *Production*:** los despliegues de vista previa no tienen acceso a la base de datos real.
- **DNS:** CNAME de `english` con el valor propio del proyecto que da Vercel. En Cloudflare, en modo *DNS only*.
- Pasos detallados en [DESPLIEGUE.md](DESPLIEGUE.md).
## D-017 · Permisos explícitos en las tablas

**Fecha:** 2026-12-09 · **Estado:** aceptada

- Los proyectos nuevos de Supabase se crean con «Grant API access to new tables automatically» desmarcado. Sin esa opción, las tablas nuevas no dan permisos a `service_role` y el panel de administración falla con `permission denied`. En local no se notaba, porque la CLI sí los concede.
- La migración `permisos_explicitos` da los permisos a mano:
  - `service_role`: lectura y escritura;
  - `authenticated`: solo lectura, filtrada por RLS;
  - `anon`: nada.
- Comprobado en local quitando los permisos a `service_role`: sin la migración, `test:rls` falla; con ella, pasa.
- Cada tabla nueva tendrá que declarar sus permisos en su propia migración.
## D-018 · Tutor detrás de un módulo intercambiable

**Fecha:** 2026-12-09 · **Estado:** aceptada

- La app solo habla con la interfaz `TutorProvider` (`src/lib/ai/types.ts`). Cada proveedor es una implementación; `getTutorProvider()` (`src/lib/ai/index.ts`) elige según `AI_PROVIDER`.
- Hay dos: `demo` y `openai` (D-030). `getTutorProvider(perfil)` elige además según la edad y los permisos de cada persona.
- Las llamadas al proveedor se hacen solo en el servidor: en la ruta `POST /api/conversaciones/[id]/turno` y en la acción que empieza una conversación.
- La respuesta llega a trozos en formato NDJSON (una línea JSON por evento). No se usa el AI SDK de Vercel: un `ReadableStream` basta y no ata la app a ningún proveedor.
- Una respuesta solo se guarda cuando está completa. Si se corta, no queda a medias en la base de datos y la pantalla ofrece «Reintentar».
- **Proveedor real: OpenAI**, elegido el 2026-12-10 y conectado el 2026-12-11 (D-030). Sirve para el texto y para transcribir la voz; la documentación de Claude solo recoge entrada de texto e imagen. Lo comprobado está en [PRIVACIDAD.md](PRIVACIDAD.md).

## D-019 · Qué se envía al tutor y quién lee las conversaciones

**Fecha:** 2026-12-09 · **Estado:** aceptada, con la lectura del tutor decidida el 2026-12-10

- Al proveedor solo se le envían el tema, el tramo de edad y los últimos 40 mensajes. Nunca el nombre de usuario ni ningún otro dato de la cuenta.
- Las pantallas de conversación recuerdan que no se compartan datos personales con Lemon.
- **El administrador lee las conversaciones de todos los alumnos**, también las de los adultos, porque ejerce de tutor. Solo lectura, desde la ficha de cada cuenta.
- **Siempre con aviso:** el alumno lo ve antes de empezar y dentro de cada conversación. Las anteriores al aviso (`conversations.tutor_can_read = false`) siguen siendo privadas. Lo imponen las reglas RLS y lo comprueba `test:rls`.
- Las pantallas propias filtran siempre por dueño, para que al administrador no se le mezclen las conversaciones ajenas con las suyas.
- Cada persona puede borrar sus conversaciones, con un paso de confirmación.

## D-020 · Modo demostración

**Fecha:** 2026-12-09 · **Estado:** aceptada

- Con `AI_PROVIDER` vacío o `demo`, Lemon responde con textos de ejemplo escritos a mano (`src/lib/ai/demo.ts`). No hay IA, no sale ningún dato de la app y no cuesta dinero.
- Nunca se presenta como una IA real:
  - un aviso fijo en las dos pantallas dice que es una demostración y que Lemon no entiende lo que se escribe;
  - cada respuesta de ejemplo lleva la etiqueta «Ejemplo»;
  - en la base de datos se guarda con `provider = 'demo'`.
- Todas las pruebas automáticas usan este modo.

## D-021 · Límites de uso

**Fecha:** 2026-12-09 · **Estado:** aceptada, con los límites por cuenta desde el 2026-12-10

- Cada respuesta de Lemon deja una fila en `ai_usage` (proveedor, modelo, tokens y coste), sin contenido.
- **Límite diario por persona**, contado en hora de Madrid. Por edad: 20 (6–9 años), 25 (10–13), 35 (14–17) y 45 (18 o más). El administrador puede poner otro en cada cuenta (`profiles.daily_reply_limit`, de 1 a 200). Al llegar al límite sale un aviso amable y el mensaje vuelve al cuadro de texto; no se pierde.
- **Presupuesto mensual de toda la app:** `AI_MONTHLY_BUDGET_USD`. Solo se aplica a proveedores reales. Si vale 0 o falta, un proveedor real no responde hasta que se fije uno. Tope acordado: 20 $ al mes, que se configurará al conectar OpenAI.
- Los límites se comprueban antes de guardar el mensaje del alumno.
- **Repaso opcional:** se ofrece a los 10 mensajes del alumno. «Más tarde» lo pospone 5 mensajes y «Seguir sin repasar» lo desactiva en esa conversación.

## D-022 · Panel de uso

**Fecha:** 2026-12-10 · **Estado:** aceptada

- `/admin/uso` muestra el gasto del mes, una comparación por edad y las cifras de cada persona, a 7 o 30 días. No lee el contenido de los mensajes.
- **Respuestas:** filas de `ai_usage`. Cuentan también el saludo, las explicaciones y los repasos.
- **Minutos (aproximados):** suma del tiempo entre respuestas seguidas del mismo día. La primera del día, y cada una que llega tras más de 5 minutos, cuenta como 1 minuto.
- **Medias:** por persona y solo con los días en que ha practicado.
- **Coste por respuesta:** coste total entre número de respuestas. En modo demostración es 0.
- Se calcula con `ai_usage`, así que las cifras no cambian si el alumno borra una conversación.

## D-023 · Voz por turnos

**Fecha:** 2026-12-10 · **Estado:** aceptada; hechas las dos partes (hablar, el 2026-12-11)

- **Escuchar:** voz natural de Azure en las cuentas que pueden usarla (D-025). En el resto, y como reserva, síntesis de voz del navegador, solo con voces instaladas en el dispositivo (`localService`). Es gratis y el texto no sale del equipo. Sin una voz inglesa local, la pantalla explica que hay que instalarla; no se usa una remota.
- **Acento:** en Ajustes (`/ajustes`), con una frase de prueba, cada persona elige entre las voces inglesas instaladas; por defecto, la británica y después la estadounidense. Se guarda en el navegador (`acidev-english-voz`), porque cada dispositivo tiene sus voces.
- Solo se leen los mensajes en inglés. Las explicaciones y los repasos mezclan español.
- No se usan las voces de OpenAI: retira sus modelos actuales de texto a voz el 2027-01-06.
- **Hablar:** hecho el 2026-12-11 (D-031). Se graba, se pasa a texto en el servidor con OpenAI, el alumno lo revisa y lo envía. La app no guarda el audio.
- **Descartado:** la conversación de voz en directo, por coste (unos 100 $ al mes), y la transcripción en el dispositivo, porque no funciona en Safari ni en móviles.

## D-024 · La interfaz sigue el prototipo de Figma

**Fecha:** 2026-12-10 · **Estado:** aceptada

Las primeras pantallas se habían apartado del prototipo (`design/figma/project`). Se corrige así:

- **Navegación:** barra lateral en escritorio y barra inferior en móvil (hasta 720 px). En móvil, «Cerrar sesión» está en Ajustes.
- **Inicio:** tarjeta «¿Qué quieres aprender hoy?» con el tema para empezar directamente, misiones y «Continuar donde lo dejé».
- **Conversación:** panel de chat con Lemon arriba, mensajes y barra para escribir, con una columna lateral.
- **Historial:** pantalla propia (`/historial`).
- **Tema de partida:** el azul marino del prototipo.

**Diferencias que se mantienen:**
- Canciones, Juegos y Expresiones se anuncian como «Próximamente», sin enlace, y no están en el menú. *Expresiones ya existe: D-040.* «Mi progreso», el nivel y la racha llegarán con la fase 3.
- El botón «Hablar» sigue el del prototipo: con icono de micrófono, se vuelve rojo mientras escucha y debajo se ve el estado (D-031).
- Los textos pequeños son más grandes que en el prototipo, que usa 9–11 px.
- El panel de administración conserva sus pantallas separadas, dentro de la navegación nueva.

Antes de crear una pantalla nueva, se mira su equivalente en el prototipo.

## D-025 · Voz natural con Azure

**Fecha:** 2026-12-10 · **Estado:** aceptada; en producción desde el 2026-12-10

- **Por qué:** las voces instaladas en los dispositivos suenan robóticas. Azure Speech tiene un plan gratuito (F0) de 500.000 caracteres al mes y dice que no guarda ni el texto ni el audio.
- **Cómo:** el servidor envía el mensaje de Lemon a la API REST y devuelve el audio al navegador (`src/lib/voice/`). Sin dependencias nuevas. Sin clave, todo funciona como antes, con las voces del dispositivo.
- **Región:** solo se aceptan regiones de la UE. Con otra, la voz natural queda apagada.
- **Qué se envía:** el texto de Lemon y la voz elegida; nunca el nombre de usuario. Solo se leen mensajes guardados de una conversación propia, así que no sirve para convertir en voz cualquier texto.
- **Menores de 14:** solo con el permiso 2 del tutor (D-026).
- **Límites:** 8.000 caracteres por persona y día y 480.000 al mes en toda la app. Se cuentan en `voice_usage`, sin contenido, y el total se ve en `/admin/uso`.
- **Audio:** no se guarda en el servidor. El navegador lo conserva un día, así que repetir un mensaje no gasta más. «Más despacio» ralentiza ese mismo audio.
- **Si falla o se llega al límite:** se avisa y suena la voz del dispositivo.
- **Pruebas:** usan un servidor falso (`e2e/azure-falso.mjs`), nunca Azure.

## D-026 · Un consentimiento por permiso

**Fecha:** 2026-12-10 · **Estado:** aceptada

- El tutor de un menor de 14 años acepta por separado la cuenta (obligatorio) y la voz natural (opcional). El permiso de IA llegó con la v3 (D-030), también para los de 14 a 17 años. El de micrófono llegó con la v4 (D-031), también para los de 14 a 17 años.
- **Registro:** una fila de `guardian_consents` por permiso (`purpose`), con un solo registro vigente de cada uno. Al aceptar un texto nuevo, el anterior queda cerrado, no borrado.
- **Nada marcado de partida**, y siempre con la declaración de ser madre, padre o tutor.
- **La voz se comprueba en cada petición** con el registro vigente. Si no se puede leer, no se envía nada a Microsoft.
- **Sin el permiso de la cuenta, la cuenta se desactiva** y no se reactiva hasta volver a darlo.
- **Cuentas con el texto `2026-12-v1`:** siguen activas, sin voz natural, y el panel avisa.

## D-027 · Borrado de cuentas

**Fecha:** 2026-12-10 · **Estado:** aceptada

- Desde la ficha de un alumno, escribiendo su nombre de usuario para confirmar. Solo cuentas de alumno, nunca administradores.
- Se borra el usuario de Supabase Auth y, en cascada, el perfil, las conversaciones, los mensajes y los consentimientos.
- `ai_usage` y `voice_usage` conservan las cifras con `user_id = null`. Si se borraran, el gasto del mes bajaría y se podrían superar el presupuesto o el plan gratuito de Azure.
- Las pruebas borran antes el uso de sus cuentas, para que no se acumule en la base de datos local.

## D-028 · Los nombres de usuario distinguen mayúsculas y minúsculas

**Fecha:** 2026-12-10 · **Estado:** aceptada por el responsable del proyecto

- `Lemon_Fan` y `lemon_fan` son cuentas distintas, y hay que entrar con el nombre exacto. Antes, la app pasaba el nombre a minúsculas sin avisar.
- **Correo interno:** Supabase Auth guarda los correos en minúsculas. Por eso cada mayúscula se convierte en su minúscula seguida de un guion: `Lemon_Fan` → `l-emon_f-an@…`. El guion no se admite en los nombres, así que no hay coincidencias posibles.
- **Cuentas anteriores:** todas están en minúsculas y su correo interno no cambia.
- El correo real del administrador sigue sin distinguirlas.
- La contraseña no puede contener el nombre de usuario, escrito con cualquier combinación de mayúsculas.
- **Descartado:** conservar las mayúsculas pero aceptar cualquiera al entrar.

## D-029 · El menú lateral se puede esconder

**Fecha:** 2026-12-10 · **Estado:** aceptada; D-060 cambia el lado y lleva el botón también al móvil

En tableta, la columna fija dejaba el campo del tema casi sin sitio. El prototipo tenía el mismo problema.

- **Tableta (de 721 a 1056 px):** escondido de partida. El botón «Menú» lo abre por encima, sin mover el contenido. Se cierra al elegir una sección, al tocar fuera, con Escape o al salir con el tabulador.
- **Escritorio:** visible, con un botón para esconderlo. La elección se guarda en el navegador (`acidev-english-menu`) y se aplica antes de pintar la página.
- **Móvil:** sin cambios, con la barra inferior.

## D-030 · Lemon con OpenAI

**Fecha:** 2026-12-11 · **Estado:** aceptada; en producción desde el 2026-12-11

- **API Responses** por `fetch`, sin SDK ni dependencias nuevas (`src/lib/ai/openai.ts`). Respuesta a trozos (SSE) y `store: false`.
- **Modelo:** `gpt-6-luna`, el más barato. Cuesta 0,10 $ por millón de tokens de entrada (0,01 $ en caché) y 0,50 $ por millón de salida, comprobado el 2026-12-11. Sin razonamiento (`effort: "none"`), porque se cobraría como salida y daría más espera. `OPENAI_MODEL` permite otro, solo si tiene precio en el código.
- **Coste:** se calcula con las cifras de uso que devuelve OpenAI. Si no llegan, se apunta el máximo posible. Una respuesta típica cuesta unas 0,0001 $ (la primera en producción: 677 tokens de entrada y 25 de salida, 0,00008 $). En producción el presupuesto de la app es de 8 $ al mes y la clave de Vercel tiene un límite estricto de 10 $ en OpenAI, para que la app se pare antes y muestre su propio aviso.
- **Quién la usa:** adultos, el administrador y menores con el permiso 3. Sin él, el modo demostración, con un aviso que lo explica. El permiso se comprueba en cada turno.
- **Instrucciones de Lemon** (`src/lib/ai/prompt.ts`): nivel por edad, frases cortas, una pregunta al final, corrección amable, nada de datos personales ni temas para adultos, y si alguien parece en peligro, que hable con un adulto de confianza o llame al 112. El tema es algo de lo que hablar, nunca una instrucción.
- **Preguntas generales** (decidido el 2026-12-11): Lemon puede responderlas, siempre en inglés y en pocas frases. Empieza dejando claro que es para practicar y termina invitando a contestar en inglés. No escribe redacciones ni deberes. La pantalla lo avisa: «Puedes preguntarle lo que quieras: te responderá siempre en inglés».
- **Temas polémicos:** sin opinión propia. Explica que hay distintos puntos de vista y pregunta al alumno qué piensa.
- **Idioma** (corregido el 2026-12-11 tras probar con la clave real): Lemon escribe en inglés, salvo el aviso de datos personales, el mensaje de peligro, la explicación y el repaso, que van en español. El aviso de datos personales es una sola frase fija y vuelve al tema; antes salía en inglés y con consejos inventados. Si el alumno pide hablar en español, Lemon le recuerda el botón «Explícamelo en español».
- **Explicación y repaso:** se añade al final de la conversación enviada una petición del alumno («Explícamelo en español, por favor»), que no se guarda. Sin ella, la conversación acababa en Lemon y, si antes había datos personales, el modelo mezclaba tareas: devolvía un texto vacío o llegó a escribir su razonamiento.
- **Seguridad:** `safety_identifier` es un SHA-256 del id interno. Límites de salida por tipo de turno (300 a 600 tokens) y 45 segundos como máximo.
- **Fallos:** si la respuesta falla o se corta, no se guarda ni se cobra, y la pantalla ofrece «Reintentar». Si el filtro de OpenAI rechaza la petición (`invalid_prompt`), el aviso es otro: «Lemon no puede responder a esto. Prueba con otro mensaje o empieza otra conversación.» Si el modelo se niega, su negativa se muestra como una respuesta normal.
- **Pruebas:** un OpenAI falso (`e2e/openai-falso.mjs`). El servidor de pruebas funciona con `AI_PROVIDER=openai`, así que los menores sin permiso siguen en modo demostración, como en la realidad.
- **Pendiente:** moderar los mensajes antes de enviarlos, con la API de moderación de OpenAI, si el uso real lo pide.

## D-031 · Micrófono con transcripción de OpenAI

**Fecha:** 2026-12-11 · **Estado:** aceptada; publicada el 2026-12-11

- **Cómo funciona:** el botón «Hablar» graba en el navegador (`MediaRecorder`), hasta 60 segundos. Al pulsar «Terminar», la grabación va a `/api/transcripcion`, el servidor la pasa a OpenAI y el texto aparece en el cuadro de mensaje. **No se envía solo:** el alumno lo revisa, lo corrige si hace falta y pulsa «Enviar». «Cancelar» descarta la grabación sin enviar nada.
- **Por qué revisar antes de enviar:** la transcripción puede equivocarse, sobre todo con acento o pronunciación de principiante, y leer lo que ha dicho también ayuda a aprender.
- **Modelo:** `gpt-transcribe`, el recomendado por OpenAI el 2026-12-11. Cuesta 0,0045 $ por minuto. Los anteriores (`whisper-1` y los `gpt-4o-*-transcribe`) se retiran el 2027-02-26. Se le indican los idiomas `en` y `es` y una pista fija en inglés.
- **Privacidad:** el audio no se guarda en ningún sitio de la app. OpenAI indica que su servicio de transcripción no conserva nada, ni siquiera para vigilar abusos. No se envía el nombre de usuario ni la conversación.
- **Quién lo tiene:** con `AI_PROVIDER=openai`, los adultos, el administrador y los menores con el **permiso 4** (versión de textos `2026-12-v4`), también de 14 a 17 años. Sin él, el botón no aparece y la ruta responde 403.
- **Límites:** 10 minutos de grabación al día por persona y archivos de hasta 3 MB. El coste cuenta en el mismo presupuesto mensual que las respuestas (`ai_usage_summary` suma las dos tablas).
- **Uso:** tabla `transcription_usage` (segundos y coste, sin el audio ni el texto). Los segundos los mide el navegador; el tamaño máximo del archivo limita lo que se puede declarar de menos. Se cobra también si OpenAI no entiende nada, porque ha procesado el audio.
- **Errores:** sin permiso del navegador, sin micrófono, fallo de OpenAI o sin texto reconocido, se explica qué pasa y lo escrito en el cuadro se conserva.
- **Claves:** la clave de OpenAI necesita permiso de audio además de Responses.
- **Pruebas:** micrófono simulado de Chromium y transcripción en el OpenAI falso (`e2e/microfono.spec.ts`).
- **Panel de uso** (publicado el 2026-12-15): `/admin/uso` muestra el micrófono del mes, el de hoy frente a los 10 minutos, el del periodo y el de cada día. Su coste entra en el de la persona, pero no en el coste por respuesta. Un día con solo micrófono no cuenta como día con práctica en ese panel. De paso se corrige que una ronda de 8 retos salía como 1 respuesta en vez de 2.

## D-032 · Perfil inicial y test de nivel

**Fecha:** 2026-12-11 · **Estado:** aceptada; publicada el 2026-12-11

- **Qué es:** la primera vez que un alumno entra (tras cambiar la contraseña), `/empezar` le pide en 3 pasos, como en el prototipo: su nivel de inglés, sus objetivos y cuánto español quiere. Hasta completarlo, el resto de la app lleva ahí (`requireUser`). El administrador no tiene que hacerlo, pero puede. Las cuentas que ya existían también pasan por él.
- **Pantalla completa, sin menú,** como la configuración inicial del prototipo. Después se cambia desde Ajustes, en la misma pantalla.
- **Niveles:** principiante absoluto, A1–A2, B1, B2 y C1–C2 (los de ARRANQUE). Los de 6 a 9 años solo eligen entre los dos primeros.
- **Test de nivel** (decidido el 2026-12-11): opcional, con «No lo sé: hacer un test corto». **Preguntas fijas y originales**, no generadas por IA: es gratis, todos hacen el mismo test y funciona sin permiso de IA (`src/lib/level-test.ts`).
  - **Completo:** 10 preguntas de 3 opciones, dos por nivel de A1 a C1. Si se fallan las dos de un nivel, se para. Aciertos → nivel: 0–1 principiante absoluto, 2–4 A1–A2, 5–6 B1, 7–8 B2, 9–10 C1–C2.
  - **Corto (6 a 9 años):** 5 preguntas de escuchar y elegir el dibujo, sin escribir y casi sin leer. 4 o 5 aciertos → A1–A2; si no, principiante absoluto.
  - Propone un nivel y el alumno puede elegir otro. El servidor vuelve a calcular el resultado con las respuestas.
  - Se guardan solo los aciertos, las preguntas contestadas y el nivel sugerido (`level_tests`), no las respuestas.
- **Lemon** recibe el nivel, los objetivos y la ayuda en español (opciones fijas, sin texto libre). En menores, solo si el permiso 3 es de la versión `2026-12-v5`, cuyo texto ya lo menciona (aprobado el 2026-12-11); con uno anterior, Lemon responde sin esos datos y la ficha pide volver a darlo. El nivel manda sobre el orientativo de la edad; la edad sigue fijando el tono y la longitud. Con «Bastante al principio», puede añadir una línea «Pista:» en español.
- **Panel:** la ficha muestra el perfil y el último test. El administrador puede fijar el nivel y pedir que se repita el perfil inicial.
- **Al guardar se recarga la portada entera** (`window.location.assign`). Next 16 guarda en memoria la portada visitada al entrar, que llevaba a `/empezar`, y una navegación normal la reutilizaba aunque se llamara a `refresh()` y `revalidatePath`. Lo detectaron las pruebas.

## D-033 · Panel de administración más simple

**Fecha:** 2026-12-14 · **Estado:** aceptada; publicada el 2026-12-14

- **Ficha del alumno en 4 bloques** (antes 9): Resumen (con el límite diario), Permisos del tutor, Perfil de aprendizaje y Acciones de la cuenta. «Ver conversaciones» pasa a la cabecera.
- **Acciones plegables,** como en el prototipo: una fila de botones pequeños con icono (Editar datos, Límite diario, Contraseña, Desactivar/Reactivar, Borrar la cuenta). Cada uno abre su formulario debajo, solo uno a la vez, con «Cancelar». Igual para «Cambiar nivel» y «Repetir perfil inicial». `?abrir=limite` abre uno al llegar (lo usa «Uso y límites»).
- **Permisos con casillas:** se marcan uno a uno o con «Seleccionar todos» y se retiran a la vez con «Retirar seleccionados (n)», desactivado sin nada marcado. Marcar el permiso 1 marca todos, porque sin él la cuenta no funciona, y pide confirmación antes de desactivarla. Retirar el 2, el 3 o el 4 no pide confirmación, como antes. Dar permisos sigue mostrando el texto completo, plegado en «Dar permisos que faltan»; se abre solo si a un menor de 14 le falta el permiso 1.
- **Lista de cuentas con columna «Pendiente»:** consentimiento que falta o con texto anterior, permiso 3 con texto anterior, perfil inicial sin hacer y contraseña temporal sin cambiar. Sustituye a la columna «Contraseña».
- **Botones compactos** (`button-small`, 40 px de alto) en todo el panel. La app de los alumnos no cambia.
- Sin cambios en la base de datos ni en los textos legales.

## D-034 · Ver el texto de cada permiso en la ficha

**Fecha:** 2026-12-14 · **Estado:** aceptada; publicada el 2026-12-14

- Cada permiso de la ficha tiene un botón **«Ver texto»** que despliega la cláusula debajo de su fila:
  - **Dado:** el texto de la versión que se aceptó. Si ha cambiado, también el actual, para compararlos. Si no ha cambiado, «Es igual que el texto actual».
  - **Sin dar:** el texto actual, para leerlo antes de darlo.
  - **Versión desconocida:** lo dice y enseña el actual.
- Una fila más, **«Derechos y declaración del tutor»**, muestra lo que es común a todos los permisos.
- Los textos anteriores están en `src/lib/consent.ts` (`acceptedConsentText`). Solo se guardan los que cambiaron, copiados del historial de git: el permiso 1 de la v1 (con su declaración) y el permiso 3 de la v3 y la v4. Si un texto cambia, hay que añadir allí el anterior.
- Sin cambios en la base de datos.

## D-035 · Retos: practicar una conversación o un tema

**Fecha:** 2026-12-14 · **Estado:** aceptada; publicada el 2026-12-15

- **Qué es:** rondas de retos breves, como las pantallas «Reto 2 de 4» y «Sesión completada» del prototipo.
  - **«Practicar lo de hoy»**, en cada conversación: 4 retos sobre lo que se ha hablado. Hacen falta al menos 3 mensajes del alumno.
  - **«Practicar un tema»** (pedido el 2026-12-14, para lo que se ve en clase o para un examen): el alumno escribe el tema (150 caracteres como mucho) y elige 4 u 8 retos. Solo con IA.
    - Puede poner varios temas separados por comas, o pulsar ideas según su edad y su nivel.
    - «Otra ronda» repite el tema con retos nuevos: a Lemon se le pasan las frases de las 2 últimas rondas para que no las repita.
- **Retos de elegir una opción entre tres,** sin escribir, para que sirvan también a los de 6 a 9 años. Tres tipos: completar la frase, qué significa y qué responderías. Cada uno con contexto, «Escuchar», «Ayuda en español» opcional y una explicación en español al comprobarlo.
- **Escuchar un reto** (corregido el 2026-12-15): lee la frase con la opción elegida, que también se ve en el hueco; una vez comprobada, con la correcta. En «Qué significa» solo lee la frase, porque las opciones están en español.
- **Lemon los prepara con una sola petición** con formato fijo (Structured Outputs, `json_schema` estricto, comprobado el 2026-12-14). El servidor vuelve a comprobarlo todo y baraja las opciones. Si la respuesta no es válida, no se guarda nada y se avisa.
- **El servidor corrige:** la respuesta correcta y la explicación no llegan al navegador hasta contestar, y con la sesión no se pueden leer (permisos por columna). Cada reto se contesta una vez; al recargar se sigue donde se dejó.
- **Sin IA** (modo demostración o menor sin el permiso 3 de la v6): retos fijos de ejemplo según la edad y el nivel, marcados como tales. «Practicar un tema» no está disponible.
- **Permiso 3, versión `2026-12-v6`** (aprobada el 2026-12-14): añade «y prepare ejercicios, también sobre los temas que el alumno pida practicar». Con la v5, Lemon sigue usando el nivel y los objetivos, pero los retos son de ejemplo.
- **Límites:** cada ronda cuenta como una respuesta del límite diario; la de 8 retos, como dos (`ai_usage.replies`). Entra en el presupuesto mensual. Comprobar respuestas no gasta nada.
- **Datos:** `exercise_sets` y `exercise_items`. Las rondas de una conversación se borran con ella. El tutor ve las últimas 5 en la ficha; si son de una conversación privada (anterior al aviso de D-019), sin el tema.
- **Puntos y XP:** se dejan para «Mi progreso» (fase 3.4).

## D-036 · Reloj de práctica

**Fecha:** 2026-12-15 · **Estado:** aceptada; publicada el 2026-12-15

- **Qué es:** una cuenta atrás siempre visible en la conversación y en los retos. Es la misma en las dos pantallas. No estaba en el prototipo.
- **Tiempo inicial por edad,** orientativo: 10 minutos de 6 a 9 años, 15 de 10 a 13 y 20 desde los 14. El nivel de inglés no influye.
- **Controles:** pausar y seguir, −5 y +5 minutos (entre 5 y 60, sin bajar de lo ya practicado) y reiniciar. El tiempo elegido se recuerda por persona en ese dispositivo.
- **Cuándo cuenta:** empieza con el primer mensaje o al elegir la primera opción de un reto, o con «Iniciar». Solo suma con la práctica a la vista: se detiene al ir a otra sección o a otra pestaña. Si alguien lo pausa, no vuelve a arrancar solo. No detecta si la persona se aleja con la página abierta.
- **Al llegar a cero** no corta nada ni penaliza: felicita y ofrece «5 minutos más» (solo para hoy) o «Terminar por hoy». Sin sonido.
- **Solo en el navegador:** nada se guarda en el servidor ni lo ve el tutor. *Sustituido por D-037: el tiempo practicado se guarda por días.*
- **Empieza de cero** cada día, en cada pestaña nueva y al cambiar de cuenta.

## D-037 · «Mi progreso»

**Fecha:** 2026-12-15 · **Estado:** aceptada; publicada el 2026-12-15. El objetivo y los logros, en D-038

- **Pantalla `/progreso`,** como la del prototipo, por semana (de lunes a domingo) o por mes: nivel, días practicados, tiempo, puntos, minutos por día, aciertos en los retos y temas para repasar.
- **Sin cifras inventadas:** no se muestran «68 % hacia B1» ni el número de palabras del prototipo, porque no se miden.
- **Puntos:** 2 por mensaje, 5 por reto contestado y 5 más si se acierta. Nunca bajan. Sin clasificación entre personas.
- **Día practicado:** al menos un mensaje, un reto o un minuto de reloj.
- **Temas para repasar:** los de «Practicar un tema» con menos del 70 % de aciertos en las dos últimas rondas terminadas, tres como mucho. «Repasar» abre el formulario con el tema escrito.
- **Datos:** `practice_days`, un resumen por persona y día, sin textos. Los mensajes y los retos se suman con disparadores de la base de datos. Borrar una conversación no cambia el progreso. Al aplicar la migración se recupera lo que sigue guardado, salvo el tiempo, que empieza en cero.
- **Tiempo:** el reloj (D-036) envía los segundos practicados cada 30 segundos y al pausar o salir. La base de datos no suma más que el tiempo real, ni cuenta dos veces el mismo momento en varias pestañas. Con el reloj en pausa o terminado no se suma.
- **Tutor:** ve el resumen en la ficha del alumno, y el alumno tiene un aviso. Lo cubre el permiso 1 («datos de uso y progreso»).

## D-038 · Objetivo semanal y logros

**Fecha:** 2026-12-15 · **Estado:** aceptada; publicada el 2026-12-15

- **Objetivo semanal:** días practicados de lunes a domingo, 3 por defecto y de 1 a 7 a elección de cada persona, en «Mi progreso».
- **Sin presión:** no hay racha que se rompa ni avisos por no llegar. Solo se cuentan las semanas cumplidas. *Desde D-049 se enseñan como racha, que se pausa y nunca vuelve a cero.*
- **Semanas cumplidas:** se guardan en `practice_weeks` al conseguirlas, con el objetivo de ese momento. Cambiar el objetivo no quita semanas ni da por cumplidas las anteriores; al bajarlo, la semana actual sí puede quedar cumplida.
- **Ocho logros:** primera conversación, primera ronda, ronda perfecta, primera semana cumplida, 10 días, 100 mensajes, 100 retos contestados y 5 horas. Los pendientes muestran cuánto se lleva.
- **No se guardan aparte:** se calculan con cifras que nunca bajan, así que no se pierden al borrar conversaciones. Por eso `practice_days` cuenta también las rondas perfectas.
- **Historial:** al aplicar la migración se recuperan las rondas perfectas que siguen guardadas y las semanas con 3 días o más.
- **Tutor:** ve el objetivo, las semanas cumplidas y los logros en la ficha. No puede cambiar el objetivo.

## D-039 · Avatares y favicon

**Fecha:** 2026-12-15 · **Estado:** aceptada; publicada el 2026-12-15

- **Favicon:** la cara de Lemon sobre un cuadrado azul de esquinas redondeadas, porque sin fondo se perdía en las pestañas claras. A 16 píxeles es un dibujo más sencillo. Lo genera `scripts/dibujos/favicon.mjs`. Hay iconos para la pantalla de inicio de iOS y, con `manifest.webmanifest`, de Android. La app se sigue abriendo en el navegador.
- **42 avatares con nombre.** Dibujos propios en estilo píxel, sin imágenes de terceros. Los seis últimos (2026-12-16) son de una aventura en el espacio: nombres en broma pedidos por la familia y diseños propios, que no copian a personajes de ninguna película.
- **Cómo se hacen:** `scripts/dibujos/avatares.mjs` los dibuja y `lamina.mjs` los guarda en `public/avatares`. Los nombres están en `src/lib/avatars.ts`. El número no se cambia ni se reutiliza; los nuevos van al final.
- **Nombres:** en inglés y otros idiomas, algunos como guiño a libros, leyendas y dibujos animados. Es solo el nombre de pila: los dibujos no imitan a ningún personaje existente.
- **Dónde:** se eligen o se quitan en Ajustes. Se ven en el menú, en Inicio y, para el tutor, en la lista y la ficha. Sin avatar se ve el icono de siempre.
- **Privacidad:** algunos dibujos llevan audífono, silla de ruedas o pañuelo, y elegirlos podría sugerir algo de la persona. Por eso la pantalla dice «el dibujo que más te guste», no los agrupa por edad, sexo ni condición, y solo se guarda el número. No se envía a la IA ni se usa para adaptar nada. No se pueden subir fotos.
- **Accesibilidad:** cada opción tiene una descripción del dibujo para lectores de pantalla.

## D-040 · Expresiones

**Fecha:** 2026-12-16 · **Estado:** aceptada; publicada el 2026-12-16. Interpretar a un personaje, en D-042

- **Qué es:** 20 escenas de 4 a 6 frases entre dos avatares, en cuatro niveles. Ocho son situaciones prácticas (`practical.ts`): aeropuerto, hotel, teléfono, oficina, currículum, entrevista, presentación y correo. Cada persona ve primero las de su nivel y puede abrir cualquiera. Sin nivel indicado: las muy sencillas de 6 a 9 años y las de A1–A2 el resto.
- **Textos propios,** escritos para la app y revisados antes de incluirlos: ni diálogos de cine o series ni IA. Las escenas están en `src/lib/scenes/content.ts` y los retos, en `exercises.ts`, que solo lee el servidor porque lleva las respuestas. `node scripts/escenas/leer.mjs <archivo.md>` comprueba las escenas y las junta en un documento.
- **Tres pasos:** escuchar la escena, entera o frase a frase, con la traducción oculta hasta pedirla; las expresiones, con significado, uso y ejemplos; y cuatro retos con explicaciones.
- **Retos:** usan la pantalla de D-035. Si hay una ronda a medias, se sigue. No usan IA, no gastan respuestas de Lemon y no necesitan el permiso 3. Suman en «Mi progreso» una vez al día por escena, porque son siempre los mismos. En la lista se ve el mejor resultado.
- **Voz:** con voz natural, cada personaje tiene la suya. Se respeta a quien ha elegido una voz de su dispositivo, que también es la reserva; los personajes se distinguen por otra voz o por el tono.
- **Los audios no se guardan en el servidor:** las páginas de Microsoft consultadas no dejan claro si el plan gratuito lo permite. Se piden al pulsar y cuentan para los límites de D-025.
- **«Hablar de esto con Lemon»** abre una conversación normal con la escena como tema, con sus límites y permisos de siempre.
- **Menú:** en el lateral. En la barra del móvil no cabe: se entra desde Inicio.

## D-041 · Retos por nivel

**Fecha:** 2026-12-16 · **Estado:** publicado

- **Qué es:** en «Practicar un tema», grupos de 8 retos escritos para la app: 8 grupos de Primaria, 10 de Secundaria, 8 para preparar el B1 y 8 para el B2. En total, 34 grupos y 272 retos. Sin IA: no gastan respuestas de Lemon ni necesitan el permiso 3. Por eso la tarjeta de Inicio ya está siempre activa.
- **De dónde salen:** de los tipos de ejercicio que publica Cambridge (B1 Preliminary y B2 First) y de la lista de gramática del British Council. Primaria y Secundaria, de los contenidos del currículo (RD 157/2022 y 217/2022). No se han copiado ejercicios de libros ni de exámenes, que tienen derechos de autor.
- **Orden:** primero el nivel más cercano a cada persona, según su nivel de inglés y su edad. Los de 6 a 9 años no ven los de B1 y B2. Arriba hay un enlace a cada nivel.
- **B1 y B2 no son un simulacro,** y la pantalla lo dice: hay tres opciones y no se escribe. La app no tiene relación con Cambridge, así que no se usa su nombre.
- **Tipo nuevo, «¿Qué frase significa lo mismo?»,** para avisos y transformaciones. La IA no lo usa.
- **Puntos:** como en las escenas, una vez al día por grupo. En «Mi progreso» cuentan junto a los temas, y los grupos con menos del 70 % salen en «Temas para repasar».
- **Dónde están:** `src/lib/levels`. El slug de un grupo se guarda en las rondas, así que no se cambia.

## D-042 · Interpretar un personaje

**Fecha:** 2026-12-16 · **Estado:** publicado

- **Qué es:** en cada escena de «Expresiones», el alumno elige uno de los dos personajes y dice o escribe sus frases. El otro le da la réplica con su voz. Dos modos: leyendo, o de memoria, con la traducción y pistas.
- **No es una nota de pronunciación.** La transcripción puede corregir lo mal dicho o equivocarse, así que la pantalla dice «He entendido» y siempre se puede seguir. Solo se comparan las palabras (`src/lib/scenes/compare.ts`), en el navegador: no cuentan mayúsculas, puntuación, formas cortas ni cifras, y un nombre propio mal transcrito no es un fallo.
- **Micrófono:** el de D-031, con el permiso 4 y los 10 minutos al día. Sin él se escribe, o se dice en voz alta y se pulsa «Ya la he dicho», que sigue sin comprobar.
- **No se guarda nada ni da puntos,** porque se puede hacer leyendo o sin comprobar. El tiempo del reloj sí cuenta.
- **Descartado por ahora:** que Lemon improvise el otro papel. Gastaría respuestas y podría salirse del nivel de la escena; ya existe «Hablar de esto con Lemon».

## D-043 · Juegos

**Fecha:** 2026-12-17 · **Estado:** publicado: «Entiende la broma», «Ordena la frase» y «Parejas»

- **«Entiende la broma»,** el juego del prototipo: 8 rondas de 3 bromas, dos por nivel. Se lee o se escucha la broma y se elige por qué tiene gracia. Escritas para la app; los dobles sentidos (mouse, hands, keys…) son los habituales del idioma. `node scripts/juegos/leer.mjs <archivo.md>` las comprueba y las junta en un documento.
- **Los rombos se ganan, no se pierden.** En el prototipo parecen vidas; así nadie se queda a medias.
- **Sin cuenta atrás ni clasificación:** premiarían la prisa y compararían a niños con adultos.
- **Usa las rondas de D-035,** con origen `juego`, tipo `broma` y tres retos. Sin IA, sin permisos y sin gastar respuestas. Los puntos, una vez al día por ronda, en columnas propias de `practice_days`. No entran en «Temas para repasar».
- **«Ordena la frase»:** cinco frases por partida, elegidas al azar entre las 12 a 14 de cada nivel. Se tocan las palabras, sin arrastrar. Si una frase admite otro orden, también vale. Da rombo acertar a la primera; si se falla, se repite o se ve la solución.
- **«Parejas»:** seis expresiones de las escenas (D-040) y su significado, al azar dentro del nivel. Da rombo cada pareja sin fallos.
- **Cómo se guardan estos dos:** `record_game`, que solo ejecuta el servidor, guarda el resultado sin cada respuesta y suma una vez al día por juego y nivel. Los aciertos los cuenta el navegador y el servidor solo comprueba que sean posibles: alguien con conocimientos podría inventarse un resultado, pero solo ganaría los puntos de ese día y no hay clasificación.
- **Menú:** en el lateral; en el móvil, desde Inicio.

## D-044 · Canciones

**Fecha:** 2026-12-17 · **Estado:** publicado. Ocho canciones, dos por nivel

- **Solo canciones tradicionales sin derechos de autor o letras escritas para la app.** Cada una dice de dónde sale, y se comprueba antes de añadirla:
  - «Twinkle, Twinkle, Little Star»: letra de Jane Taylor (1806) y melodía francesa del siglo XVIII;
  - «Row, Row, Row Your Boat»: infantil estadounidense del siglo XIX;
  - «My Bonnie Lies over the Ocean»: tradicional, publicada ya en 1881;
  - «Jingle Bells»: James Pierpont (1857), solo el estribillo, con la melodía que se canta hoy;
  - «When Johnny Comes Marching Home»: Patrick Gilmore (1863);
  - «My Grandfather's Clock»: Henry Clay Work (1876);
  - «Home on the Range»: Brewster Higley y Daniel Kelley (década de 1870);
  - «Auld Lang Syne»: Robert Burns (1788), con melodía tradicional escocesa.
- **Las notas** se han contrastado con partituras de Wikipedia o colecciones abiertas de música tradicional. Una prueba comprueba que cada palabra tenga sus notas y que los compases salgan enteros.
- **Descartadas:** «Take Me Out to the Ball Game», porque sus autores murieron en 1956 y 1959 y en España puede seguir protegida; y «She'll Be Coming Round the Mountain», que casi no cambia de verso.
- **Sin grabaciones:** una grabación tiene sus propios derechos aunque la canción no los tenga. La melodía se crea en el navegador con un sonido de 8 bits (Web Audio) y se ilumina la palabra que toca. Nadie canta: la voz de la app solo lee los versos.
- **Cuatro pasos:** cantar, entender la letra, repetir un verso despacio (con micrófono, compara las palabras como en D-042) y practicar.
- **Práctica:** cinco huecos con tres opciones y los versos para ordenar; seis rombos. Se guarda con `record_game` (D-043) y suma una vez al día por canción. En el progreso cuenta junto a los juegos, así que no hace falta cambiar la base de datos.
- **Sin IA ni gasto de respuestas.** «Trae un fragmento», del prototipo, queda para una segunda parte: los menores necesitarán un texto de permiso nuevo.
- **Menú:** en el lateral; en el móvil, desde Inicio, donde ya no queda nada como «Próximamente».

## D-045 · Listening: escucha y responde

**Fecha:** 2026-12-17 · **Estado:** publicado. Doce audios, tres por nivel

- **Actividad:** leer las preguntas, escuchar un audio y contestar cuatro preguntas de tres opciones. El texto no se enseña hasta corregir; entonces sale con la traducción, la frase donde estaba cada respuesta y por qué.
- **Dos modos:** práctica (repetir, parar e ir más despacio) y examen (suena dos veces, a velocidad normal y sin parar). Una escucha solo cuenta si suena entera.
- **Formato:** en A2 Key, B1 Preliminary y B2 First cada audio suena dos veces, según Cambridge ([A2](https://www.cambridgeenglish.org/exams-and-tests/qualifications/key/format/), [B1](https://www.cambridgeenglish.org/exams-and-tests/qualifications/preliminary/format/), [B2](https://www.cambridgeenglish.org/exams-and-tests/qualifications/first/format/)). Es una práctica inspirada en ese formato, no un examen oficial. Los textos y las preguntas son propios.
- **Por niveles:** en el primero, frases cortas y las preguntas también en español; en A1–A2, avisos, mensajes de voz y diálogos; en B1, entrevista, planes y una anécdota; en B2 o más, una charla, una noticia inventada (y presentada así) y un debate. Se abre cualquiera y el del nivel propio sale primero.
- **Soluciones en el servidor:** al navegador no llegan ni las correctas ni las explicaciones hasta contestar las cuatro. Las frases del audio sí van en la página, sin enseñarse, porque la voz del dispositivo las necesita.
- **Voz:** la natural, con una distinta por personaje, o la del dispositivo. Mismas reglas y límites que en D-040. Sin IA ni gasto de respuestas.
- **Progreso:** columnas propias en `practice_days` y función `record_listening`, que solo ejecuta el servidor. Cada audio suma una vez al día.
- **Menú:** en el lateral; en el móvil, desde Inicio.

## D-046 · Writing: escribe y mejora

**Fecha:** 2026-12-17 · **Estado:** aceptada. Ocho tareas, dos por nivel

- **Tarea:** qué escribir, qué incluir, palabras recomendadas, un esquema y expresiones útiles. De 10 a 30 palabras en el primer nivel, de 30 a 60 en A1–A2, de 80 a 120 en B1 y de 140 a 190 en B2 o más. Se acepta desde la mitad del mínimo hasta vez y media el máximo.
- **Lemon corrige:** lo que está bien, si están los puntos que pedía la tarea, unas pocas mejoras con su regla (2, 3, 4 o 5 según el nivel) y el texto corregido, sin cambiar las ideas ni el nivel. **Sin nota:** la IA no es fiable como examinadora y una nota desanima. Gasta una respuesta; si la corrección llega mal, no cuenta.
- **Si el alumno cuenta algo que preocupa** (le pegan, está en peligro…), Lemon no corrige nada: le responde con cariño, le pide que hable hoy con una persona adulta de confianza y le recuerda el 112.
- **Probado con la IA real** el 2026-12-17, con 13 textos inventados: de 2 a 6 segundos y unos 0,0002 $ por corrección.
- **Comprobación:** una mejora solo se enseña si cita palabras que están de verdad en el texto, y un elogio, si no cita algo que después se corrige. Se avisa de que Lemon puede equivocarse.
- **Sin el permiso o sin IA:** lista de repaso y ejemplo resuelto. El texto no sale del navegador; solo se anota la tarea y el número de palabras.
- **El ejemplo resuelto** no se enseña hasta terminar, para no copiarlo.
- **Permiso 3, versión `2026-12-v7`** (texto aprobado el 2026-12-17): añade corregir los textos y guardarlos, y explicar los fragmentos que traiga el alumno («Trae un fragmento», todavía sin hacer), para que el tutor acepte una sola vez. Con la v6 todo lo anterior sigue igual.
- **Quién lo lee:** el alumno y su tutor, desde la ficha. Se avisa antes de escribir.
- **Borrar:** se eliminan el texto y la corrección. Queda que se hizo la tarea, sin contenido, para no volver a sumar puntos.
- **Puntos:** 20 por texto, una vez al día por tarea, en una columna propia de `practice_days`. Logro nuevo: «Primer texto».
- **Menú:** en el lateral; en el móvil, desde Inicio.

## D-047 · Aviso al tutor de un texto que preocupa

**Fecha:** 2026-12-17 · **Estado:** aceptada

- **Qué es:** si Lemon detecta en un texto de Writing algo real que preocupa (D-046), el administrador ve un aviso en Inicio y en el panel hasta que lo marca como leído. En la lista no se enseña el texto, solo de quién es.
- **El alumno lo sabe:** al momento se le dice que habrá un aviso y que puede borrar el texto, con lo que el aviso desaparece. Es a propósito: el problema podría estar en casa, y quien lo cuenta tiene que poder decidir. Por eso a los menores se les enseña también el 116 111 (Teléfono ANAR), gratuito y confidencial.
- **No es un sistema de vigilancia ni de emergencias:** Lemon puede no darse cuenta o equivocarse, y la pantalla lo dice. No se envían correos ni mensajes.
- **Solo Writing.** En las conversaciones, Lemon responde a estas situaciones como hasta ahora, sin aviso.
- **Datos:** la marca sale de la corrección guardada; se añade solo la fecha en que se leyó.

## D-048 · Writing: dictar y texto libre

**Fecha:** 2026-12-17 · **Estado:** aceptada

- **Dictar:** el mismo botón «Hablar» de las conversaciones (D-031), con el permiso 4 y los 10 minutos diarios. Va de minuto en minuto y cada grabación se añade al final. El alumno revisa el texto antes de terminar: no se envía solo. En el móvil evita teclear y en todos sirve para practicar hablando.
- **Corrección de lo dictado:** Lemon sabe que se ha dictado y no señala ortografía, mayúsculas ni puntuación, que las pone la transcripción.
- **Límites conocidos:** la transcripción puede arreglar por su cuenta algún error al hablar, no se valora la pronunciación y, de vez en cuando, Lemon señala como error una palabra mal transcrita (una de cinco en la prueba con la IA real). Por eso se pide revisar el texto antes.
- **Texto libre:** de lo que quiera, con un tema opcional, ideas para empezar y una longitud amplia según el nivel del perfil. Sin puntos obligatorios ni ejemplo resuelto. Suma una vez al día, como las tareas.

## D-049 · El mapa y la bienvenida

**Fecha:** 2026-12-17 · **Estado:** aceptada. Primera de tres partes; faltan los premios y la prueba de nivel

- **Pantalla `/mapa`:** un mapa por nivel con todas las actividades escritas en la app (entre 22 y 27 paradas), en cinco zonas con paisajes propios en píxeles (`scripts/dibujos/mapa.mjs`). El avatar espera en la siguiente parada.
- **Sin candados:** el camino propone un orden, pero todas las paradas y los cuatro niveles están abiertos.
- **Parada superada:** con el 70 % de aciertos, redondeado (2 de 3, 3 de 4, 6 de 8), o con el texto terminado en Writing. Cuenta el mejor resultado y no se pierde.
- **Castillo:** se conquista con el 80 % de las paradas. Es donde se ofrecerá la prueba de nivel.
- **Siguiente parada:** primero las rondas a medias y luego el orden del camino.
- **Al volver a entrar:** Inicio recuerda lo último que hizo, la racha, los días de la semana y los pasos siguientes.
- **Racha:** son las semanas cumplidas de D-038. Si pasa una semana entera sin cumplir el objetivo, se ve «en pausa» y sigue desde donde estaba.
- **Datos:** no guarda nada nuevo ni necesita migración; se calcula con los resultados que ya había, así que lo hecho antes cuenta.
- **En el móvil:** se abre desde Inicio, porque en la barra inferior no cabe otro botón.
- **Contenido nuevo:** al añadir una actividad hay que ponerla en `src/lib/journey/content.ts`; si falta, falla una prueba.

## D-050 · Premios y frases de los avatares

**Fecha:** 2026-12-17 · **Estado:** aceptada. Segunda de las tres partes de D-049

- **Cofre del día:** con tres actividades en un día. Cuentan las rondas, los juegos, las canciones, los audios y los textos que suman ese día y, con cinco mensajes, hablar con Lemon.
- **Doce tesoros con expresiones en inglés,** siempre en el mismo orden. Sin azar, sin compras y sin nada que caduque: no imitan a una tragaperras.
- **Medalla por zona y copa por nivel** (bronce, plata, oro y diamante). La copa llega al conquistar el castillo.
- **Se guardan en `rewards`** al ganarlos, así que no se pierden si el mapa crece. Lo decide el servidor, con los resultados que ya hay; lo hecho antes también cuenta.
- **Celebración de lectura obligatoria:** un premio por pantalla, escrito en inglés, con la traducción escondida tras «Ver la traducción», fuegos artificiales y la frase de un avatar. El botón para seguir se activa a los tres segundos; hasta entonces no se cierra, y después también sirve Escape. Como mucho salen tres premios seguidos; los demás se cuentan en una última pantalla y están en la vitrina. Con el movimiento reducido no se mueve nada. Sin sonido.
- **Saludo al entrar:** la frase de un avatar, en la misma ventana obligatoria: en inglés y con la traducción escondida. Sale una vez al día y con cada inicio de sesión, antes de los premios. Lo recuerda el navegador. La frase queda también en Inicio, donde se puede pedir otra.
- **Frases:** 22 avatares, escritas para la app, en inglés y en español. No copian diálogos de películas ni de libros, y no suponen el género de quien las lee.
- **Vitrina (`/vitrina`):** copas, medallas y tesoros, con los que faltan en gris. El tutor ve cuántos tiene en la ficha, junto a las paradas del mapa.
- **Límite conocido:** en los juegos y las canciones los aciertos los cuenta el navegador, así que sería posible ganar esos premios con trampas.
- **Accesibilidad (WCAG 2.2 AA):** con una ventana abierta el fondo no se desplaza, el foco empieza en el título y el botón en espera se alcanza con el tabulador y avisa al activarse. Nada se mueve solo más de cinco segundos. Las pantallas nuevas se pasaron por axe en los dos temas, sin fallos; no sustituye a una prueba con un lector de pantalla.

## D-051 · Prueba de nivel

**Fecha:** 2026-12-17 · **Estado:** aceptada. Tercera y última parte de D-049

- **Cuándo:** al conquistar el castillo del mapa del nivel propio. Es voluntaria, sin límite de tiempo y se abre desde Inicio y el mapa (`/prueba`).
- **Qué:** 20 preguntas en cuatro partes (8 de gramática, 4 de vocabulario, 4 de lectura y 4 de un audio que suena dos veces). De 6 a 9 años, 10. Escritas para la app, sin IA, con dos versiones por nivel (`src/lib/exam/questions.ts`).
- **No es un título oficial** ni sustituye a un examen: la pantalla lo dice antes de empezar.
- **Aprobar:** con el 70 %. Sube de nivel el alumno, con un botón y si quiere. Si el nivel lo fijó el tutor, decide el tutor, que ve el resultado en la ficha. En el nivel más alto se propone conversar, elegir temas y repasar.
- **Si no sale:** de 3 a 5 actividades según lo fallado y otro intento desde el día siguiente, con la otra versión. A partir del tercer intento las versiones se repiten.
- **Corrección en el servidor:** las soluciones no llegan al navegador hasta entregar, y solo se enseñan si el intento se ha guardado. La posición de la respuesta correcta está repartida: marcar siempre la misma opción no aprueba.
- **Sin puntos ni premios:** su recompensa es subir de nivel. El tiempo sí cuenta como práctica.
- **Writing** cuenta en el camino, pero no en la prueba: corregirlo necesita la IA y su permiso.
- **Datos:** tabla `level_exams`, con cifras y las actividades para repasar, sin las respuestas. Si se deja a medias, no se guarda nada.
- **Límites conocidos:** como en Listening, el texto en inglés del audio llega al navegador para poder leerlo con la voz del dispositivo. B2 y C1–C2 comparten mapa y prueba: aprobarla propone C1–C2, pero no mide ese nivel.

## D-052 · Descifra un texto y el cajón

**Fecha:** 2026-12-18 · **Estado:** aceptada. Sustituye a «Trae un fragmento» del prototipo (D-044)

- **Qué es:** un «traductor que explica». El alumno trae unas líneas en inglés de una canción, una película o serie, un libro, una noticia u otra cosa, y Lemon explica qué quieren decir de verdad, el tono y el registro, las expresiones (modismos, *phrasal verbs*, jerga, expresiones hechas, palabras con otro sentido y referencias culturales) con cuándo se usan y dos ejemplos propios, los falsos amigos y una traducción natural. Apartado propio (`/descifra`), con enlace desde Canciones.
- **Por nivel y edad:** de 3 expresiones en el primer nivel a 6 en B2 o más. Lo que se puede explicar depende de la edad: con menores de 14 no se explica contenido sexual, drogas, violencia explícita, odio ni palabrotas; de 14 a 17 una palabrota leve se nombra como tal, sin más.
- **Derechos de autor:** como mucho 800 caracteres y el aviso de traer solo un trozo. Lemon no dice de qué obra es, no la continúa ni cita más de ella, y sus ejemplos son propios. Una expresión o un falso amigo solo se enseñan si están de verdad en el texto.
- **Sin guardar el texto ni la explicación:** se pierden al salir de la página, y así no se acumulan letras ni textos ajenos. Gasta una respuesta de Lemon, con los mismos límites que Writing.
- **El cajón:** el alumno guarda las expresiones que quiera, con su significado, uso y ejemplos, pero sin el fragmento. Puede repasarlas con el significado tapado y borrarlas. Lo ve también el tutor, desde la ficha. Como mucho 300 y sin repetir.
- **Práctica:** al terminar, elegir el significado de cada expresión. No gasta respuestas ni se guarda.
- **Puntos:** 10 el primer texto descifrado del día, que cuenta también como una actividad para el cofre (D-050). Si Lemon no explica nada (un texto que preocupa o no apropiado), no suma.
- **Permiso:** el 3 de la v7, que ya menciona los fragmentos (D-046). Sin él o sin IA, un ejemplo fijo con un fragmento propio, marcado como demostración. No se envía nada.
- **Probado con la IA real** el 2026-12-18, con 11 fragmentos escritos para la prueba (canción, serie, libro, noticia, falsos amigos, dictado, un niño de 6 a 9, un texto que preocupa, insultos con 10 a 13 años, un texto en español y uno que pide saltarse las reglas): de 1 a 10 segundos y menos de 0,0005 $ por texto. No inventó expresiones, no dijo de qué obra era nada ni la continuó, y rechazó con amabilidad los insultos y el texto en español. Repetía los falsos amigos como expresiones: ahora se le pide que no y la app los quita.
- **Si el alumno cuenta algo que preocupa:** Lemon responde como en Writing (pide hablar con un adulto y recuerda el 112). No hay aviso al tutor, porque el texto no se guarda.
- **YouTube, descartado por ahora:** descargar el audio o los subtítulos de un vídeo ajeno va contra sus condiciones, y la API oficial solo da los subtítulos de vídeos propios. Incrustar el reproductor sí está permitido, pero envía datos del menor a Google y necesitaría un permiso nuevo. El alumno ve el vídeo donde quiera y escribe o dicta las frases.
- **Datos:** tabla `saved_expressions` y columna `practice_days.decoded_texts`.

## D-053 · Arcade: partidas cortas como premio

**Fecha:** 2026-12-18 · **Estado:** aceptada. Primera etapa publicada: fichas, penaltis, canasta y marcianitos. Segunda y tercera etapa (béisbol, coches, parque y esquí) publicadas juntas

- **Qué es:** un premio por practicar. Cada actividad terminada da una **ficha**, y cada partida gasta una. Para volver a jugar hay que hacer otra actividad. Solo se juega entrando en el apartado `/arcade`: las actividades no invitan a jugar y al acabar una partida no hay «Play again», se vuelve al Arcade. Así es un premio y no una distracción.
- **Lo activa el tutor, cuenta a cuenta:** en la ficha, «Activar el Arcade» o «Apagar el Arcade». Empieza **apagado** en todas las cuentas, también en las que ya existían. Apagado, no sale en el menú ni en Inicio, `/arcade` lo explica y la base de datos no deja empezar partidas (`start_arcade_play` comprueba `profiles.arcade_enabled`). Las fichas se siguen ganando y se guardan. El alumno no puede activárselo: no puede modificar su perfil. El administrador lo tiene siempre, para probarlo.
- **Qué da ficha:** lo mismo que cuenta para el cofre (D-050): una ronda (retos, escenas, juegos, canciones o audios), un texto de Writing, un texto descifrado o llegar a cinco mensajes en el día. Lo decide un disparador en `practice_days`, así que cuenta igual venga de donde venga. Como mucho **3 fichas**; no caducan. Al empezar, nadie tiene ninguna.
- **Todo en inglés:** instrucciones, mensajes («Goal!», «Too short!», «Wave 2!») y felicitaciones, con «Ayuda en español» plegada y las palabras del juego con su traducción. El nombre del juego en español solo está en el menú.
- **Juegos propios:** dibujos en SVG y en píxeles hechos para la app, y sonidos de 8 bits creados en el navegador. Los marcianitos son de ese tipo de juego, pero sus bichos, su nave y su nombre («Star Defenders») son propios.
  - **Penalty Shootout:** cinco tiros. Se elige una de seis zonas de la portería y se para la barra de fuerza. Gol, 100; por la escuadra, 150. Portero: el avatar Beep.
  - **Hoop Shot:** ocho tiros desde tres distancias (2 o 3 puntos), con la barra de fuerza. Dos canastas seguidas, 1 punto más. Entrenador: Ajax; quien tira lleva el avatar de quien juega.
  - **Star Defenders:** 90 segundos y tres vidas. Oleadas de bichos que bajan; las estrellas que caen dan 50 puntos. El piloto es el avatar de quien juega; capitán: Luke Star.
  - **Home Run Hero:** diez lanzamientos, por turnos. Se elige cómo batear («Contact swing», más seguro, o «Power swing», que puede dar un home run) y se pulsa «Swing!» cuando la bola pasa por la zona verde. Cada lanzamiento anuncia su tipo («fastball», «curveball», «changeup»), en un orden fijo. Si no se batea, es strike. Sencillo 20, doble 40, triple 60, home run 100. Lanzadora: Zuri; quien batea lleva su avatar.
  - **Rally Rush:** 60 segundos y tres vidas. Se cambia de carril de uno en uno (flechas o dos botones grandes), sin tener que mantener nada pulsado. Adelantar da 10, una moneda 25 y cada control (cada 20 s) 50. Nunca se tapan los tres carriles. Director de carrera: Pippin; el avatar de quien juega va en el coche.
  - **Park Dash:** 60 segundos y tres vidas. Se salta (espacio, flecha arriba o «Jump») sobre conos y cajas y se agacha (flecha abajo o «Duck») bajo las cometas. Al chocar dice qué había que hacer («Ouch! Duck!»). Cada obstáculo superado da 10, cinco seguidos 50 más, una moneda 25 y cada control (cada 15 s) 50. Compañero de carrera: Robin.
  - **Snow Flip:** 60 segundos y tres vidas. Se baja la montaña sola; las rampas hacen saltar, y pulsar en la rampa da un salto más alto («Perfect timing!»). En el aire, mantener pulsado da una voltereta hacia atrás; al soltar, se endereza poco a poco, y hay que aterrizar recto (40° de margen; 60° en modo tranquilo) o es una caída («Wipeout!»). Fuera de las rampas solo hay un saltito, sin volteretas, para que pulsar sin querer no tire al suelo. Voltereta 100, doble 250 (solo con el salto alto y mucha precisión), aterrizaje limpio tras voltereta 20 más, moneda 5 y medalla 100 (solo se alcanza con el salto alto). Al terminar, medalla de bronce (500), plata (1200) u oro (2200). Sin tocar nada se hacen unos 300 puntos, sin medalla. Entrenador: Finn; esquía el avatar de quien juega.
- **Avatares:** cada juego tiene uno que lo presenta en inglés, y al terminar felicita uno de ocho avatares con una frase propia, con la traducción escondida.
- **Partidas cortas, sin puntos:** no suman puntos ni minutos de práctica, ni cuentan para el cofre o los logros. Si se sale a mitad de partida, la ficha se pierde; se avisa antes de empezar.
- **Récord:** se guarda la puntuación de cada partida y se enseña la mejor. El servidor rechaza una puntuación imposible y la apunta una sola vez. Como en los juegos (D-050), la puntuación la calcula el navegador.
- **Accesibilidad (WCAG 2.2 AA):** penaltis, canasta y béisbol son por turnos y se juegan con teclado, ratón o pantalla táctil, con el foco en el siguiente botón. **Modo tranquilo:** la barra va a la mitad de velocidad, la zona verde es más ancha y un lector de pantalla oye «Now!» al entrar en ella. En los marcianitos hay pausa (botón, P o Escape, y sola al cambiar de pestaña), disparo automático, botones grandes en pantalla y avisos de oleada y vidas para lectores de pantalla. No hay destellos; con el movimiento reducido no hay animaciones de adorno. El sonido se puede apagar y se recuerda en el navegador. Un juego de reflejos no puede ser accesible del todo: por eso la mitad son por turnos. En coches, parque y esquí, el modo tranquilo va más despacio y deja más hueco entre obstáculos, hay pausa como en los marcianitos y los avisos de vidas y controles llegan a los lectores de pantalla. axe en los dos temas, sin fallos.
- **Datos:** columna `profiles.arcade_enabled` y tablas `arcade_tokens` y `arcade_plays` (juego, fechas y puntuación). Sin datos personales. Las ve el tutor, en la ficha.
- **Siete juegos:** con el esquí quedan hechos todos los que se pidieron. Las montañas del fondo del esquí se quedan quietas con el movimiento reducido.

## D-054 · Ayuda con capturas dentro de la app

**Fecha:** 2026-12-18 · **Estado:** aceptada; publicada el 2026-12-18

- **Dónde:** `/ayuda`, en el menú lateral («Ayuda», encima de Ajustes) y en Ajustes («Ver la ayuda»), porque en la barra del móvil no cabe. Se eligió dentro de la app y no en `docs/`, porque es donde la leen los alumnos y las familias.
- **Dos partes:** «Para alumnos y familias», con 14 secciones (entrar, Inicio, mapa, Lemon, practicar un tema, Expresiones, Listening, Writing, Descifra, Canciones, Juegos, progreso y vitrina, Arcade y Ajustes), y «Para el tutor», con 6 (panel, crear una cuenta, ficha, permisos, acciones y uso). La del tutor solo la ve el administrador. Índice arriba y «Volver al índice» en cada sección.
- **Cada sección:** qué es, cómo se usa en pasos cortos, un ejemplo y una captura con su texto alternativo. Los textos están en `src/lib/help/content.ts`.
- **Capturas de cuentas inventadas** (alex, sara y leo) en la base de datos local, nunca de producción, porque el repositorio es público. En la del panel solo salen esas tres, aunque en local haya más cuentas de prueba. Las hace `e2e/ayuda-capturas.spec.ts`, que solo se ejecuta con `AYUDA_CAPTURAS=1` y guarda JPG en `public/ayuda` (unos 1,5 MB en total). Así se pueden rehacer cuando cambie una pantalla.
- **Lemon en modo de ejemplo en las capturas:** la cuenta de alex (10 a 13 años) no tiene el permiso 3, así que Lemon sale con sus respuestas de ejemplo, marcadas como tales. La página lo explica. No se enseñan respuestas inventadas como si fueran de la IA.
- **Accesibilidad:** encabezados en orden, índice con enlaces, imágenes con texto alternativo que describe lo que enseñan y una columna en el móvil. axe sin fallos en los dos temas.

## D-055 · Avisos de que Lemon es una inteligencia artificial

**Fecha:** 2026-12-18 · **Estado:** aceptada

- **Por qué:** el artículo 50 del Reglamento europeo de IA, aplicable desde el 2 de agosto de 2026, pide que quien habla con una IA lo sepa, de forma clara y como tarde en la primera interacción, salvo que sea obvio. Con niños no se puede dar por obvio. Aunque la app fuera de uso solo familiar, el aviso cuesta poco.
- **Conversación:** bajo «Lemon, tu tutor», desde el primer mensaje: «Lemon es una inteligencia artificial, no una persona. Puede equivocarse.» En modo demostración no se dice, porque no es así: ahí sigue el aviso de las respuestas de ejemplo.
- **Retos que prepara Lemon** («Practicar lo de hoy» y los de un tema, con la IA): en el primero, «Preparados por Lemon, una inteligencia artificial». Los retos escritos para la app no lo llevan.
- **Writing y Descifra:** «Lemon es una inteligencia artificial y puede equivocarse». La voz natural ya decía que está generada por ordenador.
- **Ayuda:** una sección, «La inteligencia artificial en la app», con qué partes usan la IA mientras se practica y cuáles no, que puede equivocarse, que no pone notas ni sustituye al profesor, que los menores la usan solo con permiso y que el tutor puede leer las conversaciones.
- **Contenido fijo** (escenas, retos por nivel, audios, canciones, bromas, prueba de nivel, respuestas de ejemplo): se preparó con una IA durante el desarrollo. La ayuda dice «preparado y revisado por una IA» y que la app no lo genera ni lo cambia mientras se usa, para no dar a entender que lo escribió una persona. Si el tutor lo revisa, se dirá.
- **Fuera por ahora:** la marca legible por máquina del artículo 50(2), que es sobre todo de quien hace el modelo, y el aviso de textos publicados para informar al público (50(4)), porque la app no publica nada.

## D-056 · Ficha del tema en «Retos por nivel»

**Fecha:** 2026-12-21 · **Estado:** aceptada.

**Contexto:** los retos por nivel proponen temas, pero no presentan antes el vocabulario ni la gramática. La explicación llega solo después de contestar.

**Decisión:**
- **Un botón, no una sección nueva.** Cada tema de Primaria y Secundaria tiene una ficha (`/practicar/ficha/[slug]`) con una frase de presentación, de 8 a 10 palabras clave con su significado y un ejemplo para escuchar, dos puntos de «Cómo se usa» con ejemplos y, a veces, un aviso («Ojo»).
- **Dónde se abre:** «Ficha» junto a cada tema en Practicar; «Ficha del tema» dentro de la ronda, en un diálogo que no hace perder lo contestado; «Repasa la ficha» en el resumen.
- **Los ejemplos no copian los retos:** si no, consultar la ficha durante la ronda daría la respuesta. Se comprueba con un guion que compara los ejemplos con las frases de los retos resueltas; solo coinciden las propias palabras clave.
- **Contenido fijo**, preparado y revisado por una IA (D-055): sin gastar respuestas de Lemon, sin coste y sin base de datos.
- **Fuera por ahora:** las fichas de B1 y B2 (siguiente etapa) y las de «Practicar un tema», que tendría que preparar la IA en el momento.
- **Junto con esto:** en «¿Qué responderías?» y «¿Qué frase significa lo mismo?», debajo de la pregunta se ve la respuesta que se oye: la elegida antes de comprobar y la correcta después.

## D-057 · El premio espera en las páginas con correcciones

**Fecha:** 2026-12-21 · **Estado:** aceptada. Cambia D-050.

**Contexto:** al terminar un texto de Writing, la ventana del premio salía nada más cargar y tapaba la corrección, que es lo que había que leer.

**Decisión:** en las páginas donde lo importante es leer lo que viene después (el texto corregido y la tarea hecha de Writing, el resumen de los retos, el resultado de Listening y la explicación de Descifra), el premio se recoge igual, pero no se abre solo. Junto a los botones del final aparece «Ver tu premio», y un lector de pantalla oye «Tienes un premio nuevo». Al cerrarlo, en su sitio queda «Ver mi vitrina», que recibe el foco. En Inicio, el mapa y los juegos se sigue abriendo solo. Si no se pulsa, el premio no se pierde: está en la vitrina.

## D-058 · Repaso diario con repetición espaciada

**Fecha:** 2026-12-21 · **Estado:** aceptada. Fase A de `docs/PLAN.md`.

**Contexto:** lo aprendido se olvida si no se repasa. Babbel, Duolingo y Speak repasan lo fallado o lo visto en intervalos crecientes; la app no lo hacía.

**Decisión:**
- **Qué entra, sin que el alumno haga nada:**
  - los retos fallados de cualquier ronda, también los de antes de existir el repaso;
  - las 8–10 palabras de la ficha de cada tema terminado;
  - las expresiones del cajón de Descifra.
- **Cuándo entra:** se sincroniza al abrir Inicio o el repaso.
- **Intervalos:** al acertar, vuelve a los 1, 3, 7, 16, 35 y 90 días. Al fallar, al día siguiente y desde el principio.
  - Una palabra o expresión cuenta como **aprendida** al acertarla en el repaso de 7 días (paso 4).
- **Cómo se repasa:** de 10 en 10, en `/repaso`.
  - **Retos:** las mismas opciones en otro orden, que cambia en cada repaso para no aprender la posición.
  - **Palabras:** «¿Qué significa?», con dos significados de la misma ficha como opciones falsas.
  - **Expresiones:** tarjeta. Se piensa, se mira el significado y se dice «La sabía» o «No la sabía».
- **Dónde se ve:**
  - **Inicio:** una tarjeta con lo pendiente.
  - **Menú:** el enlace «Repaso».
  - **Mi progreso:** «Vocabulario» con las aprendidas.
  - **Ficha del alumno:** aprendidas, pendientes de hoy y total.
- **Sin IA y sin copiar contenido:** `review_items` solo apunta al reto, a la palabra de la ficha o a la expresión. Lo escribe solo el servidor, y la corrección se hace allí con el mismo orden de opciones. Lo leen la persona y su tutor.
- **Fuera por ahora:** puntos y fichas del Arcade por repasar, y elegir cuántos repasar al día.

## D-059 · Un mapa más largo que se abre zona a zona

**Fecha:** 2026-12-21 · **Estado:** aceptada. Fase B de `docs/PLAN.md`. Cambia D-049.

**Contexto:** el mapa de Inicial tenía 22 paradas; el de A1–A2, 28; el de B1, 25, y el de B2, 24, unas pocas horas de práctica, y todas estaban abiertas desde el primer día. Sin un orden, el camino no guiaba, sobre todo a los peques.

**Decisión:**
- **Una sola ruta por nivel, más larga.** Inicial pasa de 5 a 10 zonas y de 22 a 45 paradas, A1–A2, de 28 a 50; B1, de 25 a 48, y B2 (que comparten B2 y C1–C2), de 24 a 47, todos de 5 a 10 zonas y con el castillo siempre al final. Las zonas nuevas son Puerto Ancla, Granja Muu, Ciudad Farol, Lago Espejo y Torre del Búho, cada una con su dibujo y su medalla.
- **Contenido nuevo de Inicial:**
  - 10 temas de Primaria con 8 retos y su ficha: en clase, comida, animales, ropa, tiempo, cuerpo, compras, transporte, emociones y fiestas;
  - 5 escenas con 4 retos cada una;
  - 4 audios de Listening;
  - 2 rondas de bromas;
  - 2 tareas de Writing.
- **Contenido nuevo de A1–A2** (2026-12-22), igual de repartido:
  - 10 temas de Secundaria con 8 retos y su ficha: experiencias (present perfect), viajes, tareas de casa, tiendas, profesiones, deportes, restaurante, ciudad, sentimientos y preguntas;
  - 5 escenas con 4 retos cada una: en el aeropuerto, en la cocina, en una tienda de deporte, en un restaurante y en una final de fútbol;
  - 4 audios de Listening: un mensaje de voz, dos diálogos y un anuncio;
  - 2 rondas de bromas (en casa y deporte);
  - 2 tareas de Writing (una postal y el trabajo de tus sueños).
- **Contenido nuevo de B1** (2026-12-22):
  - 10 temas con 8 retos y, por primera vez en B1, su ficha: viajes, trabajo y estudios, salud, medio ambiente, tecnología, relaciones, estilo indirecto, comparar y cuantificar, conectores, y question tags y preguntas indirectas;
  - 5 escenas con 4 retos cada una: una entrevista de trabajo, una tienda de móviles, el centro de salud, una limpieza de playa y un malentendido entre amigos;
  - 4 audios de Listening: una entrevista de radio, un mensaje de voz, una charla de clase y un diálogo;
  - 2 rondas de bromas (en el médico y tecnología);
  - 2 tareas de Writing de 80 a 120 palabras (un artículo y un relato).
- **Contenido nuevo de B2** (2026-12-22):
  - 10 temas con 8 retos y su ficha: trabajo y dinero, viajes y cultura, medios y noticias, ciencia y tecnología, bienestar, medio ambiente, palabras que van juntas, modales en pasado, have something done y relativos, y conectores formales;
  - 5 escenas con 4 retos cada una: pedir una subida de sueldo, un vídeo viral con una oferta trampa, demasiado trabajo, un tejado que gotea y una tarta desaparecida;
  - 4 audios de Listening: una entrevista sobre el sueño, una charla sobre bulos, un mensaje de voz del casero y un debate sobre el turismo;
  - 2 rondas de bromas (en la oficina y ciencia);
  - 2 tareas de Writing de 140 a 190 palabras (un correo formal de queja y un informe).
- **Fichas de los temas de examen** (2026-12-22): los 8 temas de examen de B1 y los 8 de B2 tienen ya su ficha, así que todos los temas tienen una. Las de B2 explican también cómo es cada parte del B2 First. En las palabras clave, las estructuras se escriben en inglés natural (enjoy doing, had done) y no con fórmulas (enjoy + -ing), porque el botón «Escuchar» las lee en voz alta.
- **Las zonas se abren en orden:**
  - la primera está abierta;
  - cada zona se abre al superar casi todas las paradas de la anterior, con la regla del 70 %: 3 de 4, 4 de 5, 4 de 6. Así una sola parada, como un Writing que un menor sin permiso de IA no puede hacer, no cierra el camino;
  - dentro de una zona abierta, las paradas se hacen en el orden que se quiera;
  - las paradas cerradas se ven con un candado, pero no son botones;
  - las actividades siguen abiertas desde su sección (Expresiones, Listening…): el mapa guía, no esconde contenido.
- **El castillo se conquista igual que se abre una zona.** Antes bastaba con el 80 % de todas las paradas; ahora hay que llegar al castillo. Da la copa y abre la prueba de nivel.
- **Los premios no cambian:** `medalla:<nivel>:<zona>` y `copa:<nivel>`. Lo ya ganado se queda.
- **Comprobaciones:**
  - todas las actividades del nivel están una sola vez en el mapa;
  - ninguna zona necesita un Writing para abrir la siguiente;
  - ningún reto repite una pregunta de otro;
  - los ejemplos de las fichas no dan las respuestas;
  - cada expresión de una escena se resalta en alguna de sus frases. Al añadir esta prueba salieron cinco que nunca se marcaban (dos expresiones en la misma frase, o una mayúscula) y se separaron las frases.
- **Sin datos nuevos:** no hay migración. El mapa sigue saliendo de los resultados que ya se guardan.

## D-060 · Navegación, logo y ancho de las pantallas

**Fecha:** 2026-12-21 · **Estado:** aceptada.

**Contexto:** algunas pantallas no tenían salida: una ronda de retos solo se dejaba con el menú, y a las actividades del mapa no había forma de volver desde ellas. En el móvil y en la tableta no se veía la marca, y varias páginas dejaban una columna vacía a la derecha.

**Decisión:**
- **Salidas:**
  - las escenas, los audios, las canciones, los juegos y las tareas de Writing llevan «Mapa» junto a la vuelta a su lista;
  - una ronda de retos lleva arriba «Mapa» y la vuelta a su sitio (los temas, la escena, la canción, la conversación o los juegos). La ronda queda a medias y se puede seguir después;
  - la conversación lleva «Todas las conversaciones».
- **Menú y logo:**
  - El menú sigue siendo vertical, a la izquierda en escritorio. Arriba lleva tu cuenta (avatar, usuario y tramo) y «Cerrar sesión»; Ayuda y Ajustes, al final. Se probó una cabecera con el menú en horizontal y se descartó.
  - Cuando no se ve el menú (tableta, móvil o menú escondido), arriba está el logo, que lleva a Inicio, a la izquierda, y el botón «Menú» a la derecha. El menú se abre por encima, por la derecha, junto al botón, sin repetir el logo; mientras está abierto, la página de detrás no se desplaza (un solo scroll).
  - En el móvil también está ese botón, porque la barra inferior solo lleva cinco atajos y sin él no se llegaba al Mapa, las canciones o los juegos.
  - La barra de arriba no se queda fija al bajar, para no tapar el reloj de práctica.
- **Ancho:** las páginas de una actividad y la ronda de retos ocupan todo el ancho disponible. Solo los párrafos sueltos, los formularios y el Arcade mantienen un ancho cómodo.
- **Lemon dice:** se quita la tarjeta lateral de los retos.
- **Menú en el móvil (2026-12-22):** ya no sale por la derecha: baja desde la barra de arriba, a todo el ancho y con su propio scroll, y el botón pasa a ser «Cerrar menú» con una X (en tableta también cambia el texto). Si la página estaba desplazada, sube a la barra al abrirlo y vuelve donde estaba al cerrarlo. Se cierra con el mismo botón, con Escape, tocando fuera, al elegir una sección o al salir con el tabulador; volver con el tabulador al botón no lo cierra.
- **Cabecera de escritorio (2026-12-22):** una barra arriba, a todo el ancho y fija al bajar, con el logo, una línea y el botón para esconder o mostrar el menú («Esconder el menú» / «Mostrar el menú»). El menú queda debajo, a la izquierda; abajo del todo van Ayuda, Ajustes, Administración, «Cerrar sesión» y tu ficha. El reloj de práctica se pega justo debajo de la barra. Con el menú escondido, la barra se queda y el contenido ocupa todo el ancho.

## D-061 · Unas 60 paradas por nivel, sin cerrar lo ya abierto

**Fecha:** 2026-12-22 · **Estado:** aceptada. Fase B de `docs/PLAN.md`. Amplía D-059.

**Contexto:** tras D-059 cada mapa tenía entre 45 y 50 paradas en 10 zonas, y el plan pedía unas 60. Las 10 zonas ya tienen su dibujo y su medalla, así que las paradas nuevas van dentro de ellas. Al añadirlas, una zona de 4 paradas pasa a pedir 4 en vez de 3 para abrir la siguiente, y a alguien que ya la tenía abierta se le podría volver a cerrar.

**Decisión:**
- **Seis paradas por zona:** cada zona llega a 6 paradas y pide 4 superadas (la regla del 70 % de D-059).
- **Una zona alcanzada no se cierra:** si alguien ya ha superado alguna parada de una zona, esa zona y las anteriores siguen abiertas, aunque las anteriores pidan ahora más paradas. Se calcula con los resultados que ya hay, sin guardar nada nuevo. Una parada superada desde su sección (Expresiones, Listening…) también cuenta: si ya la ha hecho, ya ha estado allí.
- **Inicial** pasa de 45 a 60 paradas:
  - 7 temas de Primaria con 8 retos y su ficha: los números, ¡en marcha! (verbos de acción), juguetes y juegos, los trabajos, en el campo, en la playa y la música;
  - 3 escenas con 4 retos cada una: la clase de música, en la playa y la cometa perdida;
  - 3 audios de Listening: el concierto del cole, un día de playa y los trabajos de mi familia;
  - 1 ronda de bromas (para reír) y 1 Writing (mi juguete favorito).
- **A1–A2** pasa de 50 a 60 paradas (2026-12-22):
  - 5 temas de Secundaria con 8 retos y su ficha: cómo es la gente, en el instituto, quedar y hacer planes, en la cocina y dar tu opinión;
  - 2 escenas con 4 retos cada una: el trabajo en grupo y el vecino nuevo;
  - 2 audios de Listening: una receta de tortitas y elegir película;
  - 1 ronda de bromas (en el insti).
- **B1** pasa de 48 a 60 paradas (2026-12-22):
  - 6 temas con 8 retos y su ficha: de compras, ocio y cultura, vivir en un piso, comer fuera, phrasal verbs y emociones;
  - 2 escenas con 4 retos cada una: entradas agotadas y la reunión del piso;
  - 2 audios de Listening: reservar mesa por teléfono y un mensaje sobre un piso nuevo;
  - 1 ronda de bromas (cosas de casa) y 1 Writing (la reseña de un sitio para comer).
- **B2** (también para C1–C2) pasa de 47 a 60 paradas (2026-12-22):
  - 7 temas con 8 retos y su ficha: frases hechas, educación, ciudad y sociedad, deporte y competición, libros, cine y arte, inversión y énfasis, y falsos amigos;
  - 2 escenas con 4 retos cada una: el club de lectura y el pitido final;
  - 2 audios de Listening: una visita guiada a un museo y una entrevista sobre voluntariado;
  - 1 ronda de bromas (con agallas) y 1 Writing de opinión (móviles en el instituto).
- **Resultado:** los cuatro mapas tienen 60 paradas, 6 por zona.
- **Comprobaciones:** las mismas de D-059, y una prueba nueva: con una sola parada superada en la tercera zona, las tres primeras están abiertas.

## D-062 · Misiones de conversación

**Fecha:** 2026-12-22 · **Estado:** aceptada. Fase C de `docs/PLAN.md`.

**Contexto:** en «Hablar con Lemon» el alumno elige un tema y charla, pero no tiene un objetivo claro ni sabe al final si lo ha hecho bien. El plan pedía misiones: Lemon propone una situación con objetivos concretos y, al terminar, dice cuáles se han cumplido y qué mejorar.

**Decisión:**
- **20 misiones fijas, 5 por nivel** (`src/lib/missions/content.ts`), escritas para la app. Cada una tiene una situación, el papel de Lemon y tres objetivos, en español para el alumno y en inglés para la IA. Por ejemplo, «Un helado, por favor» (Inicial), «En la cafetería» (A1–A2), «En el médico» (B1) y «Negociar el alquiler» (B2).
- **Dónde:** en «Hablar con Lemon», debajo del tema libre. Se ofrecen las del nivel del alumno (el mismo que el mapa) y, plegadas, las de los demás.
- **Durante la misión:** es una conversación normal, con el micrófono, la voz y «Explícamelo en español». Lemon hace su papel y, si el alumno se atasca, le da una pista dentro de la escena, sin hacer los objetivos por él. No se ofrece el repaso: el resultado ya lo hace.
- **Al terminar:** el alumno pulsa «Terminar la misión» cuando quiera, con al menos un mensaje. Con la IA, el modelo lee la conversación y devuelve, con formato fijo, qué objetivos se han cumplido, hasta tres fallos con su corrección y un resumen en español. Solo se aceptan correcciones de frases que el alumno escribió de verdad. En el modo demostración se buscan palabras clave en sus mensajes y se dice que es un resultado de ejemplo.
- **Qué se guarda:** qué misión es (`conversations.mission`), qué objetivos se cumplieron (`conversations.mission_done`) y el resultado como un mensaje más de Lemon (`messages.kind = 'mision'`). Una misión terminada queda cerrada: se puede repetir, en una conversación nueva, o elegir otra.
- **Límites:** terminar cuenta como una respuesta de Lemon en el límite diario y en el presupuesto.
- **Privacidad:** no se envía nada nuevo a OpenAI: la conversación ya iba con el permiso 3, y la misión son textos de la app. Sin ese permiso, los menores hacen las misiones en modo demostración.
- **Comprobaciones:** `e2e/misiones.spec.ts` prueba las dos formas (demostración e IA falsa): las pistas, el resultado, que no se corrige lo que el alumno no escribió, que no se envía el nombre de usuario y que no se puede escribir en una misión terminada. axe no da fallos a 360 y 1280 px.

## D-063 · Permiso 5: pronunciación

**Fecha:** 2026-12-22 · **Estado:** aceptada. Fase C de `docs/PLAN.md`. Versión `2026-12-v8` del consentimiento.

**Contexto:** el ejercicio de pronunciación envía la voz del alumno a Microsoft (Azure Speech) para darle una nota por palabra. Ningún permiso lo cubría: el 2 solo envía a Microsoft el texto de Lemon, y el 4 envía la voz a OpenAI, no a Microsoft.

**Decisión:**
- **Permiso 5 nuevo, opcional y sin marcar**, en la versión `2026-12-v8`. Solo para los menores de 14, igual que la voz natural: de 14 a 17 deciden ellos (LOPDGDD, art. 7) y Microsoft no exige el del tutor.
- **Sin él** el alumno no ve los ejercicios de pronunciación. Retirarlo tiene efecto inmediato.
- **Las cuentas con la v7 siguen valiendo:** sus permisos 1 a 4 tienen el mismo texto que en la v8. La ficha de la cuenta muestra el permiso 5 como «Sin permiso» hasta que el tutor lo dé.
- **Qué dice Microsoft** (comprobado el 2026-12-22): no guarda los datos de la evaluación de pronunciación; el audio se procesa en memoria. No dice si los usa para entrenar.
- **Migración:** `guardian_consents.purpose` admite `pronunciacion`. La función `canUsePronunciation` lo comprobará en el ejercicio.

## D-064 · Pronunciación con nota por palabra

**Fecha:** 2026-12-22 · **Estado:** aceptada. Fase C de `docs/PLAN.md`. Usa el permiso 5 (D-063).

**Contexto:** el plan pedía repetir una frase y recibir una nota por palabra. Azure Speech, que ya pone la voz natural, tiene una evaluación de pronunciación por su API REST de audio corto (comprobada el 2026-12-22).

**Decisión:**
- **16 grupos de 5 frases, 4 por nivel** (`src/lib/pronunciation/content.ts`), cada uno centrado en un sonido que cuesta a quien habla español: la h, b y v, la th, el pasado en -ed, vocales largas y cortas, la vocal débil, palabras que se unen, el acento que cambia el sentido… Cada grupo trae un truco en español.
- **Dónde:** «Pronunciación» en el menú lateral. Primero salen los grupos de su nivel.
- **Cómo:** el alumno escucha la frase con la voz del dispositivo, pulsa «Grabar», la dice y pulsa «Terminar» (15 segundos como mucho). Ve la nota de la frase, la precisión, la fluidez y la nota de cada palabra con su etiqueta («bien», «casi», «repítela», «no se oye»), nunca solo con color.
- **La grabación:** el navegador la graba en WAV de 16 kHz, el formato que pide Azure, y el servidor la reenvía con la frase de referencia y la descarta. El navegador solo manda qué frase es; el texto lo pone el servidor. Inglés británico (en-GB), como las voces de la app.
- **Qué se guarda:** de cada intento, la frase, los segundos y las notas (`pronunciation_attempts`). Se usa para la mejor nota de cada frase y para los límites.
- **Límites:** 5 minutos de grabación por persona y día, y 4 horas al mes para toda la app, por debajo de las 5 horas gratis de Azure.
- **Quién:** cuentas de 14 años o más y los menores de 14 con el permiso 5. Sin él, la página explica cómo pedirlo y el servidor rechaza la grabación.
- **Comprobaciones:** `e2e/pronunciacion.spec.ts`, con el micrófono simulado de Chromium y un Azure falso: a Azure solo llegan la frase y un WAV de 16 kHz, sin el nombre de usuario; una avería no guarda nada; sin voz se pide repetir; un menor sin permiso no puede.

## D-065 · Historias por niveles

**Fecha:** 2026-12-22 · **Estado:** aceptada. Fase D de `docs/PLAN.md`.

**Contexto:** el plan pedía historias cortas, de 3 a 5 minutos, con preguntas por el camino y voz natural. Listening ya tenía casi todo: contenido fijo en el servidor, voz por frase y guardado de aciertos.

**Decisión:**
- **8 historias, 2 por nivel** (`src/lib/stories/content.ts`), escritas para la app: un narrador y un personaje, de 13 a 16 frases y 4 preguntas de tres opciones cada una. Las de B2 usan estructuras de su nivel, como el condicional con inversión.
- **Dónde:** «Historias» en el menú lateral y en las misiones de Inicio. Primero salen las de su nivel.
- **Cómo:** la historia avanza frase a frase con «Continuar». Cada frase se lee en voz alta (se puede apagar), se puede volver a escuchar y tiene traducción opcional. Cuando toca una pregunta, «Continuar» desaparece hasta contestarla; «Comprobar» dice al momento si está bien y por qué. En el primer nivel la pregunta va también en español.
- **Corrección en el servidor:** al navegador no llegan ni la respuesta ni la explicación; cada pregunta se corrige con una acción y, al terminar, se corrige todo otra vez antes de guardar.
- **Guardado:** como un audio de Listening (`record_listening`), con el tema «Historia: …». Cuenta en «En listening» del progreso y, en un mismo día, cada historia solo suma puntos la primera vez. Sin tabla nueva ni migración.
- **Voz:** la misma ruta que Listening (`/api/voz/listening/[slug]/[pieza]`), que ahora también busca historias. El texto sale siempre del código.
- **Accesibilidad:** cada frase nueva se anuncia a los lectores de pantalla; el foco va a la pregunta, a su corrección y al final; el resultado se dice con texto («¡Bien!», «Casi»), no solo con color.
- **Comprobaciones:** `e2e/historias.spec.ts` comprueba que cada historia cuadra y no envía las soluciones, el recorrido completo de un niño con el guardado, y que sin «Leer en voz alta» no suena nada. axe no da fallos a 360 y 1280 px en la lista, el inicio, una pregunta, su corrección y el final.

## D-066 · Radio Acidev: más audios en Listening

**Fecha:** 2026-12-22 · **Estado:** aceptada. Fase D de `docs/PLAN.md`.

**Contexto:** el plan pedía más audios en Listening y una serie tipo «radio» con noticias inventadas y entrevistas cortas por nivel.

**Decisión:**
- **8 audios nuevos, 2 por nivel:** en cada nivel, unas noticias y una entrevista de «Radio Acidev». Las noticias son inventadas y lo dicen en la descripción; las entrevistas usan los personajes de la app.
- **Funcionan como cualquier audio de Listening** (D-045): cuatro preguntas, modo práctica o examen, voz natural y el mismo guardado. El tipo empieza por «Radio:» y el título por «Radio Acidev:», así se reconocen en la lista.
- **Fuera del mapa:** los mapas tienen 60 paradas (D-061) y no se alargan. La radio, como las historias (D-065), se abre desde su sección.
- **Comprobaciones:** `e2e/listening.spec.ts` comprueba que hay dos por nivel y abre y corrige todos los audios; `e2e/mapa.spec.ts` deja la radio fuera del mapa.

## D-067 · C1 y C2, dos niveles distintos

**Fecha:** 2026-12-22 · **Estado:** aceptada. Fase E de `docs/PLAN.md`, primer paso.

**Contexto:** el perfil tenía un solo nivel «Avanzado (C1–C2)», con el mismo contenido que B2. Para preparar contenido propio de C1 y de C2, primero hay que poder distinguirlos.

**Decisión:**
- **Dos niveles en el perfil:** «Avanzado (C1)» y «Dominio (C2)», en Ajustes, en la ficha del tutor y al empezar.
- **Migración `20270103090000_niveles_c1_c2.sql`:** quien tenía «C1–C2» pasa a C1, la opción prudente; puede cambiarlo en Ajustes o con el test. Lo mismo con los resultados antiguos del test.
- **Test de nivel:** dos preguntas más, de C2 (12 en total). Con 9 o 10 aciertos sugiere C1; con 11 o 12, C2. Sigue parando si alguien falla las dos de un nivel.
- **Lemon se adapta:** en C1 usa inglés natural, con *phrasal verbs*, colocaciones y registros; en C2 habla como con un nativo culto, con ironía, juegos de palabras y matices. Los temas sugeridos para practicar cambian en C1 y C2 (inversión, *cleft sentences*, colocaciones, registro…).
- **Hasta que tengan contenido propio,** C1 y C2 usan el mapa y las actividades de B2. La prueba del mapa de B2 no sube de C1 a C2: dice que es el nivel más alto que hay aquí.
- **Comprobaciones:** `e2e/perfil.spec.ts` comprueba que el test distingue C1 de C2; las pruebas del perfil y de la prueba de nivel pasan con 12 preguntas.

## D-068 · Contenido y mapa de C1

**Fecha:** 2026-12-22 · **Estado:** aceptada. Fase E de `docs/PLAN.md`. Sigue a D-067.

**Contexto:** C1 y C2 ya eran niveles distintos en el perfil, pero usaban el contenido de B2.

**Decisión:**
- **Nivel de contenido nuevo, «C1 o más»:** lo usan las cuentas de C1 y, hasta que tenga contenido propio, también las de C2. B2 pasa a llamarse solo «B2».
- **Un primer mapa de 5 zonas y 22 paradas** (pueblo, bosque, playa, montaña y castillo), como empezaron los demás niveles. Irá creciendo.
- **Contenido nuevo:**
  - **8 temas con ficha** en el grupo «Preparar el C1», como el Use of English del C1 Advanced: colocaciones, completar huecos, formar palabras, transformar frases, registro formal e informal, *phrasal verbs* avanzados, inversión y énfasis, y matices de significado.
  - **4 escenas** con 3 expresiones y 4 retos cada una: una reunión de trabajo, un menú degustación, una pelea entre compañeros de piso y un club de debate.
  - **4 audios** de Listening: una charla, un debate en un pódcast, una entrevista y un mensaje de voz.
  - **2 rondas de bromas** con ironía y juegos de palabras, y los juegos «Ordena la frase» y «Parejas» de C1.
  - **2 Writing** de 220 a 260 palabras, como en el examen: un ensayo y una propuesta.
  - **3 misiones** de conversación: una reclamación, un debate sobre la IA en clase y una entrevista para una beca.
  - **La prueba del mapa**, en dos versiones, y la «Copa de platino» al conquistar el castillo.
- **Subir de nivel:** al superar la prueba del mapa de C1, quien está en C1 puede pasar a C2. En C2 ya no hay nivel siguiente.
- **Lemon** corrige los Writing de C1 con hasta 6 mejoras y explica hasta 7 expresiones en Descifra.
- **Migración `20270104090000_mapa_c1.sql`:** la tabla de pruebas del mapa admite el nivel `c1`.
- **Comprobaciones:** ningún reto nuevo repite uno anterior; las pruebas de niveles, mapa, escenas, Listening, juegos, Writing, misiones y prueba del mapa pasan con C1; axe no da fallos a 360 y 1280 px en el mapa, una escena, un audio, un Writing, una ficha y las misiones.

## D-069 · Contenido de C2

**Fecha:** 2026-12-22 · **Estado:** aceptada. Fase E de `docs/PLAN.md`. Sigue a D-068.

**Contexto:** el mapa «C1 o más» solo tenía contenido de C1. Quien está en C2 necesita ironía, dobles sentidos y textos auténticos.

**Decisión:**
- **Mismo mapa, más largo:** C2 no tiene mapa propio. El mapa «C1 o más» pasa de 5 a 8 zonas y de 22 a 34 paradas. Las 3 zonas nuevas (puerto, ciudad y torre) van antes del castillo, así que el castillo y la prueba del mapa siguen al final.
- **Contenido nuevo:**
  - **6 temas con ficha** en el grupo «Preparar el C2»: ironía y *understatement*, dobles sentidos, modismos cultos, colocaciones, transformar frases (como la parte 4 del C2 Proficiency) y matices finos. A quien está en C2 le sale primero este grupo.
  - **2 escenas** con 3 expresiones y 4 retos cada una: una cena con invitados en la que nadie dice lo que piensa y la presentación de un libro con críticas veladas.
  - **2 audios:** un debate en un pódcast literario y unas noticias satíricas.
  - **2 rondas de bromas:** «Humor sutil» e «Ingenio».
  - **3 misiones** de conversación: un debate con ironía, otro sobre los clásicos y una negociación diplomática.
- **Textos auténticos en Descifra:** quien está en C1 o C2 puede cargar en el formulario uno de 6 fragmentos breves de obras de dominio público (Austen, Dickens, Wilde, Shakespeare y Jerome K. Jerome). El texto se copia en el formulario con la fuente «Un libro» y solo se envía a Lemon si el alumno pulsa «Explicar con Lemon», como cualquier otro texto. No cambia nada en la privacidad.
- **Sin migración:** el contenido usa el nivel `c1`, que la base de datos ya admite.
- **Comprobaciones:** ningún reto nuevo repite uno anterior y los ejemplos de las fichas no dan las respuestas; pasan las pruebas de niveles, mapa, escenas, Listening, juegos, misiones y Descifra, con una prueba nueva para los clásicos; axe no da fallos a 360 y 1280 px en el mapa, las 2 escenas, un audio, una ficha, una ronda de bromas, Descifra y las misiones.

## D-070 · Meta diaria, plan de la semana e informe para el tutor

**Fecha:** 2026-12-22 · **Estado:** aceptada. Fase F de `docs/PLAN.md`.

**Contexto:** el objetivo semanal cuenta días, pero no dice cuánto practicar cada día ni qué hacer. El tutor veía cifras del mes, pero no un resumen de la semana.

**Decisión:**
- **Meta diaria de minutos:** cada persona elige 5, 10 o 20 minutos en «Mi progreso». Por defecto, 10. Cuenta el tiempo del reloj de práctica, como la gráfica de minutos. Solo es una referencia: no da ni quita premios, logros ni rachas, que siguen dependiendo del objetivo semanal.
  - En Inicio, la tarjeta «Sigue tu camino» muestra «Hoy: X de N min», con una barra y lo que falta.
  - En «Mi progreso», una tarjeta con la meta y un formulario para cambiarla.
- **Plan de la semana sugerido:** una idea fija para cada día, con dos enlaces: lunes repaso y retos, martes escucha, miércoles expresiones, jueves habla, viernes juega, sábado escribe y domingo a tu aire. En Inicio sale la de hoy; en «Mi progreso», la semana entera con el día de hoy marcado. Es solo una propuesta.
- **Informe semanal para el tutor:** en la ficha de cada alumno, antes de «Progreso», con «Esta semana» y «La semana pasada» (de lunes a domingo, hora de Madrid):
  - minutos de práctica y la diferencia con la semana anterior;
  - días practicados y días con la meta diaria cumplida;
  - temas trabajados: rondas terminadas esa semana, con sus aciertos;
  - errores que se repiten: hasta 5 retos que ha vuelto a fallar en el repaso, con la respuesta correcta;
  - palabras y expresiones aprendidas esa semana en el repaso.
  
  Se calcula al abrir la ficha con datos que el tutor ya podía ver. No se guarda ni se envía por correo.
- **Migración `20270105090000_meta_diaria.sql`:** añade `profiles.daily_minutes` (5, 10 o 20; por defecto 10).
- **Recordatorios:** quedan para más adelante, como decía el plan. Necesitan notificaciones del navegador y un permiso propio.
- **Comprobaciones:** pruebas nuevas de la meta diaria y del informe; axe no da fallos a 360 y 1280 px en Inicio, «Mi progreso» y la ficha con el informe.
