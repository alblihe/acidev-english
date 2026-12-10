-- Consentimiento por permisos y borrado de cuentas.
-- Ver docs/DECISIONS.md (D-026 y D-027).

-- ---------------------------------------------------------------------------
-- Un consentimiento por permiso
-- ---------------------------------------------------------------------------

-- Los registros anteriores solo cubren la cuenta.
alter table public.guardian_consents
  add column purpose text not null default 'cuenta'
    check (purpose in ('cuenta', 'voz_natural'));

comment on column public.guardian_consents.revoked_at is
  'Cuándo se retiró o se sustituyó por otro. null: vigente.';

-- Como mucho, uno vigente por alumno y permiso.
create unique index guardian_consents_vigente_idx
  on public.guardian_consents (student_id, purpose)
  where revoked_at is null;

-- Registra los permisos dados y cierra los que sustituyen, todo o nada.
create function public.admin_grant_consents(
  p_student_id uuid,
  p_granted_by uuid,
  p_purposes text[],
  p_consent_text_version text
)
returns void
language plpgsql
set search_path = ''
as $$
begin
  update public.guardian_consents
  set revoked_at = now()
  where student_id = p_student_id
    and purpose = any (p_purposes)
    and revoked_at is null;

  insert into public.guardian_consents (student_id, granted_by, purpose, consent_text_version)
  select p_student_id, p_granted_by, purpose, p_consent_text_version
  from unnest(p_purposes) as purpose;
end;
$$;

revoke all on function public.admin_grant_consents(uuid, uuid, text[], text)
  from public, anon, authenticated;
grant execute on function public.admin_grant_consents(uuid, uuid, text[], text) to service_role;

-- ---------------------------------------------------------------------------
-- Al borrar una cuenta, las cifras de uso quedan anónimas
-- ---------------------------------------------------------------------------

-- Siguen contando para el presupuesto y el tope mensual de la voz. No tienen
-- contenido y, sin user_id, dejan de estar unidas a una persona.
alter table public.ai_usage
  alter column user_id drop not null,
  drop constraint ai_usage_user_id_fkey,
  add constraint ai_usage_user_id_fkey
    foreign key (user_id) references public.profiles (id) on delete set null;

alter table public.voice_usage
  alter column user_id drop not null,
  drop constraint voice_usage_user_id_fkey,
  add constraint voice_usage_user_id_fkey
    foreign key (user_id) references public.profiles (id) on delete set null;
