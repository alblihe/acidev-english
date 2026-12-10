-- Fase 2: conversación por texto con Lemon, el tutor.
-- Ver docs/DECISIONS.md (D-018 a D-021) y docs/PRIVACIDAD.md.
--
-- Mismo criterio que en la fase 1 (D-007): con sesión solo se lee, y todas
-- las escrituras las hace el servidor con la clave secreta, después de
-- comprobar quién llama y que la conversación es suya.

-- ---------------------------------------------------------------------------
-- Conversaciones
-- ---------------------------------------------------------------------------

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  topic text not null check (char_length(topic) between 1 and 120),
  -- Número de mensajes del alumno a partir del cual Lemon ofrece un repaso.
  -- null: el alumno ha elegido seguir sin repasos en esta conversación.
  next_review_at integer default 10 check (next_review_at > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_message_at timestamptz not null default now()
);

create index conversations_user_id_last_message_at_idx
  on public.conversations (user_id, last_message_at desc);

create trigger conversations_set_updated_at
before update on public.conversations
for each row execute function public.set_updated_at();

comment on table public.conversations is
  'Conversaciones con el tutor. Solo las ve su dueño, ni siquiera el administrador.';

-- ---------------------------------------------------------------------------
-- Mensajes
-- ---------------------------------------------------------------------------

create table public.messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  role text not null check (role in ('alumno', 'tutor')),
  -- mensaje: turno normal; explicacion: «Explícamelo en español»;
  -- repaso: repaso opcional en conversaciones largas.
  kind text not null default 'mensaje' check (kind in ('mensaje', 'explicacion', 'repaso')),
  content text not null check (char_length(content) between 1 and 8000),
  -- Quién generó la respuesta del tutor: 'demo' o el proveedor real.
  provider text,
  created_at timestamptz not null default now(),
  constraint messages_provider_tutor check ((role = 'tutor') = (provider is not null))
);

create index messages_conversation_id_id_idx on public.messages (conversation_id, id);

comment on table public.messages is
  'Mensajes de cada conversación. Solo los ve el dueño de la conversación.';

-- ---------------------------------------------------------------------------
-- Uso de la IA: una fila por respuesta del tutor
-- ---------------------------------------------------------------------------

create table public.ai_usage (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  -- Si se borra la conversación, el gasto sigue contando para el presupuesto.
  conversation_id uuid references public.conversations (id) on delete set null,
  provider text not null,
  model text not null,
  input_tokens integer not null default 0 check (input_tokens >= 0),
  output_tokens integer not null default 0 check (output_tokens >= 0),
  cost_usd numeric(10, 6) not null default 0 check (cost_usd >= 0),
  created_at timestamptz not null default now()
);

create index ai_usage_user_id_created_at_idx on public.ai_usage (user_id, created_at);
create index ai_usage_created_at_idx on public.ai_usage (created_at);

comment on table public.ai_usage is
  'Cifras de uso para los límites y las estadísticas. Sin contenido de los mensajes.';

-- ---------------------------------------------------------------------------
-- Permisos y RLS
-- ---------------------------------------------------------------------------

alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.ai_usage enable row level security;

revoke all on table public.conversations from anon, authenticated;
revoke all on table public.messages from anon, authenticated;
revoke all on table public.ai_usage from anon, authenticated;

grant select on table public.conversations to authenticated;
grant select on table public.messages to authenticated;
grant select on table public.ai_usage to authenticated;

-- Explícito, igual que en 20261209125934_permisos_explicitos.sql: el proyecto
-- de producción no da permisos automáticos a las tablas nuevas.
grant select, insert, update, delete on table public.conversations to service_role;
grant select, insert, update, delete on table public.messages to service_role;
grant select, insert, update, delete on table public.ai_usage to service_role;
grant usage, select on sequence public.messages_id_seq to service_role;
grant usage, select on sequence public.ai_usage_id_seq to service_role;

-- Cada persona ve solo sus conversaciones. El administrador no las lee.
create policy "conversations: solo el dueño"
on public.conversations
for select
to authenticated
using (user_id = (select auth.uid()));

create policy "messages: solo el dueño de la conversación"
on public.messages
for select
to authenticated
using (
  exists (
    select 1
    from public.conversations c
    where c.id = conversation_id
      and c.user_id = (select auth.uid())
  )
);

-- Las cifras de uso: cada persona las suyas; el administrador, todas.
create policy "ai_usage: el dueño o el admin"
on public.ai_usage
for select
to authenticated
using (user_id = (select auth.uid()) or (select private.is_admin()));

-- ---------------------------------------------------------------------------
-- Resumen para los límites de uso (solo desde el servidor)
-- ---------------------------------------------------------------------------

-- Respuestas de hoy de una persona y gasto del mes de toda la app.
-- «Hoy» y «este mes» se cuentan en hora de Madrid.
create function public.ai_usage_summary(p_user_id uuid)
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
    );
$$;

revoke all on function public.ai_usage_summary(uuid) from public, anon, authenticated;
grant execute on function public.ai_usage_summary(uuid) to service_role;
