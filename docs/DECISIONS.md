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
