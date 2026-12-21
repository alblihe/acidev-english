-- Repaso diario con repetición espaciada (D-058).
-- Entran los retos fallados, las palabras de las fichas de los temas hechos y
-- las expresiones del cajón. Cada una vuelve a los 1, 3, 7, 16 y 35 días si se
-- acierta, y al día siguiente si se falla. No se guarda el contenido: se lee de
-- su origen (el reto, la ficha o el cajón).

create table public.review_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('reto', 'palabra', 'expresion')),
  -- reto: el reto fallado, con sus opciones y su explicación.
  exercise_item_id bigint references public.exercise_items (id) on delete cascade,
  -- palabra: el tema de la ficha y la palabra, en inglés.
  ficha text check (char_length(ficha) <= 60),
  word text check (char_length(word) <= 80),
  -- expresion: la del cajón. Si se borra del cajón, sale del repaso.
  expression_id uuid references public.saved_expressions (id) on delete cascade,
  -- 0: nueva o fallada; 1–5: acertada 1–5 veces seguidas; 6: aprendida del todo.
  step smallint not null default 0 check (step between 0 and 6),
  due_on date not null default (now() at time zone 'Europe/Madrid')::date,
  lapses integer not null default 0 check (lapses >= 0),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  check (
    (kind = 'reto' and exercise_item_id is not null and ficha is null and word is null and expression_id is null)
    or (kind = 'palabra' and ficha is not null and word is not null and exercise_item_id is null and expression_id is null)
    or (kind = 'expresion' and expression_id is not null and exercise_item_id is null and ficha is null and word is null)
  ),
  unique (user_id, exercise_item_id),
  unique (user_id, ficha, word),
  unique (user_id, expression_id)
);

create index review_items_user_id_due_on_idx on public.review_items (user_id, due_on);

comment on table public.review_items is
  'El repaso de cada alumno: qué repasar y cuándo. Sin contenido propio: apunta al reto, a la palabra de la ficha o a la expresión del cajón.';

alter table public.review_items enable row level security;
revoke all on table public.review_items from anon, authenticated;
grant select on table public.review_items to authenticated;
grant select, insert, update, delete on table public.review_items to service_role;

create policy "review_items: el dueño o el admin"
on public.review_items
for select
to authenticated
using (user_id = (select auth.uid()) or (select private.is_admin()));

-- Los retos fallados que aún no están en el repaso. Lo llama el servidor al
-- abrir Inicio o el repaso; así entran también los fallados antes de existir.
create function public.sync_failed_reviews(p_user_id uuid)
returns void
language sql
set search_path = ''
as $$
  insert into public.review_items (user_id, kind, exercise_item_id)
  select s.user_id, 'reto', i.id
  from public.exercise_items i
  join public.exercise_sets s on s.id = i.set_id
  where s.user_id = p_user_id
    and i.chosen_index is not null
    and i.chosen_index <> i.correct_index
  on conflict (user_id, exercise_item_id) do nothing;
$$;

revoke all on function public.sync_failed_reviews(uuid) from public, anon, authenticated;
grant execute on function public.sync_failed_reviews(uuid) to service_role;
