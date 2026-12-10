-- Voz natural de Lemon: caracteres leídos, para los límites de uso.
-- Ver docs/DECISIONS.md (D-025). Sin contenido: ni el texto ni el audio.

create table public.voice_usage (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  provider text not null,
  voice text not null,
  characters integer not null check (characters > 0),
  created_at timestamptz not null default now()
);

create index voice_usage_user_id_created_at_idx on public.voice_usage (user_id, created_at);
create index voice_usage_created_at_idx on public.voice_usage (created_at);

comment on table public.voice_usage is
  'Caracteres convertidos en voz. Sin el texto ni el audio.';

alter table public.voice_usage enable row level security;

revoke all on table public.voice_usage from anon, authenticated;
grant select on table public.voice_usage to authenticated;
grant select, insert, update, delete on table public.voice_usage to service_role;
grant usage, select on sequence public.voice_usage_id_seq to service_role;

create policy "voice_usage: el dueño o el admin"
on public.voice_usage
for select
to authenticated
using (user_id = (select auth.uid()) or (select private.is_admin()));

-- Caracteres de hoy de una persona y del mes de toda la app, en hora de Madrid.
create function public.voice_usage_summary(p_user_id uuid)
returns table (characters_today bigint, characters_this_month bigint)
language sql
stable
set search_path = ''
as $$
  select
    (
      select coalesce(sum(characters), 0)
      from public.voice_usage
      where user_id = p_user_id
        and created_at >= (date_trunc('day', now() at time zone 'Europe/Madrid')
                           at time zone 'Europe/Madrid')
    ),
    (
      select coalesce(sum(characters), 0)
      from public.voice_usage
      where created_at >= (date_trunc('month', now() at time zone 'Europe/Madrid')
                           at time zone 'Europe/Madrid')
    );
$$;

revoke all on function public.voice_usage_summary(uuid) from public, anon, authenticated;
grant execute on function public.voice_usage_summary(uuid) to service_role;
