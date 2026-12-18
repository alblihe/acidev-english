-- Descifra un texto (D-052): el fragmento y la explicación no se guardan.
-- Se guardan los puntos del día y las expresiones que el alumno elige para su cajón.

-- ---------------------------------------------------------------------------
-- Progreso: 10 puntos el primer texto descifrado del día
-- ---------------------------------------------------------------------------

alter table public.practice_days
  add column decoded_texts integer not null default 0 check (decoded_texts >= 0);

alter table public.practice_days
  alter column points set expression as (
    messages * 2
    + (conversation_answers + topic_answers + scene_answers + game_answers + listening_answers) * 5
    + (conversation_correct + topic_correct + scene_correct + game_correct + listening_correct) * 5
    + writing_texts * 20
    + least(decoded_texts, 1) * 10
  );

create function public.record_decoded(p_user_id uuid)
returns void
language sql
set search_path = ''
as $$
  insert into public.practice_days as p (user_id, day, decoded_texts)
  values (p_user_id, (now() at time zone 'Europe/Madrid')::date, 1)
  on conflict (user_id, day) do update set decoded_texts = p.decoded_texts + 1;
$$;

revoke all on function public.record_decoded(uuid) from public, anon, authenticated;
grant execute on function public.record_decoded(uuid) to service_role;

-- ---------------------------------------------------------------------------
-- El cajón: expresiones guardadas
-- ---------------------------------------------------------------------------

create table public.saved_expressions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('modismo', 'phrasal', 'coloquial', 'expresion', 'palabra', 'referencia')),
  -- Las palabras de la expresión, no el fragmento.
  text text not null check (char_length(text) between 1 and 120),
  meaning text not null check (char_length(meaning) between 1 and 300),
  usage text not null check (char_length(usage) <= 600),
  -- De una a tres frases de ejemplo: [{ "en": "...", "es": "..." }].
  examples jsonb not null check (
    jsonb_typeof(examples) = 'array'
    and jsonb_array_length(examples) between 1 and 3
    and octet_length(examples::text) <= 2000
  ),
  source text not null check (source in ('cancion', 'pelicula', 'libro', 'noticia', 'otro')),
  created_at timestamptz not null default now()
);

create unique index saved_expressions_user_id_text_idx on public.saved_expressions (user_id, lower(text));
create index saved_expressions_user_id_created_at_idx on public.saved_expressions (user_id, created_at);

comment on table public.saved_expressions is
  'Expresiones que el alumno guarda en su cajón desde Descifra un texto, con su explicación. Sin el fragmento.';

alter table public.saved_expressions enable row level security;
revoke all on table public.saved_expressions from anon, authenticated;
grant select on table public.saved_expressions to authenticated;
grant select, insert, delete on table public.saved_expressions to service_role;

create policy "saved_expressions: el dueño o el admin"
on public.saved_expressions
for select
to authenticated
using (user_id = (select auth.uid()) or (select private.is_admin()));
