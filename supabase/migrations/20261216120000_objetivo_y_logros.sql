-- Fase 3.4, segunda parte: objetivo semanal y logros (D-038).

-- ---------------------------------------------------------------------------
-- Objetivo: cuántos días a la semana quiere practicar cada persona
-- ---------------------------------------------------------------------------

alter table public.profiles
  add column weekly_goal smallint not null default 3 check (weekly_goal between 1 and 7);

-- Semanas cumplidas. Se guardan al conseguirlas, con el objetivo de ese
-- momento: cambiarlo después no quita ninguna.
create table public.practice_weeks (
  user_id uuid not null references public.profiles (id) on delete cascade,
  -- El lunes de esa semana, en hora de Madrid.
  week date not null check (extract(isodow from week) = 1),
  goal smallint not null check (goal between 1 and 7),
  met_on date not null,
  primary key (user_id, week)
);

comment on table public.practice_weeks is
  'Semanas en las que cada persona ha cumplido su objetivo de días. Solo se añaden.';

alter table public.practice_weeks enable row level security;
revoke all on table public.practice_weeks from anon, authenticated;
grant select on table public.practice_weeks to authenticated;
grant select, insert, update, delete on table public.practice_weeks to service_role;

create policy "practice_weeks: el dueño o el admin"
on public.practice_weeks
for select
to authenticated
using (user_id = (select auth.uid()) or (select private.is_admin()));

-- Día practicado: un mensaje, un reto o un minuto de reloj (D-037).
create function public.check_weekly_goal(p_user_id uuid, p_day date)
returns void
language sql
set search_path = ''
as $$
  insert into public.practice_weeks (user_id, week, goal, met_on)
  select p.id, date_trunc('week', p_day::timestamp)::date, p.weekly_goal, p_day
  from public.profiles p
  where p.id = p_user_id
    and p.weekly_goal <= (
      select count(*)
      from public.practice_days d
      where d.user_id = p_user_id
        and d.day between date_trunc('week', p_day::timestamp)::date
                      and date_trunc('week', p_day::timestamp)::date + 6
        and (d.points > 0 or d.seconds >= 60)
    )
  on conflict (user_id, week) do nothing;
$$;

create function public.check_goal_after_practice()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- Solo cuando el día pasa a contar, no en cada mensaje.
  if tg_op = 'UPDATE' and (old.points > 0 or old.seconds >= 60) then
    return null;
  end if;
  if new.points > 0 or new.seconds >= 60 then
    perform public.check_weekly_goal(new.user_id, new.day);
  end if;
  return null;
end;
$$;

create trigger practice_days_check_goal
after insert or update on public.practice_days
for each row
execute function public.check_goal_after_practice();

-- Al bajar el objetivo, la semana actual puede quedar ya cumplida.
create function public.set_weekly_goal(p_user_id uuid, p_goal integer)
returns void
language plpgsql
set search_path = ''
as $$
begin
  update public.profiles set weekly_goal = p_goal where id = p_user_id;
  perform public.check_weekly_goal(p_user_id, (now() at time zone 'Europe/Madrid')::date);
end;
$$;

-- ---------------------------------------------------------------------------
-- Rondas perfectas: se cuentan por día, para que borrar la conversación (y con
-- ella sus retos) no quite el logro
-- ---------------------------------------------------------------------------

alter table public.practice_days
  add column perfect_rounds integer not null default 0 check (perfect_rounds between 0 and rounds);

create or replace function public.count_completed_round()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_perfect integer := (new.correct = new.total)::integer;
begin
  insert into public.practice_days as p (user_id, day, rounds, perfect_rounds)
  values (new.user_id, (now() at time zone 'Europe/Madrid')::date, 1, v_perfect)
  on conflict (user_id, day) do update set
    rounds = p.rounds + 1,
    perfect_rounds = p.perfect_rounds + v_perfect;
  return null;
end;
$$;

revoke all on function public.check_weekly_goal(uuid, date) from public, anon, authenticated;
revoke all on function public.set_weekly_goal(uuid, integer) from public, anon, authenticated;
revoke all on function public.check_goal_after_practice() from public, anon, authenticated;
grant execute on function public.check_weekly_goal(uuid, date) to service_role;
grant execute on function public.set_weekly_goal(uuid, integer) to service_role;

-- ---------------------------------------------------------------------------
-- Lo anterior
-- ---------------------------------------------------------------------------

update public.practice_days d
set perfect_rounds = done.perfect
from (
  select user_id, (completed_at at time zone 'Europe/Madrid')::date as day, count(*) as perfect
  from public.exercise_sets
  where completed_at is not null and correct = total
  group by 1, 2
) done
where d.user_id = done.user_id and d.day = done.day;

-- La semana se cumple en el tercer día practicado (todos tienen el objetivo inicial).
insert into public.practice_weeks (user_id, week, goal, met_on)
select user_id, week, 3, day
from (
  select user_id, day, date_trunc('week', day::timestamp)::date as week,
         row_number() over (partition by user_id, date_trunc('week', day::timestamp) order by day) as n
  from public.practice_days
  where points > 0 or seconds >= 60
) practised
where n = 3
on conflict (user_id, week) do nothing;
