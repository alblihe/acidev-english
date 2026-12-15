-- Minutos de micrófono en el panel de uso (D-022 y D-031). Solo cifras.

-- Segundos y coste por persona y día, en hora de Madrid.
create function public.transcription_usage_daily(p_days integer)
returns table (user_id uuid, day date, seconds integer, cost_usd numeric)
language sql
stable
set search_path = ''
as $$
  select u.user_id, (u.created_at at time zone 'Europe/Madrid')::date as day, sum(u.seconds)::integer, sum(u.cost_usd)
  from public.transcription_usage u
  where u.user_id is not null
    and u.created_at >= (
      (date_trunc('day', now() at time zone 'Europe/Madrid') - make_interval(days => p_days - 1))
      at time zone 'Europe/Madrid'
    )
  group by 1, 2
  order by 2 desc, 1;
$$;

-- Total del mes de toda la app, también de cuentas ya borradas, como el presupuesto.
create function public.transcription_usage_month()
returns table (seconds integer, cost_usd numeric)
language sql
stable
set search_path = ''
as $$
  select coalesce(sum(u.seconds), 0)::integer, coalesce(sum(u.cost_usd), 0)
  from public.transcription_usage u
  where u.created_at >= (date_trunc('month', now() at time zone 'Europe/Madrid') at time zone 'Europe/Madrid');
$$;

revoke all on function public.transcription_usage_daily(integer) from public, anon, authenticated;
revoke all on function public.transcription_usage_month() from public, anon, authenticated;
grant execute on function public.transcription_usage_daily(integer) to service_role;
grant execute on function public.transcription_usage_month() to service_role;

-- Corrección: una ronda de 8 retos gasta 2 respuestas del límite diario (D-035),
-- pero el panel la contaba como 1.
create or replace function public.ai_usage_daily(p_days integer)
returns table (user_id uuid, day date, replies integer, minutes numeric, cost_usd numeric)
language sql
stable
set search_path = ''
as $$
  with events as (
    select
      u.user_id,
      (u.created_at at time zone 'Europe/Madrid')::date as day,
      u.created_at,
      u.cost_usd,
      u.replies
    from public.ai_usage u
    where u.created_at >= (
      (date_trunc('day', now() at time zone 'Europe/Madrid') - make_interval(days => p_days - 1))
      at time zone 'Europe/Madrid'
    )
  ),
  gaps as (
    select
      e.*,
      e.created_at - lag(e.created_at) over (
        partition by e.user_id, e.day order by e.created_at
      ) as gap
    from events e
  )
  select
    g.user_id,
    g.day,
    sum(g.replies)::integer,
    round(sum(
      case when g.gap <= interval '5 minutes' then extract(epoch from g.gap) / 60 else 1 end
    )::numeric, 1),
    sum(g.cost_usd)
  from gaps g
  group by g.user_id, g.day
  order by g.day desc, g.user_id;
$$;
