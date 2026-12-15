-- Retos: por qué está mal cada opción y explicaciones más largas, con ejemplos (D-035).

alter table public.exercise_items
  add column option_feedback text[] not null default '{}'
    check (cardinality(option_feedback) in (0, 3));

comment on column public.exercise_items.option_feedback is
  'Una explicación por opción, en el mismo orden: por qué es correcta o por qué no.';

alter table public.exercise_items drop constraint exercise_items_explanation_check;
alter table public.exercise_items
  add constraint exercise_items_explanation_check check (char_length(explanation) <= 900);

-- option_feedback no se concede a authenticated: como la correcta, solo la lee el servidor.
