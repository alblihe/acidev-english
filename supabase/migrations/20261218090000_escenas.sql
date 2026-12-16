-- Expresiones: retos de las escenas (D-040). Los textos están en el código.

alter table public.exercise_sets
  add column scene text check (scene ~ '^[a-z0-9-]{1,60}$'),
  drop constraint exercise_sets_source_check,
  add constraint exercise_sets_source_check check (source in ('conversacion', 'tema', 'escena')),
  add constraint exercise_sets_scene_source_check check ((source = 'escena') = (scene is not null));

comment on column public.exercise_sets.scene is
  'Qué escena de «Expresiones» (slug de src/lib/scenes/content.ts). Solo en las rondas de una escena.';

create index exercise_sets_user_id_scene_idx on public.exercise_sets (user_id, scene) where scene is not null;

alter table public.practice_days
  add column scene_answers integer not null default 0 check (scene_answers >= 0),
  add column scene_correct integer not null default 0,
  add constraint practice_days_scene_correct_range check (scene_correct between 0 and scene_answers);

alter table public.practice_days
  alter column points set expression as (
    messages * 2
    + (conversation_answers + topic_answers + scene_answers) * 5
    + (conversation_correct + topic_correct + scene_correct) * 5
  );

-- Los retos de una escena son siempre los mismos y no gastan respuestas de
-- Lemon: repetirlos el mismo día no vuelve a sumar.
create function public.is_repeated_scene(p_set_id uuid, p_position integer)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.exercise_sets s
    join public.exercise_sets other
      on other.user_id = s.user_id and other.scene = s.scene and other.id <> s.id
    join public.exercise_items i on i.set_id = other.id
    where s.id = p_set_id
      and i.position = p_position
      and i.answered_at >= (date_trunc('day', now() at time zone 'Europe/Madrid') at time zone 'Europe/Madrid')
  );
$$;

create or replace function public.count_exercise_answer()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_right integer := (new.chosen_index = new.correct_index)::integer;
begin
  if public.is_repeated_scene(new.set_id, new.position) then
    return null;
  end if;
  insert into public.practice_days as p
    (user_id, day, conversation_answers, conversation_correct, topic_answers, topic_correct, scene_answers, scene_correct)
  select
    s.user_id,
    (now() at time zone 'Europe/Madrid')::date,
    (s.source = 'conversacion')::integer,
    (s.source = 'conversacion')::integer * v_right,
    (s.source = 'tema')::integer,
    (s.source = 'tema')::integer * v_right,
    (s.source = 'escena')::integer,
    (s.source = 'escena')::integer * v_right
  from public.exercise_sets s
  where s.id = new.set_id
  on conflict (user_id, day) do update set
    conversation_answers = p.conversation_answers + excluded.conversation_answers,
    conversation_correct = p.conversation_correct + excluded.conversation_correct,
    topic_answers = p.topic_answers + excluded.topic_answers,
    topic_correct = p.topic_correct + excluded.topic_correct,
    scene_answers = p.scene_answers + excluded.scene_answers,
    scene_correct = p.scene_correct + excluded.scene_correct;
  return null;
end;
$$;

create or replace function public.count_completed_round()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_perfect integer := (new.correct = new.total)::integer;
begin
  if public.is_repeated_scene(new.id, new.total) then
    return null;
  end if;
  insert into public.practice_days as p (user_id, day, rounds, perfect_rounds)
  values (new.user_id, (now() at time zone 'Europe/Madrid')::date, 1, v_perfect)
  on conflict (user_id, day) do update set
    rounds = p.rounds + 1,
    perfect_rounds = p.perfect_rounds + v_perfect;
  return null;
end;
$$;

revoke all on function public.is_repeated_scene(uuid, integer) from public, anon, authenticated;
grant execute on function public.is_repeated_scene(uuid, integer) to service_role;
