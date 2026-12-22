# Guía de despliegue

Cómo publicar Acidev English en `https://english.acidev.dev` con Supabase y Vercel.

- **Tiempo:** unos 45 minutos la primera vez.
- **Coste:** 0 € con los planes gratuitos de Supabase (Free) y Vercel (Hobby).
- **Comprobado** contra la documentación oficial el 4 de diciembre de 2026. Los menús de los paneles cambian a menudo: si un nombre no coincide exactamente, busca el más parecido.

## Estado actual (18 de diciembre de 2026)

- [x] Supabase de producción en Frankfurt, con las 33 migraciones aplicadas (la última, `20270102090000_pronunciacion.sql`) y los permisos verificados.
- [x] Vercel desplegado desde `main` en https://acidev-english.vercel.app, con las variables solo en Production.
- [x] Cuenta de administrador de producción creada y probada.
- [x] Recurso de Azure Speech creado en Germany West Central, plan F0, y probado en local.
- [x] Variables de Azure en Vercel, solo en Production. La voz natural funciona en la web.
- [x] OpenAI conectado y probado en local con una clave real (D-030).
- [x] OpenAI en producción: clave `vercel` propia (Service account, límite estricto de 10 $, caduca a los 180 días, hacia el 9 de junio de 2027) y variables solo en Production. Lemon responde con la IA en la web.
- [x] Permiso 3 dado a los tres menores de producción (versión 2026-12-v3).
- [x] Micrófono probado en local con una clave real (D-031).
- [x] Clave `vercel` en *Restricted*: *Responses* en *Write* y *Audio* en *Request*. Micrófono probado en la web.
- [ ] **Permiso 4** en las fichas de los menores de producción que vayan a usar el micrófono.
- [ ] **Permiso 3 con el texto v7** para los menores de producción. Con la v7, Lemon usa su nivel y sus objetivos (D-032), prepara retos (D-035), corrige sus textos de Writing (D-046) y les explica textos en Descifra (D-052). Mientras tanto, esas partes funcionan en modo de ejemplo.
- [x] Perfil inicial y test de nivel publicados: los alumnos lo completan la próxima vez que entren.
- [x] CNAME `english` → `1303cde3259e8cdb.vercel-dns-017.com` en Cloudflare, en «Solo DNS». Vercel da el dominio por válido y `https://english.acidev.dev` responde con certificado.
- [x] Site URL de Supabase en `https://english.acidev.dev`. No hacen falta *Redirect URLs*: la app no usa enlaces por correo ni inicio de sesión con otros servicios.

## Antes de empezar

Necesitas:

- [ ] Una cuenta en [supabase.com](https://supabase.com) y otra en [vercel.com](https://vercel.com). Puedes entrar en las dos con tu cuenta de GitHub.
- [ ] Acceso a la configuración DNS de `acidev.dev`.
- [ ] Un gestor de contraseñas para guardar la contraseña de la base de datos y las claves.
- [ ] El repositorio actualizado en local (`git pull`) y Docker en marcha. Docker no hace falta para desplegar, pero sí para seguir desarrollando.

**Secretos.** La clave secreta de Supabase (`sb_secret_…`) y la contraseña de la base de datos dan acceso total a los datos, incluidos los de menores:

- nunca van en git, en capturas ni en mensajes;
- solo se guardan en Vercel, en tu gestor de contraseñas y, de forma temporal, en `.env.production.local`, que git ignora.

---

## 1. Crear el proyecto de Supabase

1. En el panel de Supabase, pulsa **New project**.
2. Rellena:
   - **Name:** `acidev-english`.
   - **Database password:** genera una larga y **guárdala en tu gestor**. La necesitarás en el paso 4.
   - **Region:** **Central EU (Frankfurt)**, `eu-central-1`. Elige una región concreta, no «Europe» a secas: la región general puede acabar en Londres o en Zúrich, que están fuera de la UE. **La región no se puede cambiar después.**
3. Espera a que el proyecto esté listo (un par de minutos).
4. Apunta la **referencia del proyecto**: el código de la URL del panel, `https://supabase.com/dashboard/project/<referencia>`.

> **Plan gratuito:** Supabase puede pausar los proyectos gratuitos que llevan días sin actividad. Si la app deja de responder después de unas vacaciones, entra en el panel y reanuda el proyecto. Consulta las condiciones actuales en su página de precios.

## 2. Ajustes de autenticación (en el panel)

Estos ajustes están en `supabase/config.jsonc` para el entorno local, pero **en producción se hacen a mano**. No uses `supabase config push`: subiría también valores pensados solo para local.

En **Authentication**:

- [ ] **Desactivar el registro público.** En la configuración de inicio de sesión (*Sign In / Providers*), desactiva **Allow new users to sign up**. Las cuentas solo las crea el administrador.
- [ ] **Proveedor Email activado.** Las cuentas usan correos internos (D-003). La opción *Confirm email* da igual: las cuentas se crean ya confirmadas.
- [ ] **Política de contraseñas.** En los ajustes de contraseña:
  - **Minimum password length:** `10`.
  - **Password requirements:** *Letters and digits*.
- [ ] **Acceso anónimo desactivado.** Viene desactivado por defecto: compruébalo.
- [ ] **Site URL.** En *URL Configuration*, `https://english.acidev.dev`. Hasta que el dominio funcione (paso 7) puedes dejar la de Vercel.

## 3. Claves de la API

1. Abre **Settings → API Keys**.
2. Si no hay clave publicable (`sb_publishable_…`) o secreta (`sb_secret_…`), créalas desde esa misma pantalla.
3. Ten a mano:
   - **Project URL** (`https://<referencia>.supabase.co`);
   - **clave publicable**;
   - **clave secreta**.

No uses las claves antiguas `anon` y `service_role`: Supabase las retira a principios de 2027 (D-004).

## 4. Crear las tablas en producción (migraciones)

En una terminal, desde la carpeta del proyecto:

```bash
npx supabase login
npx supabase link --project-ref <referencia>
npx supabase db push --remote --dry-run
npx supabase db push --remote
```

1. **`login`** abre el navegador para autorizar la CLI.
2. **`link`** pide la contraseña de la base de datos del paso 1.
3. **`--dry-run`** solo enseña qué haría. Tienen que salir las dos migraciones de `supabase/migrations/`.
4. **`db push --remote`** las aplica. Pide confirmación: responde que sí.

Comprueba en el panel, en **Table Editor**:

- [ ] Existen `profiles` y `guardian_consents`.
- [ ] Las dos tienen **RLS enabled**.

Si prefieres que lo haga yo: ejecuta tú `npx supabase login`, que necesita tu navegador. Después puedo lanzar el resto, y tú escribes la contraseña cuando la pida.

## 5. Crear el proyecto en Vercel

1. En Vercel, **Add New → Project** e importa el repositorio `alblihe/acidev-english`.
2. **Framework:** Next.js. Lo detecta solo; no cambies los comandos de compilación.
3. **Environment Variables:** añade estas cuatro, solo en el entorno **Production**:

   | Variable | Valor | Nota |
   |---|---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://<referencia>.supabase.co` | |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_…` | |
   | `SUPABASE_SECRET_KEY` | `sb_secret_…` | Márcala como **Sensitive** |
   | `ACCOUNT_EMAIL_DOMAIN` | `cuentas.english.acidev.dev` | Igual que en local |

   Variables del tutor. Sin ellas, la app funciona en modo demostración:

   | Variable | Valor por defecto | Nota |
   |---|---|---|
   | `AI_PROVIDER` | `openai` | `demo` o vacío: sin IA (D-030) |
   | `OPENAI_API_KEY` | Clave del proyecto de OpenAI | Secreta: marcar como *Sensitive* |
   | `AI_MONTHLY_BUDGET_USD` | `8` | Por debajo del límite de la clave (10 $). Sin presupuesto, la IA no responde |
   | `OPENAI_MODEL` | Vacío (`gpt-6-luna`) | Opcional |

   Y dos para la voz natural. Sin ellas, se usan las voces del dispositivo:

   | Variable | Valor | Nota |
   |---|---|---|
   | `AZURE_SPEECH_KEY` | Clave del recurso de Azure Speech, plan F0 | Secreta: marcar como *Sensitive* |
   | `AZURE_SPEECH_REGION` | `germanywestcentral` (Fráncfort) | Solo regiones de la UE (D-025) |

4. Pulsa **Deploy**.

**Notas:**

- **Región:** `vercel.json` fija `fra1` (Frankfurt), así que las funciones se ejecutan en la UE y cerca de la base de datos. Compruébalo en **Settings → Functions**. Sin ese archivo, Vercel usaría Washington.
- **Cambios en las variables:** solo se aplican en el siguiente despliegue. Si cambias una, ve a **Deployments → Redeploy**.
- **Despliegues de vista previa:** sin variables en *Preview*, los despliegues de otras ramas fallan al compilar. Es intencionado, para que ninguna vista previa use la base de datos real. Trabajamos sobre `main`.

Cuando termine, abre la URL `https://<proyecto>.vercel.app`:

- [ ] Carga la pantalla de acceso «Entra en tu cuenta».

## 6. Crear tu cuenta de administrador en producción

1. Crea en la carpeta del proyecto un archivo `.env.production.local`, que git ignora, con los mismos cuatro valores de producción:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://<referencia>.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   SUPABASE_SECRET_KEY=sb_secret_...
   ACCOUNT_EMAIL_DOMAIN=cuentas.english.acidev.dev
   ```

2. Ejecuta, con tu correo real:

   ```bash
   node --env-file=.env.production.local scripts/crear-admin.mjs --email tu@correo.es --usuario admin
   ```

   Pide la contraseña dos veces, sin mostrarla.

3. **Borra `.env.production.local`** al terminar. La clave secreta ya está en Vercel y en tu gestor.

**Atención:** `npm run test:rls` y `npm run test:e2e` se niegan a ejecutarse contra producción, porque crean y borran cuentas. Las pruebas se hacen siempre en local.

## 7. Conectar `english.acidev.dev`

1. En Vercel: **Settings → Domains → Add** y escribe `english.acidev.dev`.
2. Vercel muestra el registro DNS que hay que crear: un **CNAME** con un valor propio del proyecto, del estilo `xxxxxxxx.vercel-dns-017.com`. **Copia el valor exacto que muestre**; no uses un valor genérico.
3. En tu proveedor DNS de `acidev.dev`, crea:

   | Tipo | Nombre | Valor |
   |---|---|---|
   | CNAME | `english` | el valor que da Vercel |

4. **Si el DNS está en Cloudflare:** pon ese registro en **DNS only** (nube gris), no en *Proxied* (nube naranja). Es lo que recomienda Vercel: con el proxy de Cloudflare delante se pierden protecciones de Vercel, y una configuración SSL incorrecta puede provocar redirecciones en bucle.
5. **Sin correo:** no crees registros MX para `cuentas.english.acidev.dev`. Ese subdominio no debe recibir correo (D-003).
6. Espera a que Vercel marque el dominio como **Valid Configuration** y emita el certificado. Suelen ser minutos; con DNS lentos, hasta unas horas.
7. **Supabase:** vuelve a **Authentication → URL Configuration** y deja **Site URL** en `https://english.acidev.dev`.

## 8. Comprobaciones finales

En `https://english.acidev.dev`, desde el móvil y desde el ordenador:

- [ ] Carga con el candado de HTTPS y sin avisos.
- [ ] Sin sesión, la raíz lleva a la pantalla de acceso.
- [ ] Entras con tu correo y tu contraseña, y ves «Panel de administración».
- [ ] Creas una cuenta de prueba de 14 a 17 años con una contraseña temporal.
- [ ] En una ventana privada, entras con esa cuenta y la app te obliga a cambiar la contraseña.
- [ ] Desde el panel, desactivas la cuenta de prueba y ya no puede entrar.
- [ ] El tema claro, oscuro y sistema funciona y se recuerda al recargar.

Cuando todo esté bien, crea las cuentas reales de la familia. Recuerda que el consentimiento del tutor es obligatorio para menores de 14 años.

La cuenta de prueba no se puede borrar desde el panel (D-015). Déjala desactivada o bórrala en Supabase, en **Authentication → Users**.

---

## Después del primer despliegue

- **Cambios de código:** cada `git push` a `main` despliega solo en Vercel.
- **Cambios en la base de datos:** sube las migraciones nuevas **antes** del código que las necesita:

  ```bash
  npx supabase db push --remote --dry-run
  npx supabase db push --remote
  git push
  ```

- **Volver atrás:** en Vercel, **Deployments → (versión anterior) → Promote to Production**. Las migraciones no se deshacen solas: si una falla, me avisas y preparamos una que corrija.
- **Comprobar después de publicar:** que el despliegue de Vercel termina bien y que `/acceso` responde con 200 en los dos dominios. Con una tabla nueva, que tiene RLS activo y que `anon` no puede leerla.
- **Renovar la clave `vercel` de OpenAI** antes del 9 de junio de 2027, cuando caduca.
- **Enlace desde Acilabs** (`acidev.dev/labs/`): se añade en el otro repositorio cuando el dominio funcione.

## Problemas frecuentes

| Síntoma | Causa probable | Qué hacer |
|---|---|---|
| La compilación falla con «Falta la variable de entorno…» | Falta alguna variable en Vercel o no está en *Production* | Añádela y pulsa **Redeploy** |
| «El usuario o la contraseña no son correctos» con datos buenos | `ACCOUNT_EMAIL_DOMAIN` distinto del que se usó al crear la cuenta | Pon el mismo valor en Vercel y en `.env.production.local` |
| El dominio no se verifica | CNAME mal copiado o registros duplicados para `english` | Revisa que solo haya un registro para `english` y que coincida con el de Vercel |
| Redirecciones en bucle o error de certificado | Cloudflare en modo *Proxied* | Ponlo en **DNS only** |
| `db push` pide contraseña y falla | Contraseña de la base de datos incorrecta | Restablécela en Supabase, en **Settings → Database** |
| La app no responde tras unos días sin uso | Proyecto gratuito de Supabase pausado | Reanúdalo en el panel de Supabase |
