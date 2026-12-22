-- Pronunciación: permiso 5 del tutor (D-063, versión 2026-12-v8 del consentimiento).
-- La voz del alumno se envía a Microsoft para darle una nota por palabra.

alter table public.guardian_consents
  drop constraint guardian_consents_purpose_check,
  add constraint guardian_consents_purpose_check
    check (purpose in ('cuenta', 'voz_natural', 'ia', 'microfono', 'pronunciacion'));
