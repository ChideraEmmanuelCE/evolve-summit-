-- Durable, shared rate limits for public form endpoints.
create table if not exists public.public_rate_limits (
  key_hash text primary key,
  window_started_at timestamptz not null,
  request_count integer not null check (request_count >= 0),
  updated_at timestamptz not null default now()
);
alter table public.public_rate_limits enable row level security;
revoke all on public.public_rate_limits from anon, authenticated;
grant select, insert, update, delete on public.public_rate_limits to service_role;

create or replace function public.consume_public_rate_limit(
  p_key_hash text,
  p_window_seconds integer,
  p_max_requests integer
)
returns table(allowed boolean, retry_after_seconds integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_started timestamptz;
  v_count integer;
begin
  if p_key_hash is null or length(p_key_hash) < 32 or p_window_seconds < 1 or p_max_requests < 1 then
    raise exception 'Invalid rate limit arguments';
  end if;

  insert into public.public_rate_limits(key_hash, window_started_at, request_count, updated_at)
  values (p_key_hash, now(), 1, now())
  on conflict (key_hash) do update
    set window_started_at = case
          when public.public_rate_limits.window_started_at <= now() - make_interval(secs => p_window_seconds)
          then now() else public.public_rate_limits.window_started_at end,
        request_count = case
          when public.public_rate_limits.window_started_at <= now() - make_interval(secs => p_window_seconds)
          then 1 else public.public_rate_limits.request_count + 1 end,
        updated_at = now()
  returning public.public_rate_limits.window_started_at, public.public_rate_limits.request_count
  into v_started, v_count;

  delete from public.public_rate_limits
  where updated_at < now() - interval '1 day'
    and key_hash <> p_key_hash;

  return query select
    v_count <= p_max_requests,
    case when v_count <= p_max_requests then 0
      else greatest(1, ceil(extract(epoch from (v_started + make_interval(secs => p_window_seconds) - now())))::integer)
    end;
end;
$$;

revoke all on function public.consume_public_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_public_rate_limit(text, integer, integer) to service_role;
