-- Listening (D-045): un audio escrito en la app y cuatro preguntas. Las corrige
-- el servidor y se guarda el resultado, sin un reto por fila.

alter table public.exercise_sets
  drop constraint exercise_sets_source_check,
  add constraint exercise_sets_source_check
    check (source in ('conversacion', 'tema', 'escena', 'nivel', 'juego', 'listening')),
  drop constraint exercise_sets_scene_source_check,
  add constraint exercise_sets_scene_source_check
    check ((source in ('escena', 'nivel', 'juego', 'listening')) = (scene is not null));

comment on column public.exercise_sets.scene is
  'Qué actividad escrita en la app: el slug de una escena (src/lib/scenes), de un nivel (src/lib/levels), de un juego (src/lib/games), de una canción (src/lib/songs) o de un audio (src/lib/listening).';

alter table public.practice_days
  add column listening_answers integer not null default 0 check (listening_answers >= 0),
  add column listening_correct integer not null default 0,
  add constraint practice_days_listening_correct_range check (listening_correct between 0 and listening_answers);

alter table public.practice_days
  alter column points set expression as (
    messages * 2
    + (conversation_answers + topic_answers + scene_answers + game_answers + listening_answers) * 5
    + (conversation_correct + topic_correct + scene_correct + game_correct + listening_correct) * 5
  );

-- Guarda un audio contestado. Cada uno suma una vez al día.
create function public.record_listening(p_user_id uuid, p_listening text, p_topic text, p_total integer, p_correct integer)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_today date := (now() at time zone 'Europe/Madrid')::date;
  v_repeated boolean;
begin
  -- Dos envíos a la vez no pueden sumar los dos.
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text || p_listening, 0));

  select exists (
    select 1 from public.exercise_sets s
    where s.user_id = p_user_id
      and s.scene = p_listening
      and (s.completed_at at time zone 'Europe/Madrid')::date = v_today
  ) into v_repeated;

  insert into public.exercise_sets (user_id, source, scene, topic, provider, total, answered, correct, completed_at)
  values (p_user_id, 'listening', p_listening, p_topic, 'app', p_total, p_total, p_correct, now());

  if v_repeated then
    return;
  end if;
  insert into public.practice_days as p (user_id, day, listening_answers, listening_correct, rounds, perfect_rounds)
  values (p_user_id, v_today, p_total, p_correct, 1, (p_correct = p_total)::integer)
  on conflict (user_id, day) do update set
    listening_answers = p.listening_answers + excluded.listening_answers,
    listening_correct = p.listening_correct + excluded.listening_correct,
    rounds = p.rounds + 1,
    perfect_rounds = p.perfect_rounds + excluded.perfect_rounds;
end;
$$;

revoke all on function public.record_listening(uuid, text, text, integer, integer) from public, anon, authenticated;
grant execute on function public.record_listening(uuid, text, text, integer, integer) to service_role;
