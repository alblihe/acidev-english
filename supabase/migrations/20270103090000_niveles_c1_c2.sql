-- Fase E (D-067): C1 y C2 dejan de ser un solo nivel. Quien tenía «C1-C2»
-- pasa a C1, el más prudente; puede cambiarlo en Ajustes o con el test.

alter table public.profiles drop constraint profiles_english_level_check;
update public.profiles set english_level = 'c1' where english_level = 'c1_c2';
alter table public.profiles add constraint profiles_english_level_check
  check (english_level in ('inicial', 'a1_a2', 'b1', 'b2', 'c1', 'c2'));

alter table public.level_tests drop constraint level_tests_suggested_level_check;
update public.level_tests set suggested_level = 'c1' where suggested_level = 'c1_c2';
alter table public.level_tests add constraint level_tests_suggested_level_check
  check (suggested_level in ('inicial', 'a1_a2', 'b1', 'b2', 'c1', 'c2'));
