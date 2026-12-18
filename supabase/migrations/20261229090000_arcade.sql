-- Arcade (D-053): fichas que se ganan con las actividades y partidas cortas.

-- ---------------------------------------------------------------------------
-- Fichas: como mucho 3
-- ---------------------------------------------------------------------------

create table public.arcade_tokens (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  tokens smallint not null default 0 check (tokens between 0 and 3),
  updated_at timestamptz not null default now()
);

comment on table public.arcade_tokens is
  'Fichas del Arcade. Se ganan con las actividades que cuentan para el cofre y se gastan al empezar una partida.';

alter table public.arcade_tokens enable row level security;
revoke all on table public.arcade_tokens from anon, authenticated;
grant select on table public.arcade_tokens to authenticated;
grant select, insert, update, delete on table public.arcade_tokens to service_role;

create policy "arcade_tokens: el dueño o el admin"
on public.arcade_tokens
for select
to authenticated
using (user_id = (select auth.uid()) or (select private.is_admin()));

-- Cada actividad que cuenta para el cofre (D-050) da una ficha: una ronda, un
-- texto de Writing, un texto descifrado o llegar a cinco mensajes en el día.
create function private.award_arcade_tokens()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_earned integer;
begin
  v_earned := (new.rounds + new.writing_texts + new.decoded_texts + (new.messages >= 5)::integer)
    - case
        when tg_op = 'INSERT' then 0
        else old.rounds + old.writing_texts + old.decoded_texts + (old.messages >= 5)::integer
      end;
  if v_earned > 0 then
    insert into public.arcade_tokens as t (user_id, tokens)
    values (new.user_id, least(v_earned, 3))
    on conflict (user_id) do update set tokens = least(t.tokens + v_earned, 3), updated_at = now();
  end if;
  return new;
end;
$$;

revoke all on function private.award_arcade_tokens() from public, anon, authenticated;

create trigger practice_days_arcade_tokens
after insert or update on public.practice_days
for each row execute function private.award_arcade_tokens();

-- ---------------------------------------------------------------------------
-- Partidas: qué juego, cuándo y la puntuación
-- ---------------------------------------------------------------------------

create table public.arcade_plays (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  -- El slug del juego (src/lib/arcade).
  game text not null check (char_length(game) between 1 and 40),
  score integer check (score between 0 and 100000),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  check ((score is null) = (finished_at is null))
);

create index arcade_plays_user_id_game_idx on public.arcade_plays (user_id, game);

comment on table public.arcade_plays is
  'Partidas del Arcade: juego, fecha y puntuación. Sin datos personales.';

alter table public.arcade_plays enable row level security;
revoke all on table public.arcade_plays from anon, authenticated;
grant select on table public.arcade_plays to authenticated;
grant select, insert, update, delete on table public.arcade_plays to service_role;

create policy "arcade_plays: el dueño o el admin"
on public.arcade_plays
for select
to authenticated
using (user_id = (select auth.uid()) or (select private.is_admin()));

-- Gasta una ficha y empieza la partida. Null si no quedan fichas.
-- El tutor activa el Arcade cuenta a cuenta. Empieza apagado en todas.
alter table public.profiles add column arcade_enabled boolean not null default false;

create function public.start_arcade_play(p_user_id uuid, p_game text)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if not exists (
    select 1 from public.profiles
    where id = p_user_id and active and (arcade_enabled or role = 'admin')
  ) then
    return null;
  end if;
  update public.arcade_tokens
  set tokens = tokens - 1, updated_at = now()
  where user_id = p_user_id and tokens > 0;
  if not found then
    return null;
  end if;
  insert into public.arcade_plays (user_id, game) values (p_user_id, p_game) returning id into v_id;
  return v_id;
end;
$$;

-- Apunta la puntuación una sola vez, como mucho una hora después de empezar.
create function public.finish_arcade_play(p_user_id uuid, p_play_id uuid, p_score integer)
returns boolean
language sql
set search_path = ''
as $$
  with done as (
    update public.arcade_plays
    set score = p_score, finished_at = now()
    where id = p_play_id
      and user_id = p_user_id
      and finished_at is null
      and started_at > now() - interval '1 hour'
    returning 1
  )
  select exists (select 1 from done);
$$;

revoke all on function public.start_arcade_play(uuid, text) from public, anon, authenticated;
revoke all on function public.finish_arcade_play(uuid, uuid, integer) from public, anon, authenticated;
grant execute on function public.start_arcade_play(uuid, text) to service_role;
grant execute on function public.finish_arcade_play(uuid, uuid, integer) to service_role;
