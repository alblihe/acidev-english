-- Fase 2: límite diario por cuenta, lectura del tutor y panel de uso.
-- Ver docs/DECISIONS.md (D-019, D-021 y D-022).

-- ---------------------------------------------------------------------------
-- Límite diario por cuenta
-- ---------------------------------------------------------------------------

-- null: se aplica el de su tramo de edad (src/lib/accounts.ts).
alter table public.profiles
  add column daily_reply_limit integer
    check (daily_reply_limit between 1 and 200);

-- ---------------------------------------------------------------------------
-- El administrador, como tutor, lee las conversaciones avisadas
-- ---------------------------------------------------------------------------

-- false por defecto: las conversaciones anteriores al aviso siguen siendo
-- privadas. El servidor pone true al crear las que ya muestran el aviso.
alter table public.conversations
  add column tutor_can_read boolean not null default false;

comment on table public.conversations is
  'Conversaciones con Lemon. Las ve su dueño y, si tutor_can_read, el administrador.';
comment on table public.messages is
  'Mensajes de cada conversación. Los ve quien puede ver la conversación.';

drop policy "conversations: solo el dueño" on public.conversations;
create policy "conversations: el dueño o el tutor avisado"
on public.conversations
for select
to authenticated
using (
  user_id = (select auth.uid())
  or (tutor_can_read and (select private.is_admin()))
);

drop policy "messages: solo el dueño de la conversación" on public.messages;
create policy "messages: el dueño o el tutor avisado"
on public.messages
for select
to authenticated
using (
  exists (
    select 1
    from public.conversations c
    where c.id = conversation_id
      and (
        c.user_id = (select auth.uid())
        or (c.tutor_can_read and (select private.is_admin()))
      )
  )
);

-- ---------------------------------------------------------------------------
-- Uso por persona y día (solo desde el servidor)
-- ---------------------------------------------------------------------------

-- Minutos aproximados: se suma el tiempo entre una respuesta y la anterior.
-- Si han pasado más de 5 minutos, o es la primera del día, cuenta 1 minuto.
-- Los días se cuentan en hora de Madrid e incluyen el de hoy.
create function public.ai_usage_daily(p_days integer)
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
      u.cost_usd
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
    count(*)::integer,
    round(sum(
      case when g.gap <= interval '5 minutes' then extract(epoch from g.gap) / 60 else 1 end
    )::numeric, 1),
    sum(g.cost_usd)
  from gaps g
  group by g.user_id, g.day
  order by g.day desc, g.user_id;
$$;

revoke all on function public.ai_usage_daily(integer) from public, anon, authenticated;
grant execute on function public.ai_usage_daily(integer) to service_role;
