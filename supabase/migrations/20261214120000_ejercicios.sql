-- Fase 3.3: ejercicios breves sobre una conversación o sobre un tema (D-035).

-- ---------------------------------------------------------------------------
-- Una ronda de 8 retos cuesta como dos respuestas de Lemon
-- ---------------------------------------------------------------------------

alter table public.ai_usage
  add column replies smallint not null default 1 check (replies between 0 and 10);

comment on column public.ai_usage.replies is
  'Cuántas respuestas del límite diario gasta esta petición: 1 normalmente, 2 en una ronda de 8 retos.';

create or replace function public.ai_usage_summary(p_user_id uuid)
returns table (replies_today integer, cost_this_month numeric)
language sql
stable
set search_path = ''
as $$
  select
    (
      select coalesce(sum(replies), 0)::integer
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

-- ---------------------------------------------------------------------------
-- Rondas de retos
-- ---------------------------------------------------------------------------

create table public.exercise_sets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  -- conversacion: sobre una conversación, que al borrarse se lleva sus retos.
  -- tema: sobre un tema que pide el alumno, para clase o para un examen.
  source text not null check (source in ('conversacion', 'tema')),
  conversation_id uuid references public.conversations (id) on delete cascade,
  topic text not null check (char_length(topic) between 1 and 150),
  -- demo: retos fijos de ejemplo, sin IA.
  provider text not null,
  total smallint not null check (total in (4, 8)),
  answered smallint not null default 0 check (answered between 0 and total),
  correct smallint not null default 0 check (correct between 0 and answered),
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  check ((source = 'conversacion') = (conversation_id is not null))
);

create index exercise_sets_user_id_created_at_idx on public.exercise_sets (user_id, created_at);
create index exercise_sets_conversation_id_idx on public.exercise_sets (conversation_id);

comment on table public.exercise_sets is
  'Cada ronda de retos: de dónde sale, cuántos tiene y cuántos ha acertado.';

create table public.exercise_items (
  id bigint generated always as identity primary key,
  set_id uuid not null references public.exercise_sets (id) on delete cascade,
  position smallint not null check (position between 1 and 8),
  -- completar: completa la frase; significado: qué significa; respuesta: qué responderías.
  kind text not null check (kind in ('completar', 'significado', 'respuesta')),
  context text not null check (char_length(context) <= 300),
  prompt text not null check (char_length(prompt) between 1 and 300),
  options text[] not null check (cardinality(options) = 3),
  correct_index smallint not null check (correct_index between 0 and 2),
  explanation text not null check (char_length(explanation) <= 600),
  hint text not null check (char_length(hint) <= 300),
  chosen_index smallint check (chosen_index between 0 and 2),
  answered_at timestamptz,
  unique (set_id, position),
  check ((chosen_index is null) = (answered_at is null))
);

comment on table public.exercise_items is
  'Los retos de cada ronda, con la opción elegida. La correcta no se envía al navegador antes de contestar.';

-- ---------------------------------------------------------------------------
-- Permisos: con sesión solo se lee lo propio (o todo, el administrador).
-- Las escrituras las hace el servidor con la clave secreta (D-007).
-- ---------------------------------------------------------------------------

alter table public.exercise_sets enable row level security;
alter table public.exercise_items enable row level security;

revoke all on table public.exercise_sets, public.exercise_items from anon, authenticated;
grant select on table public.exercise_sets to authenticated;
-- Sin correct_index ni explanation: con la sesión no se puede leer la respuesta
-- antes de contestar. El servidor las lee con la clave secreta.
grant select (id, set_id, position, kind, context, prompt, options, hint, chosen_index, answered_at)
  on table public.exercise_items to authenticated;
grant select, insert, update, delete on table public.exercise_sets, public.exercise_items to service_role;
grant usage, select on sequence public.exercise_items_id_seq to service_role;

create policy "exercise_sets: el dueño o el admin"
on public.exercise_sets
for select
to authenticated
using (user_id = (select auth.uid()) or (select private.is_admin()));

create policy "exercise_items: los de sus rondas o el admin"
on public.exercise_items
for select
to authenticated
using (
  exists (
    select 1
    from public.exercise_sets s
    where s.id = set_id
      and (s.user_id = (select auth.uid()) or (select private.is_admin()))
  )
);
