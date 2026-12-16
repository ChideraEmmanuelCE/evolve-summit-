alter table public.event_operation_logs drop constraint if exists event_operation_logs_action_check;
alter table public.event_operation_logs
 add constraint event_operation_logs_action_check
 check (action in ('checked_in','registration_cancelled','attendee_updated','application_status_updated','acknowledgement_resent','event_day_task_created','event_day_task_updated','programme_session_created','programme_session_updated'));
