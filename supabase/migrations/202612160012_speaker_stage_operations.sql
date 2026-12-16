create table if not exists public.event_speakers (
 id uuid primary key default gen_random_uuid(),
 full_name text not null check (char_length(full_name) between 2 and 140),
 email text, phone text, organisation text, biography text,
 session_id uuid references public.event_sessions(id) on delete set null,
 arrival_status text not null default 'not_arrived' check (arrival_status in ('not_arrived','expected','arrived','delayed','departed')),
 arrival_at timestamptz, briefing_notes text,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists event_speakers_session_idx on public.event_speakers(session_id);
create table if not exists public.event_stage_crew (
 id uuid primary key default gen_random_uuid(), crew_name text not null check (char_length(crew_name) between 2 and 120),
 role text not null check (char_length(role) between 2 and 120), stage_room text, phone text, call_time timestamptz,
 status text not null default 'assigned' check (status in ('assigned','confirmed','on_site','released')), notes text,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists event_stage_crew_room_idx on public.event_stage_crew(stage_room);
create table if not exists public.event_stage_handover_tasks (
 id uuid primary key default gen_random_uuid(), title text not null check (char_length(title) between 4 and 180),
 stage_room text, owner text, status text not null default 'pending' check (status in ('pending','in_progress','completed','blocked')),
 notes text, sort_order integer not null default 0, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists event_stage_handover_order_idx on public.event_stage_handover_tasks(sort_order,created_at);
alter table public.event_speakers enable row level security;
alter table public.event_stage_crew enable row level security;
alter table public.event_stage_handover_tasks enable row level security;
revoke all on public.event_speakers,public.event_stage_crew,public.event_stage_handover_tasks from anon,authenticated;
grant select,insert,update,delete on public.event_speakers,public.event_stage_crew,public.event_stage_handover_tasks to service_role;
create or replace function public.set_speaker_ops_updated_at() returns trigger language plpgsql as $$ begin new.updated_at=now(); return new; end; $$;
drop trigger if exists event_speakers_updated_at on public.event_speakers;
create trigger event_speakers_updated_at before update on public.event_speakers for each row execute function public.set_speaker_ops_updated_at();
drop trigger if exists event_stage_crew_updated_at on public.event_stage_crew;
create trigger event_stage_crew_updated_at before update on public.event_stage_crew for each row execute function public.set_speaker_ops_updated_at();
drop trigger if exists event_stage_handover_updated_at on public.event_stage_handover_tasks;
create trigger event_stage_handover_updated_at before update on public.event_stage_handover_tasks for each row execute function public.set_speaker_ops_updated_at();
alter table public.event_operation_logs drop constraint if exists event_operation_logs_action_check;
alter table public.event_operation_logs add constraint event_operation_logs_action_check check (action in ('checked_in','registration_cancelled','attendee_updated','application_status_updated','acknowledgement_resent','event_day_task_created','event_day_task_updated','programme_session_created','programme_session_updated','speaker_created','speaker_updated','stage_crew_created','stage_crew_updated','stage_handover_created','stage_handover_updated'));
