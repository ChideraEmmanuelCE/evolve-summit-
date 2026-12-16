-- Record explicit acknowledgement of the published privacy notice and event terms.
alter table public.event_registrations
  add column if not exists privacy_notice_version text,
  add column if not exists privacy_acknowledged_at timestamptz,
  add column if not exists terms_version text,
  add column if not exists terms_accepted_at timestamptz;

create index if not exists event_registrations_privacy_ack_idx
  on public.event_registrations(privacy_acknowledged_at);
