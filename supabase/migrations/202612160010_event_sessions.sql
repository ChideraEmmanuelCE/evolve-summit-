create table if not exists public.event_sessions (
 id uuid primary key default gen_random_uuid(),
 title text not null check (char_length(title) between 4 and 160),
 session_type text not null check (session_type in ('keynote','panel','masterclass','workshop','networking','break','performance','other')),
 description text,
 speaker_names text,
 moderator text,
 stage_room text,
 start_at timestamptz,
 end_at timestamptz,
 status text not null default 'draft' check (status in ('draft','confirmed','live','completed','cancelled')),
 notes text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint event_sessions_time_pair check ((start_at is null and end_at is null) or (start_at is not null and end_at is not null and end_at > start_at))
);
create index if not exists event_sessions_start_idx on public.event_sessions(start_at asc);
create index if not exists event_sessions_room_start_idx on public.event_sessions(stage_room,start_at);
alter table public.event_sessions enable row level security;
revoke all on public.event_sessions from anon, authenticated;
grant select, insert, update on public.event_sessions to service_role;
create or replace function public.set_event_sessions_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at=now(); return new; end;
$$;
drop trigger if exists event_sessions_updated_at on public.event_sessions;
create trigger event_sessions_updated_at before update on public.event_sessions
for each row execute function public.set_event_sessions_updated_at();
