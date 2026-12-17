-- Writing (D-048): texto libre, con el tema que escriba el alumno.

alter table public.writings
  add column topic text check (char_length(topic) between 1 and 80),
  add constraint writings_topic_check_body check (topic is null or body is not null);

comment on column public.writings.topic is
  'Tema de un texto libre, si lo ha puesto. Se borra con el texto.';

drop function public.record_writing(uuid, text, integer, text, jsonb);

create function public.record_writing(
  p_user_id uuid, p_task text, p_words integer, p_body text default null, p_correction jsonb default null, p_topic text default null
)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_today date := (now() at time zone 'Europe/Madrid')::date;
  v_repeated boolean;
  v_id uuid;
begin
  -- Dos envíos a la vez no pueden sumar los dos.
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text || p_task, 0));

  select exists (
    select 1 from public.writings w
    where w.user_id = p_user_id
      and w.task = p_task
      and (w.created_at at time zone 'Europe/Madrid')::date = v_today
  ) into v_repeated;

  insert into public.writings (user_id, task, words, body, correction, topic)
  values (p_user_id, p_task, p_words, p_body, p_correction, p_topic)
  returning id into v_id;

  if not v_repeated then
    insert into public.practice_days as p (user_id, day, writing_texts)
    values (p_user_id, v_today, 1)
    on conflict (user_id, day) do update set writing_texts = p.writing_texts + 1;
  end if;
  return v_id;
end;
$$;

revoke all on function public.record_writing(uuid, text, integer, text, jsonb, text) from public, anon, authenticated;
grant execute on function public.record_writing(uuid, text, integer, text, jsonb, text) to service_role;
