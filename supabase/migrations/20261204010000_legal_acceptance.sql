-- Terms / Privacy acceptance recorded at signup (store readiness 4.11)

alter table public.profiles
  add column if not exists terms_version text;

alter table public.profiles
  add column if not exists privacy_version text;

alter table public.profiles
  add column if not exists legal_accepted_at timestamptz;
