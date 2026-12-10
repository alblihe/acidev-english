# Acidev English

App web para aprender inglés en familia. Se publicará en `english.acidev.dev`.

Estado: **fase 1 en curso** (cuentas y administración, sin IA). Ya funcionan el acceso, el cambio de contraseña y el panel de administración en `/admin`.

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

## Documentación

- [docs/ARRANQUE.md](docs/ARRANQUE.md): documento de arranque, con el alcance y las fases.
- [docs/DECISIONS.md](docs/DECISIONS.md): registro de decisiones.
- [docs/PRIVACIDAD.md](docs/PRIVACIDAD.md): datos que se guardan, consentimiento y quién ve qué.
- [docs/DESPLIEGUE.md](docs/DESPLIEGUE.md): guía para publicar la app con Supabase y Vercel.
- [design/figma/README.md](design/figma/README.md): dónde dejar el prototipo de Figma.
