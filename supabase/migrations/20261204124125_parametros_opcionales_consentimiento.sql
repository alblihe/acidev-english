-- El consentimiento solo se pasa para menores de 14 años: los dos últimos
-- parámetros de admin_create_profile pasan a ser opcionales (null por defecto).

create or replace function public.admin_create_profile(
  p_user_id uuid,
  p_username text,
  p_role public.app_role,
  p_age_band public.age_band,
  p_granted_by uuid default null,
  p_consent_text_version text default null
)
returns void
language plpgsql
set search_path = ''
as $$
begin
  insert into public.profiles (id, username, role, age_band)
  values (p_user_id, p_username, p_role, p_age_band);

  if p_age_band in ('6_9', '10_13') then
    if p_granted_by is null or p_consent_text_version is null then
      raise exception 'Un menor de 14 años necesita el consentimiento del tutor'
        using errcode = 'check_violation';
    end if;

    insert into public.guardian_consents (student_id, granted_by, consent_text_version)
    values (p_user_id, p_granted_by, p_consent_text_version);
  end if;
end;
$$;

-- create or replace conserva los permisos; se repiten para dejarlo explícito.
revoke all on function public.admin_create_profile(uuid, text, public.app_role, public.age_band, uuid, text)
  from public, anon, authenticated;
grant execute on function public.admin_create_profile(uuid, text, public.app_role, public.age_band, uuid, text)
  to service_role;
