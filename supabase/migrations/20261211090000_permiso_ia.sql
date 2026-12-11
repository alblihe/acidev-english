-- Permiso 3: respuestas con inteligencia artificial (D-026 y D-030).
alter table public.guardian_consents
  drop constraint guardian_consents_purpose_check,
  add constraint guardian_consents_purpose_check check (purpose in ('cuenta', 'voz_natural', 'ia'));
