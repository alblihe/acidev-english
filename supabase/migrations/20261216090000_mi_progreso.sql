-- Fase 3.4: «Mi progreso» (D-037). Un resumen por persona y día, sin textos.
-- Se guarda aparte para que borrar una conversación no borre el progreso.

create table public.practice_days (
  user_id uuid not null references public.profiles (id) on delete cascade,
  -- En hora de Madrid.
  day date not null,
  -- Tiempo del reloj de práctica, y hasta qué momento está ya contado.
  seconds integer not null default 0 check (seconds between 0 and 86400),
  timed_until timestamptz,
  messages integer not null default 0 check (messages >= 0),
  conversation_answers integer not null default 0 check (conversation_answers >= 0),
  conversation_correct integer not null default 0 check (conversation_correct between 0 and conversation_answers),
  topic_answers integer not null default 0 check (topic_answers >= 0),
  topic_correct integer not null default 0 check (topic_correct between 0 and topic_answers),
  rounds integer not null default 0 check (rounds >= 0),
  -- 2 por mensaje, 5 por reto contestado y 5 más si se acierta.
  points integer not null generated always as (
    messages * 2
    + (conversation_answers + topic_answers) * 5
    + (conversation_correct + topic_correct) * 5
  ) stored,
  primary key (user_id, day)
);

comment on table public.practice_days is
  'Progreso de cada persona por día: tiempo, mensajes, retos y puntos. Sin contenido.';

alter table public.practice_days enable row level security;
revoke all on table public.practice_days from anon, authenticated;
grant select on table public.practice_days to authenticated;
grant select, insert, update, delete on table public.practice_days to service_role;

create policy "practice_days: el dueño o el admin"
on public.practice_days
for select
to authenticated
using (user_id = (select auth.uid()) or (select private.is_admin()));

-- ---------------------------------------------------------------------------
-- Los mensajes y los retos se suman solos al guardarse
-- ---------------------------------------------------------------------------

create function public.count_student_message()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  insert into public.practice_days as p (user_id, day, messages)
  select c.user_id, (now() at time zone 'Europe/Madrid')::date, 1
  from public.conversations c
  where c.id = new.conversation_id
  on conflict (user_id, day) do update set messages = p.messages + 1;
  return null;
end;
$$;

create trigger messages_count_practice
after insert on public.messages
for each row
when (new.role = 'alumno')
execute function public.count_student_message();

create function public.count_exercise_answer()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_right integer := (new.chosen_index = new.correct_index)::integer;
begin
  insert into public.practice_days as p
    (user_id, day, conversation_answers, conversation_correct, topic_answers, topic_correct)
  select
    s.user_id,
    (now() at time zone 'Europe/Madrid')::date,
    (s.source = 'conversacion')::integer,
    (s.source = 'conversacion')::integer * v_right,
    (s.source = 'tema')::integer,
    (s.source = 'tema')::integer * v_right
  from public.exercise_sets s
  where s.id = new.set_id
  on conflict (user_id, day) do update set
    conversation_answers = p.conversation_answers + excluded.conversation_answers,
    conversation_correct = p.conversation_correct + excluded.conversation_correct,
    topic_answers = p.topic_answers + excluded.topic_answers,
    topic_correct = p.topic_correct + excluded.topic_correct;
  return null;
end;
$$;

create trigger exercise_items_count_practice
after update on public.exercise_items
for each row
when (old.chosen_index is null and new.chosen_index is not null)
execute function public.count_exercise_answer();

create function public.count_completed_round()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  insert into public.practice_days as p (user_id, day, rounds)
  values (new.user_id, (now() at time zone 'Europe/Madrid')::date, 1)
  on conflict (user_id, day) do update set rounds = p.rounds + 1;
  return null;
end;
$$;

create trigger exercise_sets_count_practice
after update on public.exercise_sets
for each row
when (old.completed_at is null and new.completed_at is not null)
execute function public.count_completed_round();

-- ---------------------------------------------------------------------------
-- El tiempo del reloj llega del navegador: nunca suma más que el tiempo real
-- ---------------------------------------------------------------------------

-- Cada aviso cubre como mucho los últimos 5 minutos, y ningún momento cuenta
-- dos veces, aunque haya varias pestañas o dispositivos.
create function public.record_practice_time(p_user_id uuid, p_seconds integer)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_day date := (now() at time zone 'Europe/Madrid')::date;
  v_from timestamptz;
  v_add integer;
begin
  insert into public.practice_days (user_id, day) values (p_user_id, v_day)
  on conflict (user_id, day) do nothing;

  select greatest(coalesce(timed_until, '-infinity'), now() - interval '5 minutes')
  into v_from
  from public.practice_days
  where user_id = p_user_id and day = v_day
  for update;

  v_add := greatest(0, least(p_seconds, floor(extract(epoch from now() - v_from))::integer));

  update public.practice_days
  set seconds = least(86400, seconds + v_add),
      timed_until = v_from + make_interval(secs => v_add)
  where user_id = p_user_id and day = v_day;
end;
$$;

revoke all on function public.record_practice_time(uuid, integer) from public, anon, authenticated;
grant execute on function public.record_practice_time(uuid, integer) to service_role;
revoke all on function public.count_student_message() from public, anon, authenticated;
revoke all on function public.count_exercise_answer() from public, anon, authenticated;
revoke all on function public.count_completed_round() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Lo anterior: mensajes y retos que siguen guardados. El tiempo empieza en cero.
-- ---------------------------------------------------------------------------

insert into public.practice_days
  (user_id, day, messages, conversation_answers, conversation_correct, topic_answers, topic_correct, rounds)
select
  user_id, day, sum(messages), sum(ca), sum(cc), sum(ta), sum(tc), sum(rounds)
from (
  select c.user_id, (m.created_at at time zone 'Europe/Madrid')::date as day,
         1 as messages, 0 as ca, 0 as cc, 0 as ta, 0 as tc, 0 as rounds
  from public.messages m
  join public.conversations c on c.id = m.conversation_id
  where m.role = 'alumno'
  union all
  select s.user_id, (i.answered_at at time zone 'Europe/Madrid')::date, 0,
         (s.source = 'conversacion')::integer,
         (s.source = 'conversacion' and i.chosen_index = i.correct_index)::integer,
         (s.source = 'tema')::integer,
         (s.source = 'tema' and i.chosen_index = i.correct_index)::integer,
         0
  from public.exercise_items i
  join public.exercise_sets s on s.id = i.set_id
  where i.answered_at is not null
  union all
  select user_id, (completed_at at time zone 'Europe/Madrid')::date, 0, 0, 0, 0, 0, 1
  from public.exercise_sets
  where completed_at is not null
) events
group by user_id, day;
