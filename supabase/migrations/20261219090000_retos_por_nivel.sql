-- Retos por nivel (D-041): escritos para la app, como los de las escenas.

alter table public.exercise_sets
  drop constraint exercise_sets_source_check,
  add constraint exercise_sets_source_check check (source in ('conversacion', 'tema', 'escena', 'nivel')),
  drop constraint exercise_sets_scene_source_check,
  add constraint exercise_sets_scene_source_check check ((source in ('escena', 'nivel')) = (scene is not null));

comment on column public.exercise_sets.scene is
  'Qué grupo de retos escritos en la app: el slug de una escena (src/lib/scenes) o de un nivel (src/lib/levels).';

-- equivale: qué frase significa lo mismo.
alter table public.exercise_items
  drop constraint exercise_items_kind_check,
  add constraint exercise_items_kind_check check (kind in ('completar', 'significado', 'respuesta', 'equivale'));

-- En «Mi progreso», los retos por nivel suman con los de los temas.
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
    (s.source in ('tema', 'nivel'))::integer,
    (s.source in ('tema', 'nivel'))::integer * v_right,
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
