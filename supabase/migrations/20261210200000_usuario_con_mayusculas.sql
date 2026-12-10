-- Los nombres de usuario distinguen mayúsculas y minúsculas.
-- Ver docs/DECISIONS.md (D-028). La restricción unique ya las distingue.

alter table public.profiles
  drop constraint profiles_username_check,
  add constraint profiles_username_check check (username ~ '^[A-Za-z0-9_]{3,20}$');
