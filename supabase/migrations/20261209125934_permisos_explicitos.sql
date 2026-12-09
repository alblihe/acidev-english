-- Permisos explícitos, sin depender de los privilegios por defecto del proyecto.
--
-- Los proyectos nuevos de Supabase pueden crearse sin «Grant API access to new
-- tables automatically». En ese caso las tablas nuevas no dan permisos a
-- service_role (la clave secreta) y el panel de administración no podría
-- crear ni editar cuentas. Ver docs/DECISIONS.md (D-017).

grant usage on schema public to anon, authenticated, service_role;

-- Servidor con la clave secreta: lectura y escritura completas.
grant select, insert, update, delete on table public.profiles to service_role;
grant select, insert, update, delete on table public.guardian_consents to service_role;
grant usage, select on sequence public.guardian_consents_id_seq to service_role;

-- Personas con sesión: solo lectura, filtrada por RLS (ya concedida; se repite
-- para que el estado final no dependa del orden de las migraciones).
grant select on table public.profiles to authenticated;
grant select on table public.guardian_consents to authenticated;

-- Sin sesión: nada.
revoke all on table public.profiles from anon;
revoke all on table public.guardian_consents from anon;
