create table if not exists public.event_operation_logs (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid references public.event_registrations(id) on delete set null,
  application_id uuid references public.summit_applications(id) on delete set null,
  reference text,
  attendee_name text,
  action text not null check (action in ('checked_in','registration_cancelled','attendee_updated','application_status_updated')),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists event_operation_logs_created_idx on public.event_operation_logs(created_at desc);
create index if not exists event_operation_logs_registration_idx on public.event_operation_logs(registration_id, created_at desc);
create index if not exists event_operation_logs_application_idx on public.event_operation_logs(application_id, created_at desc);
alter table public.event_operation_logs enable row level security;
revoke all on public.event_operation_logs from anon, authenticated;
grant select, insert on public.event_operation_logs to service_role;
