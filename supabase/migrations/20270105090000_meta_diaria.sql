-- Meta diaria de minutos (D-070): 5, 10 o 20 minutos al día.
-- Solo es una referencia para la persona: no da ni quita premios ni rachas.

alter table public.profiles
  add column daily_minutes smallint not null default 10 check (daily_minutes in (5, 10, 20));

comment on column public.profiles.daily_minutes is
  'Minutos de práctica al día que la persona quiere hacer (5, 10 o 20). La cambia ella misma desde Mi progreso.';
