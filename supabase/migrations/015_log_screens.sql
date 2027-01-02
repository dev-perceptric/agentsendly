-- The screens for what an app sends us: its API requests (Logs, API requests) and its events (Automations, Events).

-- API requests of the last 30 days, newest first. p_class: 'ok' or 'error'. p_request finds one by its request ID. The
-- page after starts at the last row's time and ID.
create function mail.api_requests_find(p_ws uuid, p_class text default null, p_key uuid default null, p_request text default null, p_before timestamptz default null, p_before_id bigint default null, p_limit integer default 100) returns jsonb
language plpgsql stable security definer set search_path = mail, public as $$
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  return (
    select coalesce(jsonb_agg(to_jsonb(x) order by x.created_at desc, x.id desc), '[]') from (
      select r.id, r.method, r.route, r.status, r.ms, r.request_id, r.error_code, r.error_message, r.created_at, r.key_id, k.name as key_name, k.prefix as key_prefix, coalesce(k.test, false) as test
      from api_requests r left join api_keys k on k.id = r.key_id
      where r.workspace_id = p_ws and r.created_at > now() - interval '30 days'
        and (p_key is null or r.key_id = p_key)
        and (p_class is null or (p_class = 'ok' and r.status < 400) or (p_class = 'error' and r.status >= 400))
        and (nullif(btrim(p_request), '') is null or r.request_id = btrim(p_request))
        and (p_before is null or (r.created_at, r.id) < (p_before, coalesce(p_before_id, 0)))
      order by r.created_at desc, r.id desc
      limit least(greatest(coalesce(p_limit, 100), 1), 101)
    ) x
  );
end;
$$;

-- One event, with the automations it started and, when it started none, what stands in the way now. A run and its event
-- are written together, so they have the same time. Null when it's gone.
create function mail.app_event_get(p_ws uuid, p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = mail, public as $$
declare
  ev app_events;
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  select * into ev from app_events where id = p_id and workspace_id = p_ws;
  if ev.id is null then return null; end if;
  return jsonb_build_object('id', ev.id, 'name', ev.name, 'email', ev.email, 'data', ev.data, 'key', ev.key, 'started', ev.started, 'at', ev.at,
    'automations', (select coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'name', a.name) order by a.name), '[]')
      from contacts c join automation_runs r on r.contact_id = c.id and r.entered_at = ev.at join automations a on a.id = r.automation_id
      where c.workspace_id = p_ws and c.email = ev.email),
    'live', (select count(*) from automations a where a.workspace_id = p_ws and a.status = 'live' and a.trigger_kind = 'event' and a.trigger_ref = ev.name),
    'blocked', (select s.reason from suppressions s where s.workspace_id = p_ws and s.email_clean = ev.email));
end;
$$;

revoke all on function mail.api_requests_find(uuid, text, uuid, text, timestamptz, bigint, integer), mail.app_event_get(uuid, uuid) from public, anon;
grant execute on function mail.api_requests_find(uuid, text, uuid, text, timestamptz, bigint, integer), mail.app_event_get(uuid, uuid) to authenticated, service_role;
notify pgrst, 'reload schema';
