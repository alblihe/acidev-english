-- Misiones de conversación (D-062).
-- Una conversación puede ser una misión: una situación fija con tres objetivos.
-- Al terminarla, Lemon marca qué objetivos se han cumplido y da un resumen, que
-- se guarda como un mensaje más («mision»). Solo se guarda qué misión es y qué
-- objetivos se cumplieron: el texto de la misión está en el código.

alter table public.conversations
  add column mission text check (mission ~ '^[a-z0-9-]{1,40}$'),
  -- null: todavía no se ha terminado. Uno por objetivo, en su orden.
  add column mission_done boolean[] check (mission_done is null or (mission is not null and cardinality(mission_done) = 3));

comment on column public.conversations.mission is
  'Misión de conversación (src/lib/missions/content.ts), o null si es una conversación libre.';
comment on column public.conversations.mission_done is
  'Objetivos de la misión cumplidos, en su orden. Null hasta que se termina.';

alter table public.messages drop constraint messages_kind_check;
alter table public.messages
  add constraint messages_kind_check check (kind in ('mensaje', 'explicacion', 'repaso', 'mision'));
