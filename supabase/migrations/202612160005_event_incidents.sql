create table if not exists public.event_incidents (
  id uuid primary key default gen_random_uuid(),
  incident_reference text not null unique,
  category text not null check (category in ('safety','medical','accessibility','venue','technical','security','other')),
  severity text not null check (severity in ('low','medium','high','critical')),
  summary text not null,
  description text not null,
  location text,
  reported_by text,
  status text not null default 'open' check (status in ('open','monitoring','resolved')),
  resolution_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists event_incidents_status_created_idx on public.event_incidents(status, created_at desc);
create index if not exists event_incidents_severity_created_idx on public.event_incidents(severity, created_at desc);
alter table public.event_incidents enable row level security;
revoke all on public.event_incidents from anon, authenticated;
grant select, insert, update on public.event_incidents to service_role;
create or replace function public.set_event_incident_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists event_incidents_updated_at on public.event_incidents;
create trigger event_incidents_updated_at before update on public.event_incidents
for each row execute function public.set_event_incident_updated_at();
