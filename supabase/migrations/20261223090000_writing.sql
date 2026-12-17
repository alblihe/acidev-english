-- Writing (D-046): textos del alumno con la corrección de Lemon.

create table public.writings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  -- El slug de la tarea (src/lib/writing).
  task text not null check (char_length(task) between 1 and 80),
  words smallint not null check (words between 1 and 1000),
  -- Sin texto: lo escribió sin la corrección de Lemon, o lo ha borrado.
  body text check (char_length(body) between 1 and 3000),
  correction jsonb,
  created_at timestamptz not null default now(),
  check ((body is null) = (correction is null))
);

create index writings_user_id_created_at_idx on public.writings (user_id, created_at);

comment on table public.writings is
  'Cada tarea de Writing hecha. El texto y la corrección solo se guardan si lo corrige Lemon, y se pueden borrar.';

alter table public.writings enable row level security;
revoke all on table public.writings from anon, authenticated;
grant select on table public.writings to authenticated;
grant select, insert, update, delete on table public.writings to service_role;

create policy "writings: el dueño o el admin"
on public.writings
for select
to authenticated
using (user_id = (select auth.uid()) or (select private.is_admin()));

-- ---------------------------------------------------------------------------
-- Progreso: 20 puntos por texto, una vez al día por tarea
-- ---------------------------------------------------------------------------

alter table public.practice_days
  add column writing_texts integer not null default 0 check (writing_texts >= 0);

alter table public.practice_days
  alter column points set expression as (
    messages * 2
    + (conversation_answers + topic_answers + scene_answers + game_answers + listening_answers) * 5
    + (conversation_correct + topic_correct + scene_correct + game_correct + listening_correct) * 5
    + writing_texts * 20
  );

create function public.record_writing(p_user_id uuid, p_task text, p_words integer, p_body text default null, p_correction jsonb default null)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_today date := (now() at time zone 'Europe/Madrid')::date;
  v_repeated boolean;
  v_id uuid;
begin
  -- Dos envíos a la vez no pueden sumar los dos.
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text || p_task, 0));

  select exists (
    select 1 from public.writings w
    where w.user_id = p_user_id
      and w.task = p_task
      and (w.created_at at time zone 'Europe/Madrid')::date = v_today
  ) into v_repeated;

  insert into public.writings (user_id, task, words, body, correction)
  values (p_user_id, p_task, p_words, p_body, p_correction)
  returning id into v_id;

  if not v_repeated then
    insert into public.practice_days as p (user_id, day, writing_texts)
    values (p_user_id, v_today, 1)
    on conflict (user_id, day) do update set writing_texts = p.writing_texts + 1;
  end if;
  return v_id;
end;
$$;

revoke all on function public.record_writing(uuid, text, integer, text, jsonb) from public, anon, authenticated;
grant execute on function public.record_writing(uuid, text, integer, text, jsonb) to service_role;
