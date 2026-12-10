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
- Cada alumno tiene un nombre de usuario. Por dentro, Supabase Auth guarda la cuenta como `<usuario>@cuentas.english.acidev.dev`.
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
- barra lateral en escritorio y barra inferior en móvil;
- la mascota Lemon y los textos en español.

**Se cambia para cumplir el documento de arranque:**
- **Acceso:**
  - el campo es «Usuario» (el administrador puede escribir su correo);
  - no hay «Recordarme», porque la sesión ya se mantiene;
  - «He olvidado mi contraseña» se sustituye por un texto que remite al administrador, porque los alumnos no tienen correo;
  - «tu centro» pasa a «quien administra la app».
- **Datos personales:** no se guardan nombres reales ni correos de alumnos, y los avatares no usan iniciales de nombres reales.
- **Contraseña temporal:** la escribe el administrador en un campo de contraseña. No se genera ni se muestra en pantalla.
- **Tipografía:** el prototipo carga DM Sans y Space Grotesk desde Google en cada visita. Aquí se usa Atkinson Hyperlegible para el texto, servida desde la app.
- **Temas:** el prototipo solo tiene tema oscuro. Hace falta también el claro y la opción de seguir al sistema.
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
- **Sin preferencia guardada:** se sigue al sistema con `prefers-color-scheme`.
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
- **Sin borrado de cuentas.** Los datos se conservan al desactivar. El borrado, que corresponde al derecho de supresión, queda pendiente, igual que el de los consentimientos.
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
- Hoy solo existe `demo`. Añadir un proveedor real es escribir otra implementación y registrarla allí, sin tocar las pantallas ni la base de datos.
- Las llamadas al proveedor se hacen solo en el servidor: en la ruta `POST /api/conversaciones/[id]/turno` y en la acción que empieza una conversación.
- La respuesta llega a trozos en formato NDJSON (una línea JSON por evento). No se usa el AI SDK de Vercel: un `ReadableStream` basta y no ata la app a ningún proveedor.
- Una respuesta solo se guarda cuando está completa. Si se corta, no queda a medias en la base de datos y la pantalla ofrece «Reintentar».
- **Proveedor real, pendiente de elegir** entre Anthropic y OpenAI. Lo comprobado el 2026-12-09 en su documentación oficial está en [PRIVACIDAD.md](PRIVACIDAD.md).

## D-019 · Qué se envía al tutor y quién lee las conversaciones

**Fecha:** 2026-12-09 · **Estado:** propuesta, pendiente de confirmar por el responsable

- Al proveedor solo se le envían el tema, el tramo de edad y los últimos 40 mensajes. Nunca el nombre de usuario ni ningún otro dato de la cuenta.
- Las pantallas de conversación recuerdan que no se compartan datos personales con Lemon.
- **El administrador no lee las conversaciones**, ni las de los menores. Solo ve las cifras de uso (`ai_usage`). Así lo imponen las reglas RLS y lo comprueba `test:rls`.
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

**Fecha:** 2026-12-09 · **Estado:** aceptada; las cifras quedan pendientes de confirmar

- Cada respuesta de Lemon deja una fila en `ai_usage` (proveedor, modelo, tokens y coste), sin contenido.
- **Límite diario por persona:** `AI_DAILY_REPLY_LIMIT`, 40 por defecto, contado en hora de Madrid. Al llegar al límite sale un aviso amable y el mensaje vuelve al cuadro de texto; no se pierde.
- **Presupuesto mensual de toda la app:** `AI_MONTHLY_BUDGET_USD`. Solo se aplica a proveedores reales. Si vale 0 o falta, un proveedor real no responde hasta que se fije uno.
- Los límites se comprueban antes de guardar el mensaje del alumno.
- **Repaso opcional:** se ofrece a los 10 mensajes del alumno. «Más tarde» lo pospone 5 mensajes y «Seguir sin repasar» lo desactiva en esa conversación.
