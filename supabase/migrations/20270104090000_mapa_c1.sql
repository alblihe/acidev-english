-- D-068: el mapa de C1 tiene su propia prueba de nivel.
alter table public.level_exams drop constraint level_exams_level_check;
alter table public.level_exams add constraint level_exams_level_check
  check (level in ('inicial', 'a1_a2', 'b1', 'b2', 'c1'));
