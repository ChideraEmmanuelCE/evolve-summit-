create table if not exists public.event_day_tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 4 and 140),
  description text,
  category text not null check (category in ('programme','production','venue','speakers','attendees','safety','communications','sponsors','other')),
  owner text,
  due_at timestamptz,
  priority text not null default 'normal' check (priority in ('low','normal','high','critical')),
  status text not null default 'pending' check (status in ('pending','in_progress','completed','blocked','cancelled')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists event_day_tasks_status_due_idx on public.event_day_tasks(status, due_at asc);
create index if not exists event_day_tasks_category_idx on public.event_day_tasks(category, created_at desc);
alter table public.event_day_tasks enable row level security;
revoke all on public.event_day_tasks from anon, authenticated;
grant select, insert, update on public.event_day_tasks to service_role;

create or replace function public.set_event_day_task_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists event_day_tasks_updated_at on public.event_day_tasks;
create trigger event_day_tasks_updated_at before update on public.event_day_tasks
for each row execute function public.set_event_day_task_updated_at();
