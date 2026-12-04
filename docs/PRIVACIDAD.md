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

## Datos que se guardan (fase 1)

| Dato | Dónde | Por qué |
|---|---|---|
| Nombre de usuario (sin nombre real) | `profiles.username` | Entrar en la app |
| Correo interno `<usuario>@cuentas.english.acidev.dev` | Supabase Auth | Supabase exige un correo o un teléfono. No existe ni se muestra (D-003) |
| Hash de la contraseña | Supabase Auth | Entrar. La contraseña en claro nunca se guarda, muestra ni consulta |
| Tramo de edad | `profiles.age_band` | Adaptar el contenido y saber si hace falta consentimiento |
| Rol, estado y aviso de cambio de contraseña | `profiles` | Administrar la cuenta |
| Consentimiento del tutor | `guardian_consents` | Cumplir el art. 7 de la LOPDGDD |

**No se guardan:**
- fecha de nacimiento;
- nombre real;
- foto;
- correo ni teléfono de los alumnos.

## Quién ve qué

- **Cada alumno:** solo su propio perfil.
- **El administrador:** todos los perfiles y los consentimientos. En fases posteriores verá solo lo necesario para las estadísticas, no el contenido de las conversaciones.
- **Sin sesión:** nada.
- Las reglas están en la base de datos (RLS) y se comprueban con `npm run test:rls`.

## Pendiente para fases posteriores

- **Derecho de supresión:** borrar una cuenta y sus datos a petición del tutor. Hoy solo se puede desactivar, y los datos se conservan.

- **Proveedor de IA y voz:**
  - que no use las conversaciones para entrenar;
  - dónde procesa los datos;
  - cuánto tiempo los retiene.
- **Voz de menores:** decidir si se envía audio o se transcribe en el navegador.
- **Retención:** cuánto tiempo se guardan las conversaciones y cómo se borran.
