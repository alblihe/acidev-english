-- Premios (D-050): medallas, copas y cofres. Se guardan al ganarlos, para que
-- no se pierdan si el mapa crece. Qué se ha ganado lo decide el servidor.
create table public.rewards (
  user_id uuid not null references public.profiles (id) on delete cascade,
  -- medalla:<nivel>:<zona>, copa:<nivel> o cofre:<día>.
  reward text not null check (reward ~ '^(medalla:[a-z0-9_]+:[a-z]+|copa:[a-z0-9_]+|cofre:\d{4}-\d{2}-\d{2})$'),
  earned_on date not null default (now() at time zone 'Europe/Madrid')::date,
  primary key (user_id, reward)
);

comment on table public.rewards is 'Premios que ha ganado cada persona (D-050). Solo se añaden.';

alter table public.rewards enable row level security;
revoke all on table public.rewards from anon, authenticated;
grant select on table public.rewards to authenticated;
grant select, insert, update, delete on table public.rewards to service_role;

create policy "rewards: el dueño o el admin"
on public.rewards
for select
to authenticated
using (user_id = (select auth.uid()) or (select private.is_admin()));
