-- Store readiness hardening: role lock, UGC moderation, guidelines acceptance, web deletion requests

-- Prevent members from escalating role / clearing suspension via anon client (service role still allowed)
create or replace function public.profiles_protect_privileged_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(auth.jwt() ->> 'role', '') = 'service_role' then
    return new;
  end if;
  if new.role is distinct from old.role
     or new.suspended_at is distinct from old.suspended_at
     or new.deleted_at is distinct from old.deleted_at then
    raise exception 'Cannot modify privileged profile fields';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_privileged_columns on public.profiles;
create trigger profiles_protect_privileged_columns
  before update on public.profiles
  for each row
  execute function public.profiles_protect_privileged_columns();

-- Admin helper for RLS (admin console uses API + service role; this hardens any direct anon access)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and deleted_at is null
      and suspended_at is null
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- Community guidelines acceptance (required before posting)
alter table public.profiles
  add column if not exists community_guidelines_accepted_at timestamptz;

alter table public.profiles
  add column if not exists community_guidelines_version text;

-- UGC moderation status (reactive: posts go live as approved; rejected = removed for violation)
alter table public.community_posts
  add column if not exists moderation_status text not null default 'approved'
    check (moderation_status in ('pending', 'approved', 'rejected'));

create index if not exists community_posts_moderation_idx
  on public.community_posts (moderation_status, created_at desc);

-- If any rows were left pending from an earlier pre-moderation approach, publish them
update public.community_posts
  set moderation_status = 'approved'
  where moderation_status = 'pending';

-- Web account-deletion request inbox (Google Play web deletion URL)
create table if not exists public.account_deletion_requests (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  note text,
  status text not null default 'open'
    check (status in ('open', 'completed', 'rejected')),
  created_at timestamptz not null default now(),
  processed_at timestamptz,
  processed_by uuid references auth.users(id)
);

create index if not exists account_deletion_requests_status_idx
  on public.account_deletion_requests (status, created_at desc);

alter table public.account_deletion_requests enable row level security;

-- No member policies: only service-role API / admins via API touch this table
drop policy if exists account_deletion_requests_admin_select on public.account_deletion_requests;
create policy account_deletion_requests_admin_select on public.account_deletion_requests
  for select to authenticated
  using (public.is_admin());
