-- «Ordena la frase» y «Parejas» (D-043). Se juegan enteros en el navegador y
-- al terminar se guarda el resultado, sin un reto por fila.

alter table public.exercise_sets
  drop constraint exercise_sets_total_check,
  add constraint exercise_sets_total_check check (case when source = 'juego' then total in (3, 5, 6) else total in (4, 8) end);

-- Guarda una partida terminada. Cada juego y nivel suma una vez al día.
create function public.record_game(p_user_id uuid, p_game text, p_topic text, p_total integer, p_correct integer)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_today date := (now() at time zone 'Europe/Madrid')::date;
  v_repeated boolean;
begin
  -- Dos envíos a la vez no pueden sumar los dos.
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text || p_game, 0));

  select exists (
    select 1 from public.exercise_sets s
    where s.user_id = p_user_id
      and s.scene = p_game
      and (s.completed_at at time zone 'Europe/Madrid')::date = v_today
  ) into v_repeated;

  insert into public.exercise_sets (user_id, source, scene, topic, provider, total, answered, correct, completed_at)
  values (p_user_id, 'juego', p_game, p_topic, 'app', p_total, p_total, p_correct, now());

  if v_repeated then
    return;
  end if;
  insert into public.practice_days as p (user_id, day, game_answers, game_correct, rounds, perfect_rounds)
  values (p_user_id, v_today, p_total, p_correct, 1, (p_correct = p_total)::integer)
  on conflict (user_id, day) do update set
    game_answers = p.game_answers + excluded.game_answers,
    game_correct = p.game_correct + excluded.game_correct,
    rounds = p.rounds + 1,
    perfect_rounds = p.perfect_rounds + excluded.perfect_rounds;
end;
$$;

revoke all on function public.record_game(uuid, text, text, integer, integer) from public, anon, authenticated;
grant execute on function public.record_game(uuid, text, text, integer, integer) to service_role;
