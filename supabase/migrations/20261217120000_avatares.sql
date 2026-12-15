-- Avatar elegido (D-039): solo el número del dibujo, o nada.
alter table public.profiles
  add column avatar smallint check (avatar between 1 and 999);

comment on column public.profiles.avatar is
  'Número del dibujo elegido (src/lib/avatars.ts). No describe a la persona ni se usa para nada más.';
