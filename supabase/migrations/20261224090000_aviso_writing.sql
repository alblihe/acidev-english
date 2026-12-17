-- Aviso al tutor cuando un texto de Writing cuenta algo que preocupa (D-047).
-- Sale de la corrección guardada: si el alumno borra el texto, el aviso desaparece.

alter table public.writings
  add column worry boolean not null generated always as (coalesce(correction ->> 'worry', 'false') = 'true') stored,
  add column worry_seen_at timestamptz;

create index writings_worry_idx on public.writings (user_id) where worry and worry_seen_at is null;

comment on column public.writings.worry_seen_at is 'Cuándo marcó el administrador el aviso como leído.';
