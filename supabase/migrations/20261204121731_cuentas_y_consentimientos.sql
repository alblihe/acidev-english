-- Fase 1: cuentas, roles y consentimiento del tutor.
-- Ver docs/DECISIONS.md (D-003, D-006, D-007) y docs/PRIVACIDAD.md.

-- ---------------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------------

create type public.app_role as enum ('admin', 'alumno');

-- Tramo de edad, nunca la fecha de nacimiento. Los dos primeros son menores
-- de 14 años y necesitan el consentimiento del tutor (LOPDGDD, art. 7).
create type public.age_band as enum ('6_9', '10_13', '14_17', '18_mas');

-- ---------------------------------------------------------------------------
-- Perfiles: una fila por cuenta de Supabase Auth
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  -- Nombre de usuario sin nombre real. Solo minúsculas, números y "_".
  username text not null unique
    check (username ~ '^[a-z0-9_]{3,20}$'),
  role public.app_role not null default 'alumno',
  age_band public.age_band,
  active boolean not null default true,
  must_change_password boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Todo alumno tiene tramo de edad. El administrador es adulto.
  constraint profiles_alumno_age_band check (role = 'admin' or age_band is not null)
);

comment on table public.profiles is
  'Datos mínimos de cada cuenta: sin nombre real, sin fecha de nacimiento, sin foto.';

-- ---------------------------------------------------------------------------
-- Consentimiento del tutor para menores de 14 años
-- ---------------------------------------------------------------------------

create table public.guardian_consents (
  id bigint generated always as identity primary key,
  student_id uuid not null references public.profiles (id) on delete cascade,
  -- Cuenta del administrador que da el consentimiento como tutor.
  granted_by uuid not null references public.profiles (id),
  -- Versión del texto aceptado (ver docs/PRIVACIDAD.md).
  consent_text_version text not null,
  granted_at timestamptz not null default now(),
  revoked_at timestamptz
);

create index guardian_consents_student_id_idx on public.guardian_consents (student_id);

comment on table public.guardian_consents is
  'Registro del consentimiento de madre, padre o tutor (LOPDGDD, art. 7).';

-- ---------------------------------------------------------------------------
-- updated_at automático
-- ---------------------------------------------------------------------------

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Funciones de autorización, en un esquema que la API no expone
-- ---------------------------------------------------------------------------

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- ¿La persona que hace la consulta es un administrador activo?
-- security definer: lee profiles sin depender de sus propias reglas RLS.
create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
      and active
  );
$$;

revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

-- ---------------------------------------------------------------------------
-- RLS: activado en todas las tablas
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.guardian_consents enable row level security;

-- Los visitantes sin sesión no tocan ninguna tabla.
revoke all on public.profiles from anon;
revoke all on public.guardian_consents from anon;

-- Con sesión solo se lee. Las escrituras las hace el servidor con la clave
-- secreta tras comprobar que quien pide el cambio es administrador.
revoke all on public.profiles from authenticated;
revoke all on public.guardian_consents from authenticated;
grant select on public.profiles to authenticated;
grant select on public.guardian_consents to authenticated;

-- Cada persona ve su propio perfil; el administrador ve todos.
create policy "profiles: ver el propio o ser admin"
on public.profiles
for select
to authenticated
using (id = (select auth.uid()) or (select private.is_admin()));

-- Los consentimientos solo los ve el administrador.
create policy "guardian_consents: solo admin"
on public.guardian_consents
for select
to authenticated
using ((select private.is_admin()));

-- ---------------------------------------------------------------------------
-- Alta atómica de perfil y consentimiento (solo desde el servidor)
-- ---------------------------------------------------------------------------

create function public.admin_create_profile(
  p_user_id uuid,
  p_username text,
  p_role public.app_role,
  p_age_band public.age_band,
  p_granted_by uuid,
  p_consent_text_version text
)
returns void
language plpgsql
set search_path = ''
as $$
begin
  insert into public.profiles (id, username, role, age_band)
  values (p_user_id, p_username, p_role, p_age_band);

  if p_age_band in ('6_9', '10_13') then
    if p_granted_by is null or p_consent_text_version is null then
      raise exception 'Un menor de 14 años necesita el consentimiento del tutor'
        using errcode = 'check_violation';
    end if;

    insert into public.guardian_consents (student_id, granted_by, consent_text_version)
    values (p_user_id, p_granted_by, p_consent_text_version);
  end if;
end;
$$;

revoke all on function public.admin_create_profile(uuid, text, public.app_role, public.age_band, uuid, text)
  from public, anon, authenticated;
grant execute on function public.admin_create_profile(uuid, text, public.app_role, public.age_band, uuid, text)
  to service_role;
