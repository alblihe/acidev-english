# Acidev English: documento de arranque

Actúa como desarrollador full stack senior. Este repositorio es nuevo y está dedicado solo a **Acidev English**, una app web para aprender inglés. No forma parte del repositorio de Acidev: comparte con él la marca y el dominio, no el código ni sus reglas técnicas.

Lee este documento entero antes de empezar. Después, resume el plan de la fase 1 y espera a que lo confirme antes de instalar nada.

## Decisiones ya tomadas

- **Proyecto aparte.** Repositorio, despliegue y base de datos propios. Se publicará en `english.acidev.dev` y se enlazará desde Acilabs, en `acidev.dev/labs/`.
- **Usuarios:** de momento, la familia. **Incluye menores de 14 años.** El administrador es la persona responsable del proyecto.
- **Tecnología:**
  - Next.js con TypeScript.
  - Supabase: PostgreSQL, autenticación y seguridad por filas (RLS).
  - Alojamiento en Vercel.
- **Autenticación:** con Supabase Auth, nunca programada a mano.
  - No hay registro público: solo el administrador crea, edita, desactiva y restablece cuentas.
  - Se pide cambiar la contraseña en el primer acceso.
  - Roles separados de administrador y alumno.
  - Las contraseñas nunca se guardan, muestran ni consultan en texto plano.
- **IA y voz:**
  - Solo en el servidor, detrás de un módulo propio que se pueda cambiar de proveedor.
  - Claves en variables de entorno y un `.env.example` sin secretos.
  - Mientras no haya claves, un modo de demostración visible como tal, que nunca se presente como integración real.
  - Límites de uso por persona desde el principio.
  - Antes de integrar una API, consulta su documentación oficial actual.
- **Cloudflare Access no se usa aquí.** Protege las herramientas de Acilabs, pero exige un correo por persona y no tiene contraseñas, nombres de usuario, roles ni progreso.

## Datos de menores (prioritario)

- En España, tratar datos de menores de 14 años requiere el consentimiento de madre, padre o tutor (LOPDGDD, artículo 7).
  - Al ser un uso familiar, lo da el propio administrador como tutor.
  - Hay que documentarlo y preverlo si algún día la usan otras familias.
- **Datos mínimos:**
  - tramo de edad, nunca la fecha de nacimiento;
  - nombre de usuario sin nombre real;
  - sin foto.
- **Los menores no necesitan correo.** Supabase Auth trabaja con correo o teléfono. Propón cómo dar a los menores un acceso con nombre de usuario y contraseña, comprobándolo en su documentación actual, y explica la decisión antes de aplicarla.
- **Proveedor de IA y voz:**
  - que no use las conversaciones para entrenar ni las guarde más de lo necesario;
  - indica dónde las procesa y su política de retención.
  - La voz de un menor es un dato especialmente delicado: decide con cuidado si se envía audio o se transcribe en el navegador.
- **Acceso a los datos:** cada alumno ve solo lo suyo y el administrador, solo lo necesario para las estadísticas.

## Producto

App adaptable a ordenador y móvil para niños, adolescentes y adultos. La interfaz está en español; el aprendizaje mezcla inglés con explicaciones en español según el nivel.

- **Inicio:** «¿Qué quieres aprender hoy?», con un tema libre o una actividad.
- **Perfil inicial:**
  - tramo de edad;
  - nivel: principiante absoluto, A1–A2, B1, B2 y C1–C2;
  - objetivos;
  - cantidad de ayuda en español.
- **Conversación con un tutor, por texto y voz:**
  - corrige con tacto y explica en español cuando hace falta;
  - guarda el historial y permite continuar una conversación con su contexto;
  - en conversaciones largas, ofrece un repaso opcional: hacerlo ahora, posponerlo o seguir.
- **Ejercicios breves** sobre lo practicado, con resultados guardados.
- **Secciones:**
  - **Canciones:** el usuario aporta un fragmento breve; nunca se buscan ni muestran letras completas protegidas.
  - **Juegos:** bromas y juegos de palabras explicados.
  - **Expresiones:** diálogos originales inspirados en situaciones de cine o series, sin reproducir diálogos protegidos ni imitar voces de actores.
- **Progreso:** rachas, puntos, objetivos y logros, sin castigar por faltar un día.
- **Panel del administrador:**
  - estadísticas por usuario y periodo, con gráficos comprensibles: conexiones, tiempo medio por sesión, sesiones, avances, actividades y resultados;
  - define por escrito cómo se calcula cada métrica.

## Identidad y accesibilidad

- **Estética:** pixel art de juego RPG, con la mascota de Acidev, un limón pequeño con gafas.
  - Fondo azul marino o carbón con acentos verde lima, cian y naranja.
  - Detalles pixelados en iconos, bordes y recompensas.
  - Textos en una tipografía muy legible.
  - La fuente Kits Round de la marca no se puede distribuir: no la incluyas.
- **Interfaz:** clara y cómoda también para adultos, sin saturar de brillos ni animaciones.
- **Estados:** carga, error, vacío y confirmación, más la navegación en móvil.
- **Accesibilidad:**
  - WCAG 2.2 AA;
  - teclado y foco visible;
  - zoom al 200 %;
  - sin desplazamiento horizontal;
  - `prefers-reduced-motion`;
  - tema claro, oscuro y sistema.
- **Textos:** en español, reales y breves; nunca lorem ipsum.
- **Diseño de referencia:** hay un prototipo en Figma Make. Si no puedes abrirlo, pide capturas o una exportación y no inventes el diseño.

## Fases

Cada fase debe dejar la app ejecutable y utilizable. **Estado el 2026-12-18:** las fases 1 a 5 están hechas y publicadas. De la 6 está el panel de uso (D-022) y el resumen de cada alumno en su ficha; faltan las estadísticas por periodo con gráficos. Lo que se ha añadido por el camino (mapa, Listening, Writing, Descifra, premios y prueba de nivel) está en `docs/DECISIONS.md`.

1. **Cuentas y administración, sin IA.**
   - Proyecto Next.js con TypeScript y Supabase.
   - Inicio de sesión con roles y cambio de contraseña en el primer acceso.
   - Panel para crear, editar, desactivar y restablecer cuentas.
   - Acceso de menores sin correo y RLS en todas las tablas.
   - Despliegue en Vercel.
2. **Conversación por texto con el tutor**, con historial, opción de continuar, modo de demostración sin claves y límites de uso.
3. **Perfil, ejercicios y progreso.** Incluye un pequeño **test de nivel al empezar**, para valorar a cada alumno y que Lemon se adapte a su nivel (pedido el 2026-12-11).
4. **Voz.**
5. **Canciones, juegos y expresiones.**
6. **Estadísticas del administrador**, con la definición de cada métrica.

## Pendiente de decidir

- **Presupuesto mensual** para IA y voz, que fija los límites de uso.
- **Proveedores** de IA y voz, según privacidad, idioma y coste.
- **Capturas o exportación** del prototipo de Figma.

## Forma de trabajar

- Pasos pequeños; explica las decisiones de arquitectura y las dependencias antes de aplicarlas.
- Mantén un registro de decisiones en el repositorio, por ejemplo `docs/DECISIONS.md`.
- No añadas botones que parezcan funcionar si no hacen nada.
- Los datos ficticios solo sirven para la demostración y deben distinguirse de los reales.
- Comprueba lo que entregues en un navegador real antes de darlo por bueno.
- Al terminar cada fase, resume:
  - qué se ha hecho y qué archivos importantes han cambiado;
  - cómo ejecutar la app y qué variables de entorno configurar;
  - qué sigue dependiendo de servicios externos.
