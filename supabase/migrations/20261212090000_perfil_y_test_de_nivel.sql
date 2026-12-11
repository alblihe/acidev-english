-- Fase 3.1 y 3.2: perfil de aprendizaje y test de nivel (D-032).

-- ---------------------------------------------------------------------------
-- Perfil de aprendizaje, en la misma fila del perfil
-- ---------------------------------------------------------------------------

alter table public.profiles
  -- Nivel de inglés: principiante absoluto, A1-A2, B1, B2 y C1-C2.
  add column english_level text
    check (english_level in ('inicial', 'a1_a2', 'b1', 'b2', 'c1_c2')),
  -- Quién lo fijó la última vez: el alumno, el test o el administrador.
  add column english_level_source text
    check (english_level_source in ('alumno', 'test', 'admin')),
  add column learning_goals text[] not null default '{}'
    check (learning_goals <@ array['conversacion', 'viajes', 'estudios', 'series', 'pronunciacion', 'vocabulario']),
  -- Cuánto español quiere en las explicaciones.
  add column spanish_help text not null default 'cuando_lo_necesite'
    check (spanish_help in ('casi_nada', 'cuando_lo_necesite', 'bastante')),
  -- Null: todavía no ha completado el perfil inicial.
  add column onboarded_at timestamptz;

comment on column public.profiles.learning_goals is
  'Objetivos de aprendizaje elegidos por el alumno. Sin texto libre.';

-- ---------------------------------------------------------------------------
-- Resultados del test de nivel: solo cifras, sin las respuestas
-- ---------------------------------------------------------------------------

create table public.level_tests (
  id bigint generated always as identity primary key,
  -- Es un dato del alumno: se borra con su cuenta.
  user_id uuid not null references public.profiles (id) on delete cascade,
  -- corto: 6 a 9 años; completo: el resto.
  kind text not null check (kind in ('corto', 'completo')),
  correct integer not null check (correct >= 0),
  answered integer not null check (answered >= correct),
  total integer not null check (total >= answered and total > 0),
  suggested_level text not null check (suggested_level in ('inicial', 'a1_a2', 'b1', 'b2', 'c1_c2')),
  created_at timestamptz not null default now()
);

create index level_tests_user_id_created_at_idx on public.level_tests (user_id, created_at);

comment on table public.level_tests is
  'Resultado de cada test de nivel: aciertos y nivel sugerido, sin las respuestas.';

alter table public.level_tests enable row level security;

revoke all on table public.level_tests from anon, authenticated;
grant select on table public.level_tests to authenticated;
grant select, insert, update, delete on table public.level_tests to service_role;
grant usage, select on sequence public.level_tests_id_seq to service_role;

create policy "level_tests: el dueño o el admin"
on public.level_tests
for select
to authenticated
using (user_id = (select auth.uid()) or (select private.is_admin()));

-- Las cuentas que ya existen también pasarán por el perfil inicial al entrar.
