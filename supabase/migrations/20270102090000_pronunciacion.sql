-- Pronunciación (D-064): cada intento guarda qué frase, los segundos grabados y
-- las notas. Nunca la grabación ni lo que se ha oído.

create table public.pronunciation_attempts (
  id bigint generated always as identity primary key,
  -- Al borrar la cuenta, la cifra queda anónima y sigue contando para el límite del mes.
  user_id uuid references public.profiles (id) on delete set null,
  -- «grupo:posición» de src/lib/pronunciation/content.ts.
  phrase text not null check (phrase ~ '^[a-z0-9-]{1,40}:[0-9]{1,2}$'),
  seconds integer not null check (seconds between 1 and 30),
  -- Null si Azure no ha oído voz.
  score smallint check (score between 0 and 100),
  accuracy smallint check (accuracy between 0 and 100),
  fluency smallint check (fluency between 0 and 100),
  completeness smallint check (completeness between 0 and 100),
  created_at timestamptz not null default now()
);

create index pronunciation_attempts_user_id_created_at_idx on public.pronunciation_attempts (user_id, created_at);
create index pronunciation_attempts_created_at_idx on public.pronunciation_attempts (created_at);

comment on table public.pronunciation_attempts is
  'Intentos de pronunciación: frase, segundos y notas. Sin la grabación ni el texto oído.';

alter table public.pronunciation_attempts enable row level security;

revoke all on table public.pronunciation_attempts from anon, authenticated;
grant select on table public.pronunciation_attempts to authenticated;
grant select, insert, update, delete on table public.pronunciation_attempts to service_role;
grant usage, select on sequence public.pronunciation_attempts_id_seq to service_role;

create policy "pronunciation_attempts: el dueño o el admin"
on public.pronunciation_attempts
for select
to authenticated
using (user_id = (select auth.uid()) or (select private.is_admin()));

-- Segundos de hoy de una persona y de todos este mes, en hora de Madrid.
create function public.pronunciation_seconds(p_user_id uuid)
returns table (today integer, this_month integer)
language sql
stable
set search_path = ''
as $$
  select
    (
      select coalesce(sum(seconds), 0)::integer
      from public.pronunciation_attempts
      where user_id = p_user_id
        and created_at >= (date_trunc('day', now() at time zone 'Europe/Madrid') at time zone 'Europe/Madrid')
    ),
    (
      select coalesce(sum(seconds), 0)::integer
      from public.pronunciation_attempts
      where created_at >= (date_trunc('month', now() at time zone 'Europe/Madrid') at time zone 'Europe/Madrid')
    );
$$;

revoke all on function public.pronunciation_seconds(uuid) from public, anon, authenticated;
grant execute on function public.pronunciation_seconds(uuid) to service_role;
