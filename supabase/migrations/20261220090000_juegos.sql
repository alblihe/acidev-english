-- Juegos (D-043): rondas de tres bromas escritas en la app.

alter table public.exercise_sets
  drop constraint exercise_sets_source_check,
  add constraint exercise_sets_source_check check (source in ('conversacion', 'tema', 'escena', 'nivel', 'juego')),
  drop constraint exercise_sets_scene_source_check,
  add constraint exercise_sets_scene_source_check check ((source in ('escena', 'nivel', 'juego')) = (scene is not null)),
  drop constraint exercise_sets_total_check,
  add constraint exercise_sets_total_check check (case when source = 'juego' then total = 3 else total in (4, 8) end);

comment on column public.exercise_sets.scene is
  'Qué grupo de retos escritos en la app: el slug de una escena (src/lib/scenes), de un nivel (src/lib/levels) o de un juego (src/lib/games).';

-- broma: por qué tiene gracia.
alter table public.exercise_items
  drop constraint exercise_items_kind_check,
  add constraint exercise_items_kind_check check (kind in ('completar', 'significado', 'respuesta', 'equivale', 'broma'));

alter table public.practice_days
  add column game_answers integer not null default 0 check (game_answers >= 0),
  add column game_correct integer not null default 0,
  add constraint practice_days_game_correct_range check (game_correct between 0 and game_answers);

alter table public.practice_days
  alter column points set expression as (
    messages * 2
    + (conversation_answers + topic_answers + scene_answers + game_answers) * 5
    + (conversation_correct + topic_correct + scene_correct + game_correct) * 5
  );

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
    (user_id, day, conversation_answers, conversation_correct, topic_answers, topic_correct,
     scene_answers, scene_correct, game_answers, game_correct)
  select
    s.user_id,
    (now() at time zone 'Europe/Madrid')::date,
    (s.source = 'conversacion')::integer,
    (s.source = 'conversacion')::integer * v_right,
    (s.source in ('tema', 'nivel'))::integer,
    (s.source in ('tema', 'nivel'))::integer * v_right,
    (s.source = 'escena')::integer,
    (s.source = 'escena')::integer * v_right,
    (s.source = 'juego')::integer,
    (s.source = 'juego')::integer * v_right
  from public.exercise_sets s
  where s.id = new.set_id
  on conflict (user_id, day) do update set
    conversation_answers = p.conversation_answers + excluded.conversation_answers,
    conversation_correct = p.conversation_correct + excluded.conversation_correct,
    topic_answers = p.topic_answers + excluded.topic_answers,
    topic_correct = p.topic_correct + excluded.topic_correct,
    scene_answers = p.scene_answers + excluded.scene_answers,
    scene_correct = p.scene_correct + excluded.scene_correct,
    game_answers = p.game_answers + excluded.game_answers,
    game_correct = p.game_correct + excluded.game_correct;
  return null;
end;
$$;
