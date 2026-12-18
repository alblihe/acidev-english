-- Prueba de nivel (D-051): se ofrece al conquistar el castillo del mapa. Guarda
-- cifras y qué actividades conviene repasar, sin las respuestas.
create table public.level_exams (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  -- Nivel del mapa, que no distingue B2 de C1-C2.
  level text not null check (level in ('inicial', 'a1_a2', 'b1', 'b2')),
  version smallint not null check (version in (1, 2)),
  correct integer not null check (correct >= 0),
  total integer not null check (total > 0 and total >= correct),
  passed boolean not null,
  review text[] not null default '{}' check (cardinality(review) <= 5),
  day date not null default (now() at time zone 'Europe/Madrid')::date,
  created_at timestamptz not null default now(),
  -- Un intento al día. También sirve de índice para leer los de una persona.
  unique (user_id, level, day)
);

comment on table public.level_exams is
  'Pruebas de nivel entregadas (D-051): aciertos y actividades para repasar, sin las respuestas.';

alter table public.level_exams enable row level security;
revoke all on table public.level_exams from anon, authenticated;
grant select on table public.level_exams to authenticated;
grant select, insert, update, delete on table public.level_exams to service_role;
grant usage, select on sequence public.level_exams_id_seq to service_role;

create policy "level_exams: el dueño o el admin"
on public.level_exams
for select
to authenticated
using (user_id = (select auth.uid()) or (select private.is_admin()));
