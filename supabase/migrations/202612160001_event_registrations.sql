create extension if not exists pgcrypto;

create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  full_name text not null,
  email text not null,
  phone text not null,
  ticket_type text not null check (ticket_type in ('explorer','creator','executive')),
  ticket_price_ngn integer not null check (ticket_price_ngn > 0),
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled','refunded')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid','pending','paid','failed','refunded')),
  payment_reference text unique,
  checked_in_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists event_registrations_created_at_idx on public.event_registrations (created_at desc);
create index if not exists event_registrations_email_idx on public.event_registrations (lower(email));
create index if not exists event_registrations_status_idx on public.event_registrations (status, payment_status);

alter table public.event_registrations enable row level security;
revoke all on public.event_registrations from anon, authenticated;
grant select, insert, update on public.event_registrations to service_role;

create or replace function public.set_event_registration_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists event_registrations_updated_at on public.event_registrations;
create trigger event_registrations_updated_at
before update on public.event_registrations
for each row execute function public.set_event_registration_updated_at();
