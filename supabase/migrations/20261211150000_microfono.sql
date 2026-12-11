-- Micrófono: permiso 4 del tutor y uso de la transcripción (D-023, D-026 y D-031).

alter table public.guardian_consents
  drop constraint guardian_consents_purpose_check,
  add constraint guardian_consents_purpose_check
    check (purpose in ('cuenta', 'voz_natural', 'ia', 'microfono'));

-- ---------------------------------------------------------------------------
-- Uso de la transcripción: segundos grabados y coste. Sin el audio ni el texto.
-- ---------------------------------------------------------------------------

create table public.transcription_usage (
  id bigint generated always as identity primary key,
  -- Al borrar la cuenta, la cifra queda anónima y sigue contando para el presupuesto.
  user_id uuid references public.profiles (id) on delete set null,
  provider text not null,
  model text not null,
  seconds integer not null check (seconds > 0),
  cost_usd numeric(10, 6) not null default 0 check (cost_usd >= 0),
  created_at timestamptz not null default now()
);

create index transcription_usage_user_id_created_at_idx on public.transcription_usage (user_id, created_at);
create index transcription_usage_created_at_idx on public.transcription_usage (created_at);

comment on table public.transcription_usage is
  'Segundos de voz pasados a texto y su coste. Sin el audio ni el texto.';

alter table public.transcription_usage enable row level security;

revoke all on table public.transcription_usage from anon, authenticated;
grant select on table public.transcription_usage to authenticated;
grant select, insert, update, delete on table public.transcription_usage to service_role;
grant usage, select on sequence public.transcription_usage_id_seq to service_role;

create policy "transcription_usage: el dueño o el admin"
on public.transcription_usage
for select
to authenticated
using (user_id = (select auth.uid()) or (select private.is_admin()));

-- Segundos de hoy de una persona, en hora de Madrid.
create function public.transcription_seconds_today(p_user_id uuid)
returns integer
language sql
stable
set search_path = ''
as $$
  select coalesce(sum(seconds), 0)::integer
  from public.transcription_usage
  where user_id = p_user_id
    and created_at >= (date_trunc('day', now() at time zone 'Europe/Madrid')
                       at time zone 'Europe/Madrid');
$$;

revoke all on function public.transcription_seconds_today(uuid) from public, anon, authenticated;
grant execute on function public.transcription_seconds_today(uuid) to service_role;

-- ---------------------------------------------------------------------------
-- El presupuesto del mes suma las respuestas y la transcripción
-- ---------------------------------------------------------------------------

create or replace function public.ai_usage_summary(p_user_id uuid)
returns table (replies_today integer, cost_this_month numeric)
language sql
stable
set search_path = ''
as $$
  select
    (
      select count(*)::integer
      from public.ai_usage
      where user_id = p_user_id
        and created_at >= (date_trunc('day', now() at time zone 'Europe/Madrid')
                           at time zone 'Europe/Madrid')
    ),
    (
      select coalesce(sum(cost_usd), 0)
      from public.ai_usage
      where created_at >= (date_trunc('month', now() at time zone 'Europe/Madrid')
                           at time zone 'Europe/Madrid')
    ) + (
      select coalesce(sum(cost_usd), 0)
      from public.transcription_usage
      where created_at >= (date_trunc('month', now() at time zone 'Europe/Madrid')
                           at time zone 'Europe/Madrid')
    );
$$;
