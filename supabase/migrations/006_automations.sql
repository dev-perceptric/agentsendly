-- Automations: emails that go out by themselves, one person at a time. From Claritia's workflows, without its CRM,
-- routing, forms, texts and chats.
--
--   an automation  has a trigger (joined a list, an event from the app, a click) and steps under it
--   its draft      is what the editor changes. Publishing freezes it as a version, with a copy of each email, so
--                  people already inside finish the version they started
--   a run          is one person going through one version: which step they're at, and when to look again
--   once only      a step's change, its log line and its message are one transaction, and a message's key is the run and
--                  the step, so a restart can't repeat one
--   its emails     are emails rows of kind 'journey', sent beside campaigns: same day's room, same pause, same unsubscribe
--
-- The worker's campaign_send job repeats automations_step (move people on) and automation_claim (hand emails over).

set check_function_bodies = false;

create table mail.automations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null check (length(name) between 1 and 120),
  status text not null default 'draft' check (status in ('draft', 'live', 'paused', 'archived')),
  -- Why the app paused it; null when a person did.
  paused_why text check (length(paused_why) <= 300),
  draft jsonb not null check (jsonb_typeof(draft) = 'object' and length(draft::text) <= 100000),
  draft_rev integer not null default 0,
  -- The published version and its trigger, kept here so an event finds it with one look.
  live_version integer,
  trigger_kind text check (trigger_kind in ('list', 'event', 'click')),
  trigger_ref text check (length(trigger_ref) <= 300),
  -- Days before the same person may start again; null is once ever.
  again_days integer check (again_days between 1 and 365),
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index automations_workspace on mail.automations (workspace_id, created_at desc);
create index automations_trigger on mail.automations (workspace_id, trigger_kind) where (status = 'live');

create table mail.automation_versions (
  automation_id uuid not null references mail.automations(id) on delete cascade,
  version integer not null,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  body jsonb not null,
  -- Every step by its id, with the id of the one after it: {"ab12": {"kind": "wait", "next": "cd34", ...}}.
  flow jsonb not null,
  start text not null,
  -- An event that takes people out early.
  stop_event text,
  -- The draft each email was copied from: {"<draft email>": <its rev>}.
  revs jsonb not null default '{}',
  created_by uuid,
  created_at timestamptz not null default now(),
  primary key (automation_id, version)
);
create index automation_versions_workspace on mail.automation_versions (workspace_id);

-- Which automation an email belongs to: drafts the editor opens, and the copies that are sent.
create table mail.automation_emails (
  email_id uuid primary key references mail.emails(id) on delete cascade,
  automation_id uuid not null references mail.automations(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  source_id uuid
);
create index automation_emails_automation on mail.automation_emails (automation_id);
create index automation_emails_workspace on mail.automation_emails (workspace_id);

create table mail.automation_runs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  automation_id uuid not null,
  version integer not null,
  contact_id uuid not null references mail.contacts(id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'done', 'left', 'failed')),
  at_step text,
  -- What it's waiting for at that step; null when it has just arrived.
  waits text check (waits in ('email', 'time', 'click')),
  next_at timestamptz not null default now(),
  -- When a wait for a click gives up.
  until timestamptz,
  -- What the event carried, read as {{fields}} in the emails and in conditions.
  data jsonb not null default '{}',
  -- The last email it got.
  message_id uuid,
  tries integer not null default 0,
  why text check (length(why) <= 300),
  entered_at timestamptz not null default now(),
  ended_at timestamptz,
  foreign key (automation_id, version) references mail.automation_versions(automation_id, version) on delete cascade
);
-- Nobody is inside the same automation twice, even when two events arrive together.
create unique index automation_runs_inside on mail.automation_runs (automation_id, contact_id) where (status = 'active');
create index automation_runs_person on mail.automation_runs (contact_id, automation_id, entered_at);
create index automation_runs_list on mail.automation_runs (automation_id, entered_at desc, id desc);
create index automation_runs_due on mail.automation_runs (next_at) where (status = 'active');
create index automation_runs_due_in on mail.automation_runs (workspace_id, next_at) where (status = 'active');
create index automation_runs_message on mail.automation_runs (message_id) where (status = 'active');

create table mail.automation_log (
  run_id uuid not null references mail.automation_runs(id) on delete cascade,
  step_id text not null,
  automation_id uuid not null,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  at timestamptz not null default now(),
  -- The path taken, or what a step did.
  result text check (length(result) <= 40),
  message_id uuid,
  primary key (run_id, step_id)
);
create index automation_log_step on mail.automation_log (automation_id, step_id);
create index automation_log_workspace on mail.automation_log (workspace_id);

-- What apps sent to POST /api/v1/events, for 30 days.
create table mail.app_events (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null check (name ~ '^[A-Za-z0-9][A-Za-z0-9_.:-]{0,59}$'),
  email text not null,
  data jsonb not null default '{}',
  -- The caller's Idempotency-Key.
  key text check (length(key) <= 200),
  started integer not null default 0,
  at timestamptz not null default now()
);
create unique index app_events_key on mail.app_events (workspace_id, key) where (key is not null);
create index app_events_newest on mail.app_events (workspace_id, at desc);
create index app_events_old on mail.app_events (at);

alter table mail.automations enable row level security;
alter table mail.automation_versions enable row level security;
alter table mail.automation_emails enable row level security;
alter table mail.automation_runs enable row level security;
alter table mail.automation_log enable row level security;
alter table mail.app_events enable row level security;
create policy "members read" on mail.automations for select to authenticated using (workspace_id = any ((select mail.my_workspaces())::uuid[]));
create policy "members read" on mail.automation_versions for select to authenticated using (workspace_id = any ((select mail.my_workspaces())::uuid[]));
create policy "members read" on mail.automation_emails for select to authenticated using (workspace_id = any ((select mail.my_workspaces())::uuid[]));
create policy "members read" on mail.automation_runs for select to authenticated using (workspace_id = any ((select mail.my_workspaces())::uuid[]));
create policy "members read" on mail.automation_log for select to authenticated using (workspace_id = any ((select mail.my_workspaces())::uuid[]));
create policy "members read" on mail.app_events for select to authenticated using (workspace_id = any ((select mail.my_workspaces())::uuid[]));

-- Editing -------------------------------------------------------------------------------------------------------------

-- Steps as one map, each with the step after it; a path's last step goes on to the one after its fork. Refuses a shape
-- the engine can't run. What a step still misses is automation_check's to say, so a draft can be saved half done.
create function mail.automation_flow(p_steps jsonb, p_next text default null, p_depth integer default 0) returns jsonb
language plpgsql immutable set search_path = mail, public as $$
declare
  out jsonb := '{}';
  sub jsonb;
  s jsonb;
  one jsonb;
  k text;
  sid text;
  p text;
  nxt text := p_next;
begin
  if jsonb_typeof(p_steps) is distinct from 'array' or jsonb_array_length(p_steps) > 50 then raise exception 'This automation isn''t valid'; end if;
  if p_depth > 3 then raise exception 'Paths can go 3 deep'; end if;
  for i in reverse jsonb_array_length(p_steps) - 1 .. 0 loop
    s := p_steps->i;
    sid := coalesce(s->>'id', '');
    k := coalesce(s->>'kind', '');
    if sid !~ '^[a-z0-9]{4,20}$' or k not in ('email', 'wait', 'click', 'branch', 'split', 'list', 'webhook', 'end') then raise exception 'This automation isn''t valid'; end if;
    one := (s - 'yes' - 'no') || jsonb_build_object('next', case when k <> 'end' then nxt end);
    if k in ('click', 'branch', 'split') then
      foreach p in array array['yes', 'no'] loop
        sub := automation_flow(coalesce(s->p, '[]'), nxt, p_depth + 1);
        if exists (select 1 from jsonb_object_keys(sub) x where out ? x) then raise exception 'Two steps have the same ID'; end if;
        out := out || sub;
        one := one || jsonb_build_object(p, coalesce(s->p->0->>'id', nxt));
      end loop;
    end if;
    if out ? sid then raise exception 'Two steps have the same ID'; end if;
    out := out || jsonb_build_object(sid, one);
    nxt := sid;
  end loop;
  if (select count(*) from jsonb_object_keys(out)) > 50 then raise exception 'Up to 50 steps'; end if;
  return out;
end;
$$;

-- A draft email of an automation: {id, name, subject, preheader, doc, sample}, or a copy of another one of the workspace's.
create function mail.automation_email_put(p_ws uuid, p_id uuid, p_email jsonb, p_copy uuid default null) returns uuid
language plpgsql security definer set search_path = mail, public as $$
declare
  o emails;
  eid uuid := coalesce((p_email->>'id')::uuid, gen_random_uuid());
begin
  -- Drafts no step has used for a day go, so taking steps out and adding others never fills it up.
  delete from emails e using automation_emails l, automations a where l.automation_id = p_id and l.source_id is null and a.id = p_id and e.id = l.email_id
    and e.status = 'draft' and e.updated_at < now() - interval '1 day' and position(e.id::text in a.draft::text) = 0;
  if (select count(*) from automation_emails where automation_id = p_id and source_id is null) >= 100 then raise exception 'Up to 100 emails in an automation'; end if;
  if jsonb_typeof(coalesce(p_email->'doc', 'null')) not in ('null', 'object') then raise exception 'The email is not valid'; end if;
  if p_copy is not null then
    select e.* into o from emails e join automation_emails x on x.email_id = e.id where e.id = p_copy and e.workspace_id = p_ws;
    if not found then raise exception 'Email not found'; end if;
  end if;
  insert into emails (id, workspace_id, name, kind, subject, preheader, html, text, doc, status, marketing, from_name, from_email, reply_to, sample_data, created_by, updated_by)
  values (eid, p_ws, left(coalesce(nullif(btrim(p_email->>'name'), ''), o.name, 'Email'), 200), 'journey', left(coalesce(btrim(p_email->>'subject'), o.subject, ''), 300),
    left(coalesce(p_email->>'preheader', o.preheader, ''), 300), '', '', coalesce(nullif(p_email->'doc', 'null'), o.doc), 'draft', true, o.from_name, o.from_email, o.reply_to,
    coalesce(nullif(p_email->'sample', 'null'), o.sample_data), auth.uid(), auth.uid());
  insert into automation_emails (email_id, automation_id, workspace_id) values (eid, p_id, p_ws);
  return eid;
end;
$$;

create function mail.automation_email_add(p_ws uuid, p_id uuid, p_email jsonb, p_copy uuid default null) returns uuid
language plpgsql security definer set search_path = mail, public as $$
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  perform 1 from automations where id = p_id and workspace_id = p_ws and status <> 'archived' for update;
  if not found then raise exception 'Automation not found'; end if;
  return automation_email_put(p_ws, p_id, coalesce(p_email, '{}'), p_copy);
end;
$$;

-- A new one: blank, ready-made (with its emails) or a copy, which gets its own copies of the emails.
create function mail.automation_new(p_ws uuid, p_name text, p_draft jsonb default null, p_emails jsonb default '[]', p_copy uuid default null) returns uuid
language plpgsql security definer set search_path = mail, public as $$
declare
  aid uuid;
  d jsonb := coalesce(p_draft, '{"trigger": {"kind": "list", "list_id": ""}, "again": null, "stop_event": "", "steps": []}');
  e jsonb;
  old uuid;
  swapped text;
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  if (select count(*) from automations where workspace_id = p_ws and status <> 'archived') >= 100 then raise exception 'Up to 100 automations. Delete some first.'; end if;
  if p_copy is not null then
    select draft into d from automations where id = p_copy and workspace_id = p_ws and status <> 'archived';
    if not found then raise exception 'Automation not found'; end if;
  end if;
  perform automation_flow(d->'steps');
  insert into automations (workspace_id, name, draft, created_by) values (p_ws, left(coalesce(nullif(btrim(p_name), ''), 'Untitled automation'), 120), d, auth.uid()) returning id into aid;
  for e in select value from jsonb_array_elements(coalesce(p_emails, '[]')) loop
    perform automation_email_put(p_ws, aid, e);
  end loop;
  if p_copy is not null then
    swapped := d::text;
    for old in select distinct (s.value->>'email_id')::uuid from jsonb_each(automation_flow(d->'steps')) s where s.value->>'kind' = 'email' and coalesce(s.value->>'email_id', '') <> '' loop
      swapped := replace(swapped, old::text, automation_email_put(p_ws, aid, '{}', old)::text);
    end loop;
    update automations set draft = swapped::jsonb where id = aid;
  end if;
  return aid;
end;
$$;

-- The editor's save. p_rev is the one it last read: a save by someone else since then is refused, so neither is lost.
create function mail.automation_save(p_ws uuid, p_id uuid, p_name text default null, p_draft jsonb default null, p_rev integer default null) returns integer
language plpgsql security definer set search_path = mail, public as $$
declare
  a automations;
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  select * into a from automations where id = p_id and workspace_id = p_ws and status <> 'archived' for update;
  if not found then raise exception 'Automation not found'; end if;
  if p_draft is not null then
    if p_rev is distinct from a.draft_rev then raise exception 'Changed elsewhere'; end if;
    if jsonb_typeof(p_draft) <> 'object' or length(p_draft::text) > 100000 or jsonb_typeof(p_draft->'trigger') is distinct from 'object' then raise exception 'This automation isn''t valid'; end if;
    perform automation_flow(p_draft->'steps');
  end if;
  update automations set name = coalesce(left(nullif(btrim(p_name), ''), 120), name), draft = coalesce(p_draft, draft),
    draft_rev = draft_rev + case when p_draft is null then 0 else 1 end, updated_at = now()
  where id = p_id returning draft_rev into a.draft_rev;
  return a.draft_rev;
end;
$$;

-- Going live ----------------------------------------------------------------------------------------------------------

-- What must be true of the workspace, whatever the automation says.
create function mail.automation_may_send(p_ws uuid) returns void
language plpgsql stable security definer set search_path = mail, public as $$
declare
  s send_settings;
begin
  select * into s from send_settings where workspace_id = p_ws;
  if workspace_plan(p_ws) = 'free' then raise exception 'Automations need a paid plan'; end if;
  if coalesce(btrim(s.address), '') = '' then raise exception 'Add your postal address'; end if;
end;
$$;

-- A version's trigger and steps, each with everything it needs.
create function mail.automation_check(p_ws uuid, p_body jsonb, p_flow jsonb) returns void
language plpgsql stable security definer set search_path = mail, public as $$
declare
  t jsonb := p_body->'trigger';
  s jsonb;
  k text;
  addr text;
  id_ constant text := '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$';
  name_ constant text := '^[A-Za-z0-9][A-Za-z0-9_.:-]{0,59}$';
begin
  perform automation_may_send(p_ws);
  if t->>'kind' = 'list' then
    if coalesce(t->>'list_id', '') !~ id_ or not exists (select 1 from lists where id = (t->>'list_id')::uuid and workspace_id = p_ws) then raise exception 'Pick the list that starts it'; end if;
  elsif t->>'kind' = 'event' then
    if coalesce(t->>'name', '') !~ name_ then raise exception 'Name the event that starts it'; end if;
  elsif t->>'kind' = 'click' then
    if length(coalesce(t->>'url', '')) > 300 then raise exception 'That link is too long'; end if;
  else
    raise exception 'Pick what starts it';
  end if;
  if coalesce(p_body->>'again', '') <> '' and (p_body->>'again' !~ '^\d{1,3}$' or (p_body->>'again')::int not between 1 and 365) then raise exception 'People can start again after 1 to 365 days'; end if;
  if coalesce(p_body->>'stop_event', '') <> '' and p_body->>'stop_event' !~ name_ then raise exception 'Check the event that ends it early'; end if;
  if p_flow = '{}' then raise exception 'Add a step'; end if;
  for s in select value from jsonb_each(p_flow) loop
    k := s->>'kind';
    if k = 'email' then
      select lower(coalesce(e.from_email, x.from_email, '')) into addr from emails e left join send_settings x on x.workspace_id = e.workspace_id
      where e.id = case when s->>'email_id' ~ id_ then (s->>'email_id')::uuid end and e.workspace_id = p_ws and e.kind = 'journey';
      if not found then raise exception 'An email in this automation was deleted'; end if;
      if addr = '' then raise exception 'Select who it''s from'; end if;
      if (send_domain_for(p_ws, addr, false)).id is null then raise exception '% isn''t verified in Domains', split_part(addr, '@', 2); end if;
    elsif k = 'wait' then
      if coalesce(s->>'amount', '') !~ '^\d{1,5}$' or coalesce(s->>'unit', '') not in ('minutes', 'hours', 'days') or automation_span(s) not between interval '1 minute' and interval '365 days' then
        raise exception 'A wait is between 1 minute and 365 days';
      end if;
    elsif k = 'click' then
      if coalesce(s->>'days', '') !~ '^\d{1,2}$' or (s->>'days')::int not between 1 and 30 then raise exception 'Wait 1 to 30 days for a click'; end if;
    elsif k = 'branch' then
      perform segment_sql(p_ws, s);
    elsif k = 'split' then
      if coalesce(s->>'percent', '') !~ '^\d{1,2}$' or (s->>'percent')::int not between 1 and 99 then raise exception 'A split is between 1 and 99 percent'; end if;
    elsif k = 'list' then
      if coalesce(s->>'action', '') not in ('add', 'remove') or coalesce(s->>'list_id', '') !~ id_ or not exists (select 1 from lists where id = (s->>'list_id')::uuid and workspace_id = p_ws) then
        raise exception 'Pick a list in every list step';
      end if;
    elsif k = 'webhook' then
      if coalesce(s->>'endpoint_id', '') !~ id_ or not exists (select 1 from webhook_endpoints where id = (s->>'endpoint_id')::uuid and workspace_id = p_ws) then
        raise exception 'Pick a webhook in every webhook step';
      end if;
    end if;
  end loop;
end;
$$;

create function mail.automation_span(p_step jsonb) returns interval
language sql immutable set search_path = mail, public as $$
  select make_interval(mins => (p_step->>'amount')::int * case p_step->>'unit' when 'minutes' then 1 when 'hours' then 60 else 1440 end);
$$;

-- Live, or live again with its changes, by the server once it has built the designs. p_builds holds each draft email's
-- {rev, html, text, links, preheader}; a save since then is refused, so what goes is what was checked. An email that
-- didn't change keeps its copy, and with it its results.
create function mail.automation_publish(p_ws uuid, p_id uuid, p_by uuid, p_rev integer, p_builds jsonb) returns jsonb
language plpgsql security definer set search_path = mail, public as $$
declare
  a automations;
  t jsonb;
  f jsonb;
  s record;
  b jsonb;
  e emails;
  copy_ uuid;
  revs jsonb := '{}';
  copies jsonb := '{}';
  ver int;
  links_ text[];
begin
  select * into a from automations where id = p_id and workspace_id = p_ws and status <> 'archived' for update;
  if not found then raise exception 'Automation not found'; end if;
  if p_rev is distinct from a.draft_rev then raise exception 'This automation was just edited. Check it and try again.'; end if;
  f := automation_flow(a.draft->'steps');
  perform automation_check(p_ws, a.draft, f);
  for s in select key, value from jsonb_each(f) where value->>'kind' = 'email' loop
    select x.* into e from emails x join automation_emails l on l.email_id = x.id and l.automation_id = p_id and l.source_id is null
    where x.id = (s.value->>'email_id')::uuid and x.workspace_id = p_ws and x.status = 'draft' for update of x;
    if not found then raise exception 'An email in this automation was deleted'; end if;
    b := p_builds->(e.id::text);
    if (b->>'rev')::int is distinct from e.draft_rev then raise exception 'An email was just edited. Check it and try again.'; end if;
    if coalesce(b->>'html', '') = '' then raise exception 'Design every email first'; end if;
    if btrim(e.subject) = '' then raise exception 'Add a subject to every email'; end if;
    links_ := array(select jsonb_array_elements_text(coalesce(b->'links', '[]')));
    if not copies ? (e.id::text) then
      select x.id into copy_ from emails x join automation_emails l on l.email_id = x.id
      where l.automation_id = p_id and l.source_id = e.id and x.html = b->>'html' and x.text = coalesce(b->>'text', '') and x.subject = e.subject and x.links = links_
        and coalesce(x.preheader, '') = coalesce(b->>'preheader', e.preheader, '') and x.from_name is not distinct from e.from_name
        and x.from_email is not distinct from e.from_email and x.reply_to is not distinct from e.reply_to
      order by x.created_at desc limit 1;
      if copy_ is null then
        insert into emails (workspace_id, name, kind, subject, preheader, html, text, links, doc, status, marketing, from_name, from_email, reply_to, sample_data, created_by, updated_by)
        values (p_ws, e.name, 'journey', e.subject, coalesce(b->>'preheader', e.preheader), b->>'html', coalesce(b->>'text', ''), links_, e.doc, 'sending', true, e.from_name, e.from_email, e.reply_to, e.sample_data, p_by, p_by)
        returning id into copy_;
        insert into automation_emails (email_id, automation_id, workspace_id, source_id) values (copy_, p_id, p_ws, e.id);
      end if;
      copies := copies || jsonb_build_object(e.id, copy_);
      revs := revs || jsonb_build_object(e.id, e.draft_rev);
    end if;
    f := jsonb_set(f, array[s.key, 'email_id'], copies->(e.id::text));
  end loop;
  ver := coalesce((select max(version) from automation_versions where automation_id = p_id), 0) + 1;
  t := a.draft->'trigger';
  insert into automation_versions (automation_id, version, workspace_id, body, flow, start, stop_event, revs, created_by)
  values (p_id, ver, p_ws, a.draft, f, a.draft->'steps'->0->>'id', nullif(a.draft->>'stop_event', ''), revs, p_by);
  update automations set status = 'live', paused_why = null, live_version = ver, trigger_kind = t->>'kind',
    trigger_ref = coalesce(case t->>'kind' when 'list' then t->>'list_id' when 'event' then t->>'name' else btrim(t->>'url') end, ''),
    again_days = nullif(a.draft->>'again', '')::int, updated_at = now()
  where id = p_id;
  insert into audit_log (workspace_id, actor, action, target, data) values (p_ws, p_by, 'automation.published', p_id::text, jsonb_build_object('version', ver));
  perform enqueue_job(p_ws, 'campaign_send', p_ws::text, '{"lane": "bulk"}', 0, 3);
  return jsonb_build_object('version', ver, 'was', a.status);
end;
$$;

-- Hold it: nobody new comes in, and everyone inside keeps their place.
create function mail.automation_pause(p_ws uuid, p_id uuid) returns void
language plpgsql security definer set search_path = mail, public as $$
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  update automations set status = 'paused', paused_why = null, updated_at = now() where id = p_id and workspace_id = p_ws and status = 'live';
  if not found then raise exception 'This automation isn''t live'; end if;
  insert into audit_log (workspace_id, actor, action, target) values (p_ws, auth.uid(), 'automation.paused', p_id::text);
end;
$$;

-- On again with the version it had.
create function mail.automation_resume(p_ws uuid, p_id uuid) returns void
language plpgsql security definer set search_path = mail, public as $$
declare
  a automations;
  v automation_versions;
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  select * into a from automations where id = p_id and workspace_id = p_ws and status = 'paused' for update;
  if not found then raise exception 'This automation isn''t paused'; end if;
  select * into v from automation_versions where automation_id = p_id and version = a.live_version;
  perform automation_check(p_ws, v.body, v.flow);
  update automations set status = 'live', paused_why = null, updated_at = now() where id = p_id;
  insert into audit_log (workspace_id, actor, action, target) values (p_ws, auth.uid(), 'automation.resumed', p_id::text);
  perform enqueue_job(p_ws, 'campaign_send', p_ws::text, '{"lane": "bulk"}', 0, 3);
end;
$$;

-- People out: their email still in line is skipped, and given back to the plan by its own trigger.
create function mail.automation_out(p_runs uuid[], p_why text) returns integer
language plpgsql security definer set search_path = mail, public as $$
declare
  n int;
begin
  update email_messages set status = 'skipped', skip_reason = 'canceled'
  where id in (select message_id from automation_runs where id = any (p_runs) and status = 'active') and status = 'queued';
  update automation_runs set status = 'left', why = left(p_why, 300), ended_at = now(), waits = null where id = any (p_runs) and status = 'active';
  get diagnostics n = row_count;
  return n;
end;
$$;

create function mail.automation_take_out(p_ws uuid, p_run uuid) returns void
language plpgsql security definer set search_path = mail, public as $$
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  if not exists (select 1 from automation_runs where id = p_run and workspace_id = p_ws) then raise exception 'Person not found'; end if;
  perform automation_out(array[p_run], 'Taken out by hand');
end;
$$;

-- One that never went live goes for good. The rest leave the list and let everyone out, and what they sent stays in the log.
create function mail.automation_delete(p_ws uuid, p_id uuid) returns void
language plpgsql security definer set search_path = mail, public as $$
declare
  a automations;
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  select * into a from automations where id = p_id and workspace_id = p_ws and status <> 'archived' for update;
  if not found then raise exception 'Automation not found'; end if;
  if a.status = 'live' then raise exception 'Pause it first'; end if;
  if a.live_version is null then
    delete from emails where id in (select email_id from automation_emails where automation_id = p_id);
    delete from automations where id = p_id;
  else
    perform automation_out(array(select id from automation_runs where automation_id = p_id and status = 'active'), 'The automation was deleted');
    update automations set status = 'archived', updated_at = now() where id = p_id;
  end if;
  insert into audit_log (workspace_id, actor, action, target, data) values (p_ws, auth.uid(), 'automation.deleted', p_id::text, jsonb_build_object('name', a.name));
end;
$$;

-- Coming in -----------------------------------------------------------------------------------------------------------

-- Starts every live automation this trigger is for, for these contacts. Blocked people don't start one, and nobody
-- starts one they're inside, or did before unless it lets them again.
create function mail.automation_enter(p_ws uuid, p_kind text, p_ref text, p_contacts uuid[], p_data jsonb default '{}') returns integer
language plpgsql security definer set search_path = mail, public as $$
declare
  n int;
begin
  insert into automation_runs (workspace_id, automation_id, version, contact_id, at_step, data)
  select p_ws, a.id, v.version, c.id, v.start, coalesce(p_data, '{}')
  from automations a join automation_versions v on v.automation_id = a.id and v.version = a.live_version
  join contacts c on c.workspace_id = p_ws and c.id = any (p_contacts)
  where a.workspace_id = p_ws and a.status = 'live' and a.trigger_kind = p_kind
    and case p_kind when 'click' then a.trigger_ref = '' or position(lower(a.trigger_ref) in lower(p_ref)) > 0 else a.trigger_ref = p_ref end
    and not exists (select 1 from suppressions s where s.workspace_id = p_ws and s.email_clean = c.email)
    and not exists (select 1 from automation_runs r where r.contact_id = c.id and r.automation_id = a.id
      and (r.status = 'active' or a.again_days is null or r.entered_at > now() - make_interval(days => a.again_days)))
  on conflict (automation_id, contact_id) where (status = 'active') do nothing;
  get diagnostics n = row_count;
  if n > 0 then perform enqueue_job(p_ws, 'campaign_send', p_ws::text, '{"lane": "bulk"}', 0, 3); end if;
  return n;
end;
$$;

-- Joined a list: by hand, in an import, from the API or in another automation.
create function mail.automation_joined() returns trigger
language plpgsql security definer set search_path = mail, public as $$
declare
  r record;
begin
  for r in
    select j.workspace_id, j.list_id, array_agg(j.contact_id) as people from joined j
    where exists (select 1 from automations a where a.workspace_id = j.workspace_id and a.status = 'live' and a.trigger_kind = 'list' and a.trigger_ref = j.list_id::text)
    group by 1, 2
  loop
    perform automation_enter(r.workspace_id, 'list', r.list_id::text, r.people);
  end loop;
  return null;
end;
$$;
create trigger list_members_joined after insert on mail.list_members referencing new table as joined for each statement execute function mail.automation_joined();

-- A click by a person: it starts automations, and moves on whoever waits for one. The link always opens, whatever
-- happens here.
create function mail.automation_clicked() returns trigger
language plpgsql security definer set search_path = mail, public as $$
declare
  m email_messages;
  url text;
  who uuid;
begin
  begin
    select * into m from email_messages where id = new.message_id;
    if m.id is null or m.test then return null; end if;
    update automation_runs set next_at = now() where message_id = m.id and status = 'active' and waits = 'click';
    if found then perform enqueue_job(m.workspace_id, 'campaign_send', m.workspace_id::text, '{"lane": "bulk"}', 0, 3); end if;
    if exists (select 1 from automations a where a.workspace_id = m.workspace_id and a.status = 'live' and a.trigger_kind = 'click') then
      select (coalesce((select s.links from email_link_sets s where s.email_id = m.email_id and s.id = m.link_set), e.links))[(new.data->>'link')::int + 1] into url from emails e where e.id = m.email_id;
      select id into who from contacts where workspace_id = m.workspace_id and email = lower(m.to_email);
      if who is not null and url is not null then perform automation_enter(m.workspace_id, 'click', url, array[who]); end if;
    end if;
  exception when others then
    raise warning 'automation_clicked: %', sqlerrm;
  end;
  return null;
end;
$$;
create trigger email_events_clicked after insert on mail.email_events for each row
  when (new.kind = 'clicked' and (new.data->>'human')::boolean) execute function mail.automation_clicked();

-- An event from the customer's app: keeps the contact, takes out whoever it ends, then starts what it starts. Asked
-- again with the same key, it answers as before and does nothing.
create function mail.event_take(p_ws uuid, p_name text, p_email text, p_data jsonb default '{}', p_contact jsonb default '{}', p_key text default null) returns jsonb
language plpgsql security definer set search_path = mail, public as $$
declare
  addr text := contact_email(p_email);
  c contacts;
  o jsonb := case when jsonb_typeof(p_contact) = 'object' then p_contact else '{}' end;
  fresh boolean;
  d jsonb := contact_fields(p_data);
  k text := nullif(left(btrim(p_key), 200), '');
  ev app_events;
  n int;
begin
  perform audience_may(p_ws);
  if addr is null then raise exception 'Check this address'; end if;
  if coalesce(p_name, '') !~ '^[A-Za-z0-9][A-Za-z0-9_.:-]{0,59}$' then raise exception 'Name the event with letters, digits, dots, dashes and underscores, up to 60'; end if;
  if length(d::text) > 10000 then raise exception 'Keep the properties under 10,000 characters'; end if;
  -- One event for a person at a time, so two together can't both start the same automation.
  perform pg_advisory_xact_lock(hashtextextended('event:' || p_ws::text || addr, 0));
  if k is not null then
    -- The same key for two people at once is one event too.
    perform pg_advisory_xact_lock(hashtextextended('event_key:' || p_ws::text || k, 0));
    select * into ev from app_events where workspace_id = p_ws and key = k;
    if found then return jsonb_build_object('id', ev.id, 'name', ev.name, 'email', ev.email, 'started', ev.started, 'repeat', true); end if;
  end if;
  insert into contacts as x (workspace_id, email, first_name, last_name, company, title, fields, source)
  values (p_ws, addr, left(nullif(btrim(o->>'first_name'), ''), 100), left(nullif(btrim(o->>'last_name'), ''), 100), left(nullif(btrim(o->>'company'), ''), 200), left(nullif(btrim(o->>'title'), ''), 200), contact_fields(o->'fields'), 'api')
  on conflict (workspace_id, email) do update set
    first_name = coalesce(excluded.first_name, x.first_name), last_name = coalesce(excluded.last_name, x.last_name), company = coalesce(excluded.company, x.company),
    title = coalesce(excluded.title, x.title), fields = contact_fields(x.fields || excluded.fields), updated_at = case when o = '{}' then x.updated_at else now() end
  returning x.* into c;
  fresh := c.created_at = now();
  if fresh and (select count(*) from contacts where workspace_id = p_ws) > 1000000 then raise exception 'A workspace can have up to 1,000,000 contacts'; end if;
  perform automation_out(array(select r.id from automation_runs r join automation_versions v on v.automation_id = r.automation_id and v.version = r.version
    where r.contact_id = c.id and r.status = 'active' and v.stop_event = p_name), 'Event: ' || p_name);
  n := automation_enter(p_ws, 'event', p_name, array[c.id], d);
  insert into app_events (workspace_id, name, email, data, key, started) values (p_ws, p_name, addr, d, k, n) returning * into ev;
  return jsonb_build_object('id', ev.id, 'name', p_name, 'email', addr, 'started', n, 'repeat', false);
end;
$$;

-- Going through -------------------------------------------------------------------------------------------------------

-- One email of the month's plan, or false when it's used up. The owners hear at 80 and 100 percent, as for any send.
create function mail.month_take(p_ws uuid) returns boolean
language plpgsql security definer set search_path = mail, public as $$
declare
  capn int := tx_month_cap(workspace_plan(p_ws));
  used int;
  warn int;
  share int;
begin
  insert into tx_month (workspace_id, month, sends) values (p_ws, date_trunc('month', now())::date, 1)
  on conflict (workspace_id, month) do update set sends = tx_month.sends + 1 where tx_month.sends < capn
  returning sends, warned into used, warn;
  if used is null then return false; end if;
  share := case when used >= capn then 100 when used >= ceil(capn * 0.8) then 80 end;
  if share > warn then
    update tx_month set warned = share where workspace_id = p_ws and month = date_trunc('month', now())::date;
    perform enqueue_job(p_ws, 'sending_note', 'tx_limit:' || to_char(now(), 'YYYY-MM') || ':' || share, jsonb_build_object('about', 'tx_limit', 'share', share), 0, 3);
  end if;
  return true;
end;
$$;

-- Paused by the app, with the reason, and the owners hear about it once.
create function mail.automation_hold(p_ws uuid, p_id uuid, p_why text) returns void
language plpgsql security definer set search_path = mail, public as $$
begin
  update automations set status = 'paused', paused_why = left(p_why, 300) where id = p_id and workspace_id = p_ws and status = 'live';
  if found then
    insert into audit_log (workspace_id, action, target, data) values (p_ws, 'automation.held', p_id::text, jsonb_build_object('why', left(p_why, 300)));
    perform enqueue_job(p_ws, 'sending_note', 'automation_held:' || p_id, jsonb_build_object('about', 'automation_held', 'automation_id', p_id), 0, 5);
  end if;
end;
$$;

-- One person, as far as they can go now. A raised message holds the automation: nothing here is kept, and they start
-- from the same step when it's on again.
create function mail.automation_advance(p_run uuid) returns void
language plpgsql security definer set search_path = mail, public as $$
declare
  r automation_runs;
  f jsonb;
  s jsonb;
  c contacts;
  m email_messages;
  k text;
  path text;
  to_ text;
  off text;
  yes boolean;
begin
  select * into r from automation_runs where id = p_run;
  select flow into f from automation_versions where automation_id = r.automation_id and version = r.version;
  select * into c from contacts where id = r.contact_id;
  select reason into off from suppressions where workspace_id = r.workspace_id and email_clean = c.email;
  if off is not null then
    perform automation_out(array[r.id], case off when 'unsubscribed' then 'Unsubscribed' when 'complained' then 'Marked an email as spam' when 'manual' then 'Blocked' else 'Bounced' end);
    return;
  end if;
  -- What the event carried reads like the contact's own fields.
  c.fields := c.fields || r.data;
  for i in 1..60 loop
    s := f->r.at_step;
    if r.at_step is null or s is null or s->>'kind' = 'end' then
      if s is not null then insert into automation_log (run_id, step_id, automation_id, workspace_id) values (r.id, r.at_step, r.automation_id, r.workspace_id) on conflict do nothing; end if;
      update automation_runs set status = 'done', at_step = r.at_step, message_id = r.message_id, waits = null, ended_at = now() where id = r.id;
      return;
    end if;
    k := s->>'kind';
    path := null;
    to_ := s->>'next';
    if r.waits is null then
      insert into automation_log (run_id, step_id, automation_id, workspace_id) values (r.id, r.at_step, r.automation_id, r.workspace_id) on conflict do nothing;
    end if;

    if k = 'email' then
      if r.waits is null then
        if not month_take(r.workspace_id) then raise exception 'Your plan''s emails for this month are used up'; end if;
        insert into email_messages (workspace_id, email_id, to_email, dedupe, vars, tx_counted)
        values (r.workspace_id, (s->>'email_id')::uuid, c.email, 'auto:' || r.id || ':' || r.at_step, contact_vars(c), true) returning id into r.message_id;
        update automation_log set message_id = r.message_id where run_id = r.id and step_id = r.at_step;
        update send_settings set tx_started_at = now() where workspace_id = r.workspace_id and tx_started_at is null;
        r.waits := 'email';
      end if;
      -- The next step's clock starts once it has gone; its status wakes this run.
      select * into m from email_messages where id = r.message_id;
      if m.status in ('queued', 'sending') then
        update automation_runs set at_step = r.at_step, message_id = r.message_id, waits = 'email', next_at = now() + interval '1 hour', until = null, tries = 0 where id = r.id;
        return;
      end if;
    elsif k = 'wait' then
      if r.waits is null then
        update automation_runs set at_step = r.at_step, message_id = r.message_id, waits = 'time', next_at = now() + automation_span(s), until = null, tries = 0 where id = r.id;
        return;
      end if;
    elsif k = 'click' then
      select * into m from email_messages where id = r.message_id;
      if m.first_click_at is not null then
        path := 'yes';
      elsif m.sent_at is null or r.until <= now() then
        path := 'no';
      else
        update automation_runs set at_step = r.at_step, message_id = r.message_id, waits = 'click', until = coalesce(r.until, now() + make_interval(days => (s->>'days')::int)),
          next_at = coalesce(r.until, now() + make_interval(days => (s->>'days')::int)), tries = 0 where id = r.id;
        return;
      end if;
    elsif k = 'branch' then
      execute 'select ' || segment_sql(r.workspace_id, s) || ' from (select ($1::mail.contacts).*) c' into yes using c;
      path := case when yes then 'yes' else 'no' end;
    elsif k = 'split' then
      path := case when random() * 100 < (s->>'percent')::int then 'yes' else 'no' end;
    elsif k = 'list' then
      if s->>'action' = 'add' then
        insert into list_members (workspace_id, list_id, contact_id) select r.workspace_id, l.id, c.id from lists l where l.id = (s->>'list_id')::uuid and l.workspace_id = r.workspace_id on conflict do nothing;
      else
        delete from list_members where list_id = (s->>'list_id')::uuid and contact_id = c.id and workspace_id = r.workspace_id;
      end if;
    elsif k = 'webhook' then
      perform automation_webhook(r, s, c);
    end if;

    if path is not null then
      update automation_log set result = path where run_id = r.id and step_id = r.at_step;
      to_ := s->>path;
    end if;
    r.at_step := to_;
    r.waits := null;
    r.until := null;
  end loop;
  raise exception 'This automation has too many steps in a row';
end;
$$;

-- A webhook step: the person and where they are, to one of the workspace's endpoints, signed and tried again like its events.
create function mail.automation_webhook(r mail.automation_runs, s jsonb, c mail.contacts) returns void
language plpgsql security definer set search_path = mail, public as $$
declare
  did uuid;
begin
  insert into webhook_deliveries (workspace_id, endpoint_id, event, ref, body, frozen)
  select r.workspace_id, e.id, 'automation.step', 'auto:' || r.id || ':' || r.at_step, jsonb_build_object('id', 'evt_' || replace(gen_random_uuid()::text, '-', ''), 'type', 'automation.step', 'event', 'automation.step',
    'created_at', now(), 'workspace_id', r.workspace_id, 'test', false, 'data', jsonb_build_object(
      'automation', jsonb_build_object('id', r.automation_id, 'name', (select name from automations where id = r.automation_id)), 'step', r.at_step,
      'contact', jsonb_build_object('id', c.id, 'email', c.email, 'first_name', c.first_name, 'last_name', c.last_name, 'company', c.company, 'title', c.title, 'fields', c.fields),
      'entered_at', r.entered_at)), true
  from webhook_endpoints e where e.id = (s->>'endpoint_id')::uuid and e.workspace_id = r.workspace_id and e.active
  on conflict (endpoint_id, ref) where ref is not null do nothing returning id into did;
  if did is null then
    update automation_log set result = 'off' where run_id = r.id and step_id = r.at_step;
  else
    perform enqueue_job(r.workspace_id, 'webhook_deliver', did::text, jsonb_build_object('delivery_id', did, 'lane', 'bulk'), 0, 9);
  end if;
end;
$$;

-- The next people who are due. True when there may be more.
create function mail.automations_step(p_ws uuid, p_many integer default 200) returns boolean
language plpgsql security definer set search_path = mail, public as $$
declare
  r record;
  n int := 0;
  held uuid[] := '{}';
begin
  if coalesce((select campaigns_paused from send_settings where workspace_id = p_ws), false) then return false; end if;
  if workspace_plan(p_ws) = 'free' then
    perform automation_hold(p_ws, a.id, 'Automations need a paid plan') from automations a where a.workspace_id = p_ws and a.status = 'live'
      and exists (select 1 from automation_runs x where x.automation_id = a.id and x.status = 'active' and x.next_at <= now());
    return false;
  end if;
  for r in
    select x.id, x.automation_id, x.tries from automation_runs x join automations a on a.id = x.automation_id and a.status = 'live'
    where x.workspace_id = p_ws and x.status = 'active' and x.next_at <= now()
    order by x.next_at limit p_many for update of x skip locked
  loop
    n := n + 1;
    continue when r.automation_id = any (held);
    begin
      perform automation_advance(r.id);
    exception
      when raise_exception then
        held := held || r.automation_id;
        perform automation_hold(p_ws, r.automation_id, sqlerrm);
      when others then
        update automation_runs set tries = tries + 1, next_at = now() + make_interval(mins => 5 * (r.tries + 1)), why = left(sqlerrm, 300),
          status = case when r.tries >= 4 then 'failed' else status end, ended_at = case when r.tries >= 4 then now() end where id = r.id;
    end;
  end loop;
  return n >= p_many;
end;
$$;

-- An automation's email went, or didn't: whoever it was for goes on.
create function mail.automation_email_went() returns trigger
language plpgsql security definer set search_path = mail, public as $$
begin
  update automation_runs set next_at = now() where message_id = new.id and status = 'active' and waits = 'email';
  return null;
end;
$$;
create trigger email_messages_automation after update of status on mail.email_messages for each row
  when (new.dedupe like 'auto:%' and old.status in ('queued', 'sending') and new.status not in ('queued', 'sending')) execute function mail.automation_email_went();

-- The next automation emails for the worker, before any campaign's: a welcome shouldn't wait for a newsletter. Same
-- shape and same rules as campaign_claim.
create function mail.automation_claim(p_ws uuid, p_limit integer default 14) returns jsonb
language plpgsql security definer set search_path = mail, public as $$
declare
  s send_settings;
  room int;
  m record;
  g jsonb;
  d sending_domains;
  out jsonb := '[]';
  seen int := 0;
  held uuid[] := '{}';
begin
  perform pg_advisory_xact_lock(hashtextextended('campaign_claim:' || p_ws::text, 0));
  select * into s from send_settings where workspace_id = p_ws;
  if s.workspace_id is null or s.campaigns_paused or workspace_plan(p_ws) = 'free' then return out; end if;
  room := campaign_day_room(p_ws);
  if room <= 0 then return out; end if;
  for m in
    select x.id, x.to_email, x.vars, x.attempts, e.id as email_id, e.subject, e.preheader, e.html, e.text, e.links, e.kind, a.id as automation_id,
      coalesce(e.from_name, s.from_name) as from_name, lower(coalesce(e.from_email, s.from_email)) as from_addr, coalesce(e.reply_to, s.reply_to) as reply_to
    from automations a join automation_emails l on l.automation_id = a.id and l.source_id is not null join emails e on e.id = l.email_id
    join email_messages x on x.workspace_id = p_ws and x.email_id = e.id and not x.tx and x.status = 'queued' and x.send_after <= now()
    where a.workspace_id = p_ws and a.status = 'live'
    order by x.send_after, x.id
    limit least(greatest(coalesce(p_limit, 14), 1), room, 200)
    for update of x skip locked
  loop
    seen := seen + 1;
    continue when m.automation_id = any (held);
    g := email_guard(m.id);
    if g is null and not exists (select 1 from contacts where workspace_id = p_ws and email = m.to_email) then g := '{"reason": "erased"}'; end if;
    if g is null then
      select * into d from send_domain_for(p_ws, m.from_addr, false);
      update email_messages set status = 'sending', claimed_at = now(), attempts = m.attempts + 1 where id = m.id;
      out := out || jsonb_build_array(jsonb_build_object('id', m.id, 'to', m.to_email, 'email_id', m.email_id, 'kind', m.kind, 'marketing', true,
        'subject', m.subject, 'preheader', m.preheader, 'html', m.html, 'text', m.text, 'links', to_jsonb(m.links), 'from_name', m.from_name, 'from_email', m.from_addr,
        'reply_to', m.reply_to, 'address', s.address, 'topic', null, 'mail_from', d.mail_from,
        'provider', case when d.provider = 'ses' and (d.ses_status = 'verified' or d.provider_id is null) then 'ses' else 'resend' end,
        'per_second', s.per_second, 'attempts', m.attempts + 1, 'vars', m.vars));
    elsif g ? 'retry_at' then
      update email_messages set send_after = (g->>'retry_at')::timestamptz where id = m.id;
    elsif g->>'reason' = 'no_domain' then
      held := held || m.automation_id;
      perform automation_hold(p_ws, m.automation_id, format('%s isn''t verified in Domains', split_part(m.from_addr, '@', 2)));
    else
      update email_messages set status = 'skipped', skip_reason = g->>'reason' where id = m.id;
    end if;
  end loop;
  -- Null when it only skipped people: there may be more.
  return case when out = '[]' and seen > 0 then null else out end;
end;
$$;

-- Reading -------------------------------------------------------------------------------------------------------------

create function mail.automations_overview(p_ws uuid) returns jsonb
language plpgsql stable security definer set search_path = mail, public as $$
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  return coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at desc) from (
    select a.id, a.name, a.status, a.paused_why, a.draft->'trigger' as trigger, a.created_at, a.updated_at,
      (select count(*) from jsonb_object_keys(automation_flow(a.draft->'steps'))) as steps,
      (select count(*) from automation_runs r where r.automation_id = a.id and r.status = 'active') as inside,
      (select count(*) from automation_runs r where r.automation_id = a.id) as entered,
      m.sent, m.delivered, m.opened, m.clicked
    from automations a left join lateral (
      select count(*) filter (where x.sent_at is not null) as sent, count(*) filter (where x.delivered_at is not null) as delivered,
        count(*) filter (where x.first_open_at is not null and not x.bot_open) as opened, count(*) filter (where x.first_click_at is not null) as clicked
      from automation_emails l join email_messages x on x.workspace_id = p_ws and x.email_id = l.email_id and not x.tx where l.automation_id = a.id and l.source_id is not null) m on true
    where a.workspace_id = p_ws and a.status <> 'archived') x), '[]');
end;
$$;

create function mail.automation_get(p_ws uuid, p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = mail, public as $$
declare
  a automations;
  v automation_versions;
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  select * into a from automations where id = p_id and workspace_id = p_ws and status <> 'archived';
  if not found then return null; end if;
  select * into v from automation_versions where automation_id = p_id and version = a.live_version;
  return jsonb_build_object('id', a.id, 'name', a.name, 'status', a.status, 'paused_why', a.paused_why, 'draft', a.draft, 'draft_rev', a.draft_rev, 'live_version', a.live_version,
    'live_body', v.body, 'live_revs', coalesce(v.revs, '{}'), 'created_at', a.created_at, 'updated_at', a.updated_at,
    'emails', coalesce((select jsonb_agg(jsonb_build_object('id', e.id, 'name', e.name, 'subject', e.subject, 'preheader', e.preheader, 'from_name', e.from_name, 'from_email', e.from_email,
      'reply_to', e.reply_to, 'draft_rev', e.draft_rev, 'doc', e.doc, 'sample_data', e.sample_data,
      'domain_ready', (send_domain_for(p_ws, lower(coalesce(e.from_email, s.from_email, '')), false)).id is not null))
      from automation_emails l join emails e on e.id = l.email_id left join send_settings s on s.workspace_id = p_ws
      where l.automation_id = p_id and l.source_id is null), '[]'));
end;
$$;

-- How each step did: how many reached it, who's there now, which path they took, and what became of its emails.
create function mail.automation_stats(p_ws uuid, p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = mail, public as $$
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  if not exists (select 1 from automations where id = p_id and workspace_id = p_ws) then raise exception 'Automation not found'; end if;
  return (select jsonb_build_object('entered', count(*), 'inside', count(*) filter (where status = 'active'), 'done', count(*) filter (where status = 'done'),
      'left', count(*) filter (where status in ('left', 'failed'))) from automation_runs where automation_id = p_id)
    || jsonb_build_object('steps', coalesce((select jsonb_object_agg(x.step_id, to_jsonb(x) - 'step_id') from (
      select l.step_id, count(*) as reached, count(*) filter (where r.status = 'active' and r.at_step = l.step_id) as here,
        count(*) filter (where l.result = 'yes') as yes, count(*) filter (where l.result = 'no') as no,
        count(m.id) filter (where m.sent_at is not null) as sent, count(m.id) filter (where m.delivered_at is not null) as delivered,
        count(m.id) filter (where m.first_open_at is not null and not m.bot_open) as opened, count(m.id) filter (where m.first_click_at is not null) as clicked,
        count(m.id) filter (where m.status = 'bounced') as bounced,
        count(m.id) filter (where exists (select 1 from email_events v where v.message_id = m.id and v.kind = 'unsubscribed')) as unsubscribed
      from automation_log l join automation_runs r on r.id = l.run_id left join email_messages m on m.id = l.message_id
      where l.automation_id = p_id group by l.step_id) x), '{}'));
end;
$$;

-- Who went in, newest first.
create function mail.automation_people(p_ws uuid, p_id uuid, p_show text default 'all', p_q text default '', p_before timestamptz default null, p_before_id uuid default null, p_limit integer default 50) returns jsonb
language plpgsql stable security definer set search_path = mail, public as $$
declare
  q text := '%' || replace(replace(replace(lower(btrim(coalesce(p_q, ''))), '\', '\\'), '%', '\%'), '_', '\_') || '%';
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  return coalesce((select jsonb_agg(to_jsonb(x) order by x.entered_at desc, x.id desc) from (
    select r.id, r.contact_id, c.email, nullif(btrim(concat_ws(' ', c.first_name, c.last_name)), '') as name, r.status, r.why, r.waits, r.entered_at, r.ended_at,
      case when r.status = 'active' then coalesce(r.until, case when r.waits = 'time' then r.next_at end) end as next_at, v.flow->r.at_step as step
    from automation_runs r join contacts c on c.id = r.contact_id join automation_versions v on v.automation_id = r.automation_id and v.version = r.version
    where r.workspace_id = p_ws and r.automation_id = p_id and (p_before is null or (r.entered_at, r.id) < (p_before, p_before_id)) and c.email like q
      and case coalesce(p_show, 'all') when 'inside' then r.status = 'active' when 'done' then r.status = 'done' when 'left' then r.status in ('left', 'failed') else true end
    order by r.entered_at desc, r.id desc limit least(greatest(coalesce(p_limit, 50), 1), 200)) x), '[]');
end;
$$;

-- The events seen in the last 30 days, with the properties the last one carried, for the editor's menus.
create function mail.app_events_seen(p_ws uuid) returns jsonb
language plpgsql stable security definer set search_path = mail, public as $$
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  return coalesce((select jsonb_agg(to_jsonb(x) order by x.last_at desc) from (
    select name, count(*) as times, max(at) as last_at, coalesce(jsonb_path_query_array((array_agg(data order by at desc) filter (where data <> '{}'))[1], '$.keyvalue().key'), '[]') as props
    from (select * from app_events where workspace_id = p_ws order by at desc limit 5000) e group by name order by max(at) desc limit 100) x), '[]');
end;
$$;

-- The functions before this one, with automations in them ------------------------------------------------------------

-- An automation's email has the same settings as a campaign's.
create or replace function mail.campaign_save(p_ws uuid, p_id uuid, p_values jsonb) returns void
language plpgsql security definer set search_path = mail, public as $$
declare
  e emails;
  f text := lower(btrim(coalesce(p_values->>'from_email', '')));
  r text := lower(btrim(coalesce(p_values->>'reply_to', '')));
  ok constant text := '^[^@\s"<>]+@[^@\s"<>]+\.[^@\s"<>]+$';
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  if p_values is null or jsonb_typeof(p_values) <> 'object' then raise exception 'Send an object'; end if;
  select * into e from emails where id = p_id and workspace_id = p_ws and kind in ('broadcast', 'journey') for update;
  if not found then raise exception 'Email not found'; end if;
  if e.status <> 'draft' and p_values - 'name' <> '{}' then raise exception 'This email is not a draft anymore'; end if;
  if f <> '' then
    if f !~ ok then raise exception 'Check the From address'; end if;
    if not exists (select 1 from sending_domains d where d.workspace_id = p_ws and (split_part(f, '@', 2) = d.domain or split_part(f, '@', 2) like '%.' || d.domain)) then
      raise exception 'Add % in Domains first', split_part(f, '@', 2);
    end if;
  end if;
  if r <> '' and r !~ ok then raise exception 'Check the reply address'; end if;
  if p_values ? 'audience' then
    perform audience_sql(p_ws, p_values->'audience');
    update campaigns set audience = p_values->'audience' where email_id = p_id;
  end if;
  update emails set
    name = coalesce(left(nullif(btrim(p_values->>'name'), ''), 200), name),
    subject = case when p_values ? 'subject' then left(btrim(regexp_replace(coalesce(p_values->>'subject', ''), '[\r\n\t]+', ' ', 'g')), 300) else subject end,
    preheader = case when p_values ? 'preheader' then left(btrim(coalesce(p_values->>'preheader', '')), 300) else preheader end,
    -- The design keeps the preview text too, and it's the one that's sent.
    doc = case when p_values ? 'preheader' and doc is not null then jsonb_set(doc, '{settings}', coalesce(doc->'settings', '{}') || jsonb_build_object('preheader', left(btrim(coalesce(p_values->>'preheader', '')), 300))) else doc end,
    from_name = case when p_values ? 'from_name' then left(nullif(btrim(regexp_replace(p_values->>'from_name', '[\r\n\t]+', ' ', 'g')), ''), 80) else from_name end,
    from_email = case when p_values ? 'from_email' then nullif(f, '') else from_email end,
    reply_to = case when p_values ? 'reply_to' then nullif(r, '') else reply_to end,
    draft_rev = draft_rev + 1, updated_at = now(), updated_by = auth.uid()
  where id = p_id;
end;
$$;

create or replace function mail.campaign_test(p_ws uuid, p_id uuid, p_to text[], p_vars jsonb, p_build jsonb) returns jsonb
language plpgsql security definer set search_path = mail, public as $$
declare
  e emails;
  s send_settings := send_settings_of(p_ws);
  addr text;
  t text;
  out jsonb := '[]';
  mid uuid;
begin
  select * into e from emails where id = p_id and workspace_id = p_ws and kind in ('broadcast', 'journey') and status = 'draft' for update;
  if not found then raise exception 'This email is not a draft anymore'; end if;
  if cardinality(coalesce(p_to, '{}')) not between 1 and 5 then raise exception 'Send a test to 1 to 5 people'; end if;
  if s.tx_paused then raise exception 'Sending is paused for this workspace'; end if;
  addr := lower(coalesce(e.from_email, s.from_email, ''));
  if addr = '' then raise exception 'Select who it''s from'; end if;
  if addr <> coalesce(test_sender(), '') and (send_domain_for(p_ws, addr, false)).id is null then raise exception '% isn''t verified in Domains', split_part(addr, '@', 2); end if;
  if (select count(*) from email_messages where workspace_id = p_ws and email_id = p_id and test and created_at > now() - interval '1 day') + cardinality(p_to) > 50 then
    raise exception 'Up to 50 tests a day';
  end if;
  update emails set html = p_build->>'html', text = coalesce(p_build->>'text', ''), links = array(select jsonb_array_elements_text(coalesce(p_build->'links', '[]'))),
    preheader = coalesce(p_build->>'preheader', preheader), built_rev = (p_build->>'rev')::int where id = p_id;
  foreach t in array p_to loop
    t := lower(btrim(t));
    if not is_member_address(p_ws, t) then raise exception 'Tests go to people in your workspace. % isn''t one.', t; end if;
    insert into email_messages (workspace_id, email_id, to_email, dedupe, vars, tx, test, tx_extra)
    values (p_ws, p_id, t, 'camptest:' || gen_random_uuid(), coalesce(p_vars, '{}'), true, true, jsonb_build_object('subject', left('[Test] ' || e.subject, 300)))
    returning id into mid;
    out := out || jsonb_build_array(jsonb_build_object('id', mid, 'to', t));
  end loop;
  perform enqueue_job(p_ws, 'send', p_ws::text, '{}', 0, 3);
  return out;
end;
$$;

create or replace function mail.email_draft_save(p_ws uuid, p_id uuid, p_name text, p_subject text, p_preheader text, p_doc jsonb, p_rev integer DEFAULT NULL::integer) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  eid uuid;
  e emails;
  n text := left(coalesce(nullif(btrim(p_name), ''), 'Untitled email'), 200);
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  if p_doc is not null and jsonb_typeof(p_doc) <> 'object' then raise exception 'The email is not valid'; end if;
  if p_id is null then
    if (select count(*) from emails where workspace_id = p_ws and kind = 'transactional' and status <> 'archived') >= 200 then raise exception 'Up to 200 transactional emails'; end if;
    insert into emails (workspace_id, slug, marketing, name, kind, subject, preheader, html, text, doc, status, created_by, updated_by)
    values (p_ws, email_slug_free(p_ws, n), false, n, 'transactional', left(coalesce(btrim(p_subject), ''), 300), left(coalesce(p_preheader, ''), 300), '', '', p_doc, 'draft', auth.uid(), auth.uid())
    returning id into eid;
  else
    select * into e from emails
    where id = p_id and workspace_id = p_ws and status = 'draft' and kind in ('transactional', 'broadcast', 'journey')
    for update;
    if e.id is null then raise exception 'This email is not a draft anymore'; end if;
    -- Someone else saved since this editor last read it (177): refused, and the editor takes their copy. A save of the
    -- same person's (another tab, Tia, a paste) is never a conflict.
    if p_rev is not null and p_rev <> e.draft_rev and e.updated_by is distinct from auth.uid() then
      raise exception 'Changed elsewhere';
    end if;
    update emails set name = n, subject = left(coalesce(btrim(p_subject), ''), 300), preheader = left(coalesce(p_preheader, ''), 300), doc = p_doc,
      updated_at = now(), updated_by = auth.uid(), draft_rev = draft_rev + 1
    where id = e.id
    returning id into eid;
  end if;
  return eid;
end;
$$;

create or replace function mail.email_version_save(p_ws uuid, p_email uuid, p_note text) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  e record;
  last_doc jsonb;
  vid uuid;
  r text := 'em:' || p_email::text;
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  select doc, subject into e from emails where id = p_email and workspace_id = p_ws and kind in ('transactional', 'broadcast', 'journey');
  if not found or e.doc is null then raise exception 'Email not found'; end if;
  select doc into last_doc from email_versions where workspace_id = p_ws and ref = r order by created_at desc limit 1;
  if last_doc is not null and last_doc = e.doc then return null; end if;
  insert into email_versions (workspace_id, ref, doc, subject, note, by_ai, created_by)
  values (p_ws, r, e.doc, left(coalesce(e.subject, ''), 200), left(coalesce(nullif(btrim(p_note), ''), 'Edited'), 300), false, auth.uid())
  returning id into vid;
  delete from email_versions where id in (select id from email_versions where workspace_id = p_ws and ref = r order by created_at desc offset 50);
  return vid;
end;
$$;

create or replace function mail.transactional_sample_save(p_ws uuid, p_id uuid, p_sample jsonb) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  if p_sample is not null and (jsonb_typeof(p_sample) <> 'object' or length(p_sample::text) > 10000) then raise exception 'The sample must be a JSON object'; end if;
  update emails set sample_data = p_sample, updated_at = now(), updated_by = auth.uid() where id = p_id and workspace_id = p_ws and kind in ('transactional', 'broadcast', 'journey');
  if not found then raise exception 'Email not found'; end if;
end;
$$;

create or replace function mail.sending_note_info(p_ws uuid, p_payload jsonb) RETURNS jsonb
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  about text := p_payload->>'about';
  d sending_domains;
  s send_settings;
  base jsonb := jsonb_build_object('workspace', (select name from workspaces where id = p_ws), 'owners', (select coalesce(jsonb_agg(u.email), '[]') from workspace_members m join auth.users u on u.id = m.user_id where m.workspace_id = p_ws and m.role in ('owner', 'admin')));
begin
  if about in ('domain_failing', 'domain_off') then
    select * into d from sending_domains where id = (p_payload->>'domain_id')::uuid and workspace_id = p_ws;
    if d.id is null or (about = 'domain_failing' and d.failing_since is null) or (about = 'domain_off' and d.lost_at is null) then return null; end if;
    return base || jsonb_build_object('domain', d.domain, 'until', d.failing_since + domain_grace(), 'records', d.records);
  elsif about = 'tx_paused' then
    select * into s from send_settings where workspace_id = p_ws;
    if not coalesce(s.tx_paused, false) then return null; end if;
    return base || jsonb_build_object('reason', s.tx_paused_reason);
  elsif about = 'campaigns_paused' then
    select * into s from send_settings where workspace_id = p_ws;
    if not coalesce(s.campaigns_paused, false) then return null; end if;
    return base || jsonb_build_object('reason', s.campaigns_paused_reason);
  elsif about = 'campaign_held' then
    return (select base || jsonb_build_object('reason', c.paused_why, 'campaign', jsonb_build_object('id', e.id, 'name', e.name)) from campaigns c join emails e on e.id = c.email_id
      where c.email_id = (p_payload->>'email_id')::uuid and c.workspace_id = p_ws and c.paused and c.paused_why is not null);
  elsif about = 'automation_held' then
    return (select base || jsonb_build_object('reason', a.paused_why, 'automation', jsonb_build_object('id', a.id, 'name', a.name)) from automations a
      where a.id = (p_payload->>'automation_id')::uuid and a.workspace_id = p_ws and a.status = 'paused' and a.paused_why is not null);
  elsif about = 'tx_limit' then
    return base || jsonb_build_object('cap', tx_month_cap(workspace_plan(p_ws)),
      'sends', coalesce((select sends from tx_month where workspace_id = p_ws and month = date_trunc('month', now())::date), 0));
  end if;
  return null;
end;
$$;

-- A list a live automation needs can't go either.
create or replace function mail.audience_in_use() returns trigger
language plpgsql security definer set search_path = mail, public as $$
declare
  n text;
begin
  select e.name into n from campaigns c join emails e on e.id = c.email_id
  where c.workspace_id = old.workspace_id and (e.status = 'scheduled' or (e.status = 'sending' and not c.queued_all)) and c.audience::text like '%' || old.id || '%' limit 1;
  if n is not null and exists (select 1 from workspaces where id = old.workspace_id) then
    raise exception '% still sends to it. Cancel that campaign first.', n;
  end if;
  select a.name into n from automations a join automation_versions v on v.automation_id = a.id and v.version = a.live_version
  where a.workspace_id = old.workspace_id and a.status = 'live' and v.body::text like '%' || old.id || '%' limit 1;
  if n is not null and exists (select 1 from workspaces where id = old.workspace_id) then
    raise exception '% uses it. Pause that automation first.', n;
  end if;
  return old;
end;
$$;

-- And whoever is due in an automation. Events go after 30 days.
create or replace function mail.campaigns_due() returns integer
language plpgsql security definer set search_path = mail, public as $$
declare
  r record;
  n int := 0;
begin
  for r in
    select distinct c.workspace_id from campaigns c join emails e on e.id = c.email_id
    left join send_settings s on s.workspace_id = c.workspace_id
    where not c.paused and (not coalesce(s.campaigns_paused, false) or c.stopped_at is not null) and (e.status = 'sending' or (e.status = 'scheduled' and c.send_at <= now()))
    limit 500
  loop
    perform enqueue_job(r.workspace_id, 'campaign_send', r.workspace_id::text, '{"lane": "bulk"}', 0, 3);
    n := n + 1;
  end loop;
  for r in
    select distinct x.workspace_id from (
      select y.workspace_id from automation_runs y join automations a on a.id = y.automation_id and a.status = 'live' where y.status = 'active' and y.next_at <= now()
      union select a.workspace_id from automations a join automation_emails l on l.automation_id = a.id and l.source_id is not null
        join email_messages m on m.workspace_id = a.workspace_id and m.email_id = l.email_id and not m.tx and m.status = 'queued' and m.send_after <= now()
      where a.status = 'live') x
    left join send_settings s on s.workspace_id = x.workspace_id where not coalesce(s.campaigns_paused, false)
    limit 500
  loop
    perform enqueue_job(r.workspace_id, 'campaign_send', r.workspace_id::text, '{"lane": "bulk"}', 0, 3);
    n := n + 1;
  end loop;
  delete from app_events where id in (select id from app_events where at < now() - interval '30 days' limit 5000);
  return n;
end;
$$;

-- Nothing for people who aren't signed in, and no direct writes for people who are.
revoke all on mail.automations, mail.automation_versions, mail.automation_emails, mail.automation_runs, mail.automation_log, mail.app_events from anon, authenticated;
grant select on mail.automations, mail.automation_versions, mail.automation_emails, mail.automation_runs, mail.automation_log, mail.app_events to authenticated;
grant all on mail.automations, mail.automation_versions, mail.automation_emails, mail.automation_runs, mail.automation_log, mail.app_events to service_role;
revoke all on function mail.automation_flow(jsonb, text, integer),
  mail.automation_email_put(uuid, uuid, jsonb, uuid),
  mail.automation_email_add(uuid, uuid, jsonb, uuid),
  mail.automation_new(uuid, text, jsonb, jsonb, uuid),
  mail.automation_save(uuid, uuid, text, jsonb, integer),
  mail.automation_may_send(uuid),
  mail.automation_check(uuid, jsonb, jsonb),
  mail.automation_span(jsonb),
  mail.automation_publish(uuid, uuid, uuid, integer, jsonb),
  mail.automation_pause(uuid, uuid),
  mail.automation_resume(uuid, uuid),
  mail.automation_out(uuid[], text),
  mail.automation_take_out(uuid, uuid),
  mail.automation_delete(uuid, uuid),
  mail.automation_enter(uuid, text, text, uuid[], jsonb),
  mail.automation_joined(),
  mail.automation_clicked(),
  mail.event_take(uuid, text, text, jsonb, jsonb, text),
  mail.month_take(uuid),
  mail.automation_hold(uuid, uuid, text),
  mail.automation_advance(uuid),
  mail.automation_webhook(mail.automation_runs, jsonb, mail.contacts),
  mail.automations_step(uuid, integer),
  mail.automation_email_went(),
  mail.automation_claim(uuid, integer),
  mail.automations_overview(uuid),
  mail.automation_get(uuid, uuid),
  mail.automation_stats(uuid, uuid),
  mail.automation_people(uuid, uuid, text, text, timestamptz, uuid, integer),
  mail.app_events_seen(uuid)
  from public, anon, authenticated;
grant execute on function mail.automation_flow(jsonb, text, integer),
  mail.automation_email_put(uuid, uuid, jsonb, uuid),
  mail.automation_email_add(uuid, uuid, jsonb, uuid),
  mail.automation_new(uuid, text, jsonb, jsonb, uuid),
  mail.automation_save(uuid, uuid, text, jsonb, integer),
  mail.automation_may_send(uuid),
  mail.automation_check(uuid, jsonb, jsonb),
  mail.automation_span(jsonb),
  mail.automation_publish(uuid, uuid, uuid, integer, jsonb),
  mail.automation_pause(uuid, uuid),
  mail.automation_resume(uuid, uuid),
  mail.automation_out(uuid[], text),
  mail.automation_take_out(uuid, uuid),
  mail.automation_delete(uuid, uuid),
  mail.automation_enter(uuid, text, text, uuid[], jsonb),
  mail.automation_joined(),
  mail.automation_clicked(),
  mail.event_take(uuid, text, text, jsonb, jsonb, text),
  mail.month_take(uuid),
  mail.automation_hold(uuid, uuid, text),
  mail.automation_advance(uuid),
  mail.automation_webhook(mail.automation_runs, jsonb, mail.contacts),
  mail.automations_step(uuid, integer),
  mail.automation_email_went(),
  mail.automation_claim(uuid, integer),
  mail.automations_overview(uuid),
  mail.automation_get(uuid, uuid),
  mail.automation_stats(uuid, uuid),
  mail.automation_people(uuid, uuid, text, text, timestamptz, uuid, integer),
  mail.app_events_seen(uuid)
  to service_role;
grant execute on function mail.automation_email_add(uuid, uuid, jsonb, uuid),
  mail.automation_new(uuid, text, jsonb, jsonb, uuid),
  mail.automation_save(uuid, uuid, text, jsonb, integer),
  mail.automation_pause(uuid, uuid),
  mail.automation_resume(uuid, uuid),
  mail.automation_take_out(uuid, uuid),
  mail.automation_delete(uuid, uuid),
  mail.automations_overview(uuid),
  mail.automation_get(uuid, uuid),
  mail.automation_stats(uuid, uuid),
  mail.automation_people(uuid, uuid, text, text, timestamptz, uuid, integer),
  mail.app_events_seen(uuid)
  to authenticated;
set check_function_bodies = true;
notify pgrst, 'reload schema';
