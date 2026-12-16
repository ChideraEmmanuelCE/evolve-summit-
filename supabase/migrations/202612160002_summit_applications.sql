create table if not exists public.summit_applications (
  id uuid primary key default gen_random_uuid(),
  application_type text not null check (application_type in ('sponsor','partner','volunteer')),
  contact_name text not null,
  organization text,
  email text not null,
  phone text not null,
  website text,
  message text not null,
  status text not null default 'received' check (status in ('received','reviewing','shortlisted','contacted','declined')),
  internal_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists summit_applications_type_created_idx on public.summit_applications(application_type, created_at desc);
create index if not exists summit_applications_status_created_idx on public.summit_applications(status, created_at desc);
alter table public.summit_applications enable row level security;
revoke all on public.summit_applications from anon, authenticated;
grant all on public.summit_applications to service_role;
drop trigger if exists summit_applications_updated_at on public.summit_applications;
create or replace function public.set_summit_application_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists summit_applications_updated_at on public.summit_applications;
create trigger summit_applications_updated_at before update on public.summit_applications
for each row execute function public.set_summit_application_updated_at();
