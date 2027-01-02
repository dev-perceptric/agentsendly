-- Conversion goals and A/B tests for campaigns.
--   goal          an event from the app that says an email worked: {event, prop?, is?, days, value?}. On a campaign, or in an
--                 automation's draft beside its trigger. `prop` and `is` narrow it, `value` names a property with an amount.
--   goal_hits     one row for each message that led to its goal: once for a person in a campaign, and once for each time
--                 through an automation. Kept for good, unlike the events themselves (30 days).
--   ab            a campaign's test: {split: 'test' | 'half', share, by: 'opens' | 'clicks' | 'goal', hours}. Version B is
--                 an email of its own (b_email_id), and version A is the campaign's. In a test, everyone is queued at once
--                 and held (send_after = infinity). `share` percent go out, half with each version, and the better one goes
--                 to the rest. Both versions share one key for each person, so nobody can get both.
set check_function_bodies = false;

alter table mail.campaigns add column goal jsonb check (goal is null or jsonb_typeof(goal) = 'object'),
  add column ab jsonb check (ab is null or jsonb_typeof(ab) = 'object'),
  add column b_email_id uuid references mail.emails(id) on delete set null,
  -- How many people the test went to, once all of them are picked.
  add column ab_sent integer,
  -- When the winner is picked: set once the last test email has gone.
  add column ab_ends_at timestamptz,
  add column winner text check (winner in ('a', 'b'));
create unique index campaigns_b on mail.campaigns (b_email_id) where (b_email_id is not null);

create table mail.goal_hits (
  message_id uuid primary key references mail.email_messages(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  -- An automation's run, which counts once however many of its emails came before.
  run_id uuid unique references mail.automation_runs(id) on delete cascade,
  value numeric,
  at timestamptz not null default now()
);
create index goal_hits_workspace on mail.goal_hits (workspace_id);
alter table mail.goal_hits enable row level security;
create policy "members read" on mail.goal_hits for select to authenticated using (workspace_id = any ((select mail.my_workspaces())::uuid[]));
revoke all on mail.goal_hits from anon, authenticated;
grant select on mail.goal_hits to authenticated;
grant all on mail.goal_hits to service_role;

-- Goals ---------------------------------------------------------------------------------------------------------------

-- A goal with only the keys it has, or null for none. Raises what's wrong.
create function mail.goal_clean(p_goal jsonb) returns jsonb
language plpgsql immutable set search_path = mail, public as $$
declare
  prop_ constant text := '^[A-Za-z_][A-Za-z0-9_]{0,59}$';
  p text := btrim(coalesce(p_goal->>'prop', ''));
  v text := btrim(coalesce(p_goal->>'value', ''));
begin
  if p_goal is null or p_goal in ('null', '{}') then return null; end if;
  if jsonb_typeof(p_goal) <> 'object' then raise exception 'This goal isn''t valid'; end if;
  if coalesce(p_goal->>'event', '') !~ '^[A-Za-z0-9][A-Za-z0-9_.:-]{0,59}$' then raise exception 'Name the goal''s event'; end if;
  if coalesce(p_goal->>'days', '') !~ '^\d{1,2}$' or (p_goal->>'days')::int not between 1 and 90 then raise exception 'Count a goal for 1 to 90 days'; end if;
  if (p <> '' and p !~ prop_) or (v <> '' and v !~ prop_) then raise exception 'Use letters, digits and underscores in the goal''s property'; end if;
  if length(coalesce(p_goal->>'is', '')) > 200 then raise exception 'That value is too long'; end if;
  return jsonb_strip_nulls(jsonb_build_object('event', p_goal->>'event', 'days', (p_goal->>'days')::int, 'prop', nullif(p, ''),
    'is', case when p <> '' then nullif(btrim(p_goal->>'is'), '') end, 'value', nullif(v, '')));
end;
$$;

-- Whether an event is the one a goal waits for. No `is` means any value will do.
create function mail.goal_fits(p_goal jsonb, p_name text, p_data jsonb) returns boolean
language sql immutable set search_path = mail, public as $$
  select coalesce(p_goal->>'event' = p_name and (not p_goal ? 'prop' or (p_data ? (p_goal->>'prop')
    and (not p_goal ? 'is' or lower(btrim(p_data->>(p_goal->>'prop'))) = lower(btrim(p_goal->>'is'))))), false);
$$;

-- The amount an event carries, when the goal names one and it's a plain number.
create function mail.goal_value(p_goal jsonb, p_data jsonb) returns numeric
language sql immutable set search_path = mail, public as $$
  select case when btrim(p_data->>(p_goal->>'value')) ~ '^\d{1,12}(\.\d{1,6})?$' then btrim(p_data->>(p_goal->>'value'))::numeric end;
$$;

-- An event from the app counts for the campaign email this person got, and for the last email of each automation, when it
-- came in time. A mistake here never stops the event.
create function mail.goal_event() returns trigger
language plpgsql security definer set search_path = mail, public as $$
begin
  insert into goal_hits (message_id, workspace_id, value, at)
  select m.id, new.workspace_id, goal_value(c.goal, new.data), new.at
  from campaigns c join email_messages m on m.workspace_id = c.workspace_id and m.to_email = new.email and m.email_id in (c.email_id, c.b_email_id)
  where c.workspace_id = new.workspace_id and goal_fits(c.goal, new.name, new.data) and not m.tx and m.status not in ('bounced', 'rejected', 'failed')
    and m.sent_at <= new.at and m.sent_at > new.at - make_interval(days => (c.goal->>'days')::int)
  on conflict do nothing;
  insert into goal_hits (message_id, workspace_id, run_id, value, at)
  select distinct on (a.id) m.id, new.workspace_id, r.id, goal_value(v.body->'goal', new.data), new.at
  from automations a join automation_versions v on v.automation_id = a.id and v.version = a.live_version and goal_fits(v.body->'goal', new.name, new.data)
  join automation_runs r on r.automation_id = a.id join contacts p on p.id = r.contact_id and p.workspace_id = a.workspace_id and p.email = new.email
  join automation_log l on l.run_id = r.id join email_messages m on m.id = l.message_id and m.status not in ('bounced', 'rejected', 'failed')
  where a.workspace_id = new.workspace_id and a.status <> 'archived'
    and m.sent_at <= new.at and m.sent_at > new.at - make_interval(days => (v.body->'goal'->>'days')::int)
  order by a.id, m.sent_at desc
  on conflict do nothing;
  return null;
exception when others then
  raise warning 'A goal wasn''t counted: %', sqlerrm;
  return null;
end;
$$;
create trigger app_events_goal after insert on mail.app_events for each row execute function mail.goal_event();

-- An automation's goal is part of its draft, so it goes live with the rest.
create or replace function mail.automation_check(p_ws uuid, p_body jsonb, p_flow jsonb) returns void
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
  perform goal_clean(p_body->'goal');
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

-- As in 006, with the goals: for each email, and for each path of a fork.
create or replace function mail.automation_stats(p_ws uuid, p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = mail, public as $$
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  if not exists (select 1 from automations where id = p_id and workspace_id = p_ws) then raise exception 'Automation not found'; end if;
  return (select jsonb_build_object('entered', count(*), 'inside', count(*) filter (where r.status = 'active'), 'done', count(*) filter (where r.status = 'done'),
      'left', count(*) filter (where r.status in ('left', 'failed')), 'converted', count(h.message_id), 'value', coalesce(sum(h.value), 0))
      from automation_runs r left join goal_hits h on h.run_id = r.id where r.automation_id = p_id)
    || jsonb_build_object('steps', coalesce((select jsonb_object_agg(x.step_id, to_jsonb(x) - 'step_id') from (
      select l.step_id, count(*) as reached, count(*) filter (where r.status = 'active' and r.at_step = l.step_id) as here,
        count(*) filter (where l.result = 'yes') as yes, count(*) filter (where l.result = 'no') as no,
        count(m.id) filter (where m.sent_at is not null) as sent, count(m.id) filter (where m.delivered_at is not null) as delivered,
        count(m.id) filter (where m.first_open_at is not null and not m.bot_open) as opened, count(m.id) filter (where m.first_click_at is not null) as clicked,
        count(m.id) filter (where m.status = 'bounced') as bounced,
        count(m.id) filter (where exists (select 1 from email_events v where v.message_id = m.id and v.kind = 'unsubscribed')) as unsubscribed,
        -- An email has the goals that came right after it. A path has everyone who took it and reached the goal since.
        count(*) filter (where h.message_id = l.message_id) as converted, coalesce(sum(h.value) filter (where h.message_id = l.message_id), 0) as value,
        count(*) filter (where l.result = 'yes' and h.at >= l.at) as yes_converted, coalesce(sum(h.value) filter (where l.result = 'yes' and h.at >= l.at), 0) as yes_value,
        count(*) filter (where l.result = 'no' and h.at >= l.at) as no_converted, coalesce(sum(h.value) filter (where l.result = 'no' and h.at >= l.at), 0) as no_value
      from automation_log l join automation_runs r on r.id = l.run_id left join email_messages m on m.id = l.message_id left join goal_hits h on h.run_id = l.run_id
      where l.automation_id = p_id group by l.step_id) x), '{}'));
end;
$$;

-- Version B --------------------------------------------------------------------------------------------------------------

-- As in 006, and a campaign's goal.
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
  if p_values ? 'goal' then update campaigns set goal = goal_clean(p_values->'goal') where email_id = p_id; end if;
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

-- Version B is from the same sender, and it's a draft, scheduled, sending or sent when the campaign is.
create function mail.campaign_b_follows() returns trigger
language plpgsql security definer set search_path = mail, public as $$
begin
  update emails e set status = new.status, from_name = new.from_name, from_email = new.from_email, reply_to = new.reply_to
  from campaigns c where c.email_id = new.id and e.id = c.b_email_id;
  return null;
end;
$$;
create trigger emails_campaign_b after update of status, from_name, from_email, reply_to on mail.emails for each row
  when (new.kind = 'broadcast' and (new.status, new.from_name, new.from_email, new.reply_to) is distinct from (old.status, old.from_name, old.from_email, old.reply_to))
  execute function mail.campaign_b_follows();

-- Turns a draft's A/B test on, changes it, or takes it off with null. Version B starts as a copy of A.
create function mail.campaign_ab(p_ws uuid, p_id uuid, p_ab jsonb) returns uuid
language plpgsql security definer set search_path = mail, public as $$
declare
  c campaigns;
  e emails;
  b uuid;
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  select * into e from emails where id = p_id and workspace_id = p_ws and kind = 'broadcast' for update;
  if not found then raise exception 'Campaign not found'; end if;
  select * into c from campaigns where email_id = p_id for update;
  if not found then raise exception 'Campaign not found'; end if;
  if e.status <> 'draft' then raise exception 'This campaign is not a draft anymore'; end if;
  b := c.b_email_id;
  if p_ab is null or p_ab = 'null' then
    update campaigns set ab = null, b_email_id = null where email_id = p_id;
    delete from emails where id = b;
    b := null;
  else
    if coalesce(p_ab->>'split', '') not in ('test', 'half') then raise exception 'Pick how to split it'; end if;
    if p_ab->>'split' = 'test' then
      if coalesce(p_ab->>'share', '') !~ '^\d{1,2}$' or (p_ab->>'share')::int not between 5 and 50 then raise exception 'Test on 5 to 50 percent'; end if;
      if coalesce(p_ab->>'by', '') not in ('opens', 'clicks', 'goal') then raise exception 'Pick what decides'; end if;
      if coalesce(p_ab->>'hours', '') !~ '^\d{1,3}$' or (p_ab->>'hours')::int not between 1 and 168 then raise exception 'Wait between 1 hour and 7 days'; end if;
    end if;
    if b is null then
      insert into emails (workspace_id, name, kind, subject, preheader, html, text, doc, status, marketing, from_name, from_email, reply_to, sample_data, created_by, updated_by)
      values (p_ws, left(e.name, 196) || ' (B)', 'broadcast', e.subject, e.preheader, '', '', e.doc, 'draft', true, e.from_name, e.from_email, e.reply_to, e.sample_data, auth.uid(), auth.uid())
      returning id into b;
    end if;
    update campaigns set b_email_id = b, ab = case when p_ab->>'split' = 'half' then '{"split": "half"}'
      else jsonb_build_object('split', 'test', 'share', (p_ab->>'share')::int, 'by', p_ab->>'by', 'hours', (p_ab->>'hours')::int) end where email_id = p_id;
  end if;
  update emails set draft_rev = draft_rev + 1, updated_at = now(), updated_by = auth.uid() where id = p_id;
  return b;
end;
$$;

-- Ends a test early: everyone still waiting gets this version.
create function mail.campaign_pick(p_ws uuid, p_id uuid, p_version text) returns void
language plpgsql security definer set search_path = mail, public as $$
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  if coalesce(p_version, '') not in ('a', 'b') then raise exception 'Pick version A or B'; end if;
  perform 1 from emails where id = p_id and workspace_id = p_ws and kind = 'broadcast' and status = 'sending' for update;
  if not found then raise exception 'This campaign isn''t sending'; end if;
  update campaigns set winner = p_version where email_id = p_id and b_email_id is not null and ab->>'split' = 'test' and winner is null and stopped_at is null;
  if not found then raise exception 'This test is already decided'; end if;
  insert into audit_log (workspace_id, actor, action, target, data) values (p_ws, auth.uid(), 'campaign.winner', p_id::text, jsonb_build_object('version', p_version));
  perform enqueue_job(p_ws, 'campaign_send', p_ws::text, '{"lane": "bulk"}', 0, 3);
end;
$$;

-- As in 005. A copy has the goal and the A/B test too, and version B isn't a draft of its own.
create or replace function mail.campaign_new(p_ws uuid, p_name text, p_subject text default '', p_preheader text default '', p_doc jsonb default null, p_copy uuid default null) returns uuid
language plpgsql security definer set search_path = mail, public as $$
declare
  n text := left(coalesce(nullif(btrim(p_name), ''), 'Untitled campaign'), 200);
  o emails;
  c campaigns;
  b uuid;
  id_ uuid;
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  if p_doc is not null and jsonb_typeof(p_doc) <> 'object' then raise exception 'The email is not valid'; end if;
  if (select count(*) from emails x join campaigns y on y.email_id = x.id where x.workspace_id = p_ws and x.status = 'draft') >= 200 then raise exception 'Up to 200 drafts. Delete some first.'; end if;
  if p_copy is not null then
    select * into o from emails where id = p_copy and workspace_id = p_ws and kind = 'broadcast';
    if not found then raise exception 'Campaign not found'; end if;
    select * into c from campaigns where email_id = p_copy;
    if not found then raise exception 'Campaign not found'; end if;
  end if;
  insert into emails (workspace_id, name, kind, subject, preheader, html, text, doc, status, marketing, from_name, from_email, reply_to, sample_data, created_by, updated_by)
  values (p_ws, n, 'broadcast', left(coalesce(nullif(btrim(p_subject), ''), o.subject, ''), 300), left(coalesce(nullif(p_preheader, ''), o.preheader, ''), 300), '', '',
    coalesce(p_doc, o.doc), 'draft', true, o.from_name, o.from_email, o.reply_to, o.sample_data, auth.uid(), auth.uid())
  returning id into id_;
  if c.b_email_id is not null then
    insert into emails (workspace_id, name, kind, subject, preheader, html, text, doc, status, marketing, from_name, from_email, reply_to, sample_data, created_by, updated_by)
    select p_ws, left(n, 196) || ' (B)', 'broadcast', x.subject, x.preheader, '', '', x.doc, 'draft', true, o.from_name, o.from_email, o.reply_to, x.sample_data, auth.uid(), auth.uid()
    from emails x where x.id = c.b_email_id returning id into b;
  end if;
  insert into campaigns (email_id, workspace_id, audience, goal, ab, b_email_id) values (id_, p_ws, coalesce(c.audience, '{}'), c.goal, case when b is not null then c.ab end, b);
  return id_;
end;
$$;

-- A draft goes with its version B.
create or replace function mail.campaign_delete(p_ws uuid, p_id uuid) returns void
language plpgsql security definer set search_path = mail, public as $$
declare
  b uuid := (select b_email_id from campaigns where email_id = p_id and workspace_id = p_ws);
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  delete from emails where id = p_id and workspace_id = p_ws and kind = 'broadcast' and status = 'draft'
    and not exists (select 1 from email_messages m where m.email_id = p_id and not m.test);
  if not found then raise exception 'Only a draft can be deleted'; end if;
  delete from emails where id = b;
end;
$$;

-- Results --------------------------------------------------------------------------------------------------------------

-- How each version did. `held` are the people who wait for the winner.
create function mail.campaign_versions(p_ws uuid, p_id uuid default null) returns table (campaign_id uuid, version text, queued bigint, held bigint, sent bigint, delivered bigint, opened bigint, clicked bigint, unsubscribed bigint, bounced bigint, complained bigint, skipped bigint, failed bigint, converted bigint, value numeric)
language sql stable security definer set search_path = mail, public as $$
  select c.email_id, v.version, count(*) filter (where m.status in ('queued', 'sending')), count(*) filter (where m.status = 'queued' and m.send_after = 'infinity'),
    count(m.sent_at), count(*) filter (where m.delivered_at is not null and m.status not in ('bounced', 'rejected')),
    count(*) filter (where m.first_open_at is not null and not m.bot_open), count(m.first_click_at),
    count(*) filter (where exists (select 1 from email_events x where x.message_id = m.id and x.kind = 'unsubscribed')),
    count(*) filter (where m.status = 'bounced'), count(*) filter (where m.complained_at is not null),
    count(*) filter (where m.status = 'skipped'), count(*) filter (where m.status in ('failed', 'rejected', 'unknown')), count(h.message_id), coalesce(sum(h.value), 0)
  from campaigns c cross join lateral (values ('a', c.email_id), ('b', c.b_email_id)) v(version, email_id)
  join email_messages m on m.email_id = v.email_id and not m.tx left join goal_hits h on h.message_id = m.id
  where c.workspace_id = p_ws and (p_id is null or c.email_id = p_id)
  group by 1, 2;
$$;

-- As in 005: both versions together, and the goal.
drop function mail.campaign_counts(uuid, uuid);
create function mail.campaign_counts(p_ws uuid, p_id uuid default null) returns table (email_id uuid, queued bigint, held bigint, sent bigint, delivered bigint, opened bigint, clicked bigint, unsubscribed bigint, bounced bigint, complained bigint, skipped bigint, failed bigint, converted bigint, value numeric)
language sql stable security definer set search_path = mail, public as $$
  select v.campaign_id, sum(v.queued)::bigint, sum(v.held)::bigint, sum(v.sent)::bigint, sum(v.delivered)::bigint, sum(v.opened)::bigint, sum(v.clicked)::bigint, sum(v.unsubscribed)::bigint,
    sum(v.bounced)::bigint, sum(v.complained)::bigint, sum(v.skipped)::bigint, sum(v.failed)::bigint, sum(v.converted)::bigint, sum(v.value)
  from campaign_versions(p_ws, p_id) v group by v.campaign_id;
$$;

-- As in 005, and whether an A/B test is still on.
create or replace function mail.campaigns_overview(p_ws uuid) returns jsonb
language plpgsql stable security definer set search_path = mail, public as $$
begin
  perform audience_may(p_ws);
  return coalesce((select jsonb_agg(to_jsonb(x) order by x.at desc) from (
    select e.id, e.name, e.subject, e.status, c.paused, c.send_at, c.started_at, c.finished_at, c.stopped_at, c.recipients, e.updated_at,
      coalesce(c.started_at, e.updated_at) as at, coalesce(n.sent, 0) as sent, coalesce(n.delivered, 0) as delivered, coalesce(n.opened, 0) as opened,
      coalesce(n.clicked, 0) as clicked, coalesce(n.unsubscribed, 0) as unsubscribed,
      e.status = 'sending' and c.b_email_id is not null and c.ab->>'split' = 'test' and c.winner is null and c.stopped_at is null as testing
    from campaigns c join emails e on e.id = c.email_id left join campaign_counts(p_ws) n on n.email_id = c.email_id
    where c.workspace_id = p_ws and e.status <> 'archived' order by coalesce(c.started_at, e.updated_at) desc limit 500) x), '[]');
end;
$$;

-- As in 005, with version B and how each version did.
create or replace function mail.campaign_get(p_ws uuid, p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = mail, public as $$
declare
  e emails;
  c campaigns;
  b emails;
  s send_settings;
begin
  perform audience_may(p_ws);
  select * into e from emails where id = p_id and workspace_id = p_ws and kind = 'broadcast' and status <> 'archived';
  if not found then return null; end if;
  select * into c from campaigns where email_id = p_id;
  if not found then return null; end if;
  select * into b from emails where id = c.b_email_id;
  select * into s from send_settings where workspace_id = p_ws;
  return to_jsonb(c) - 'queued_to' || jsonb_build_object('id', e.id, 'name', e.name, 'subject', e.subject, 'preheader', e.preheader, 'status', e.status,
    'from_name', e.from_name, 'from_email', e.from_email, 'reply_to', e.reply_to, 'doc', e.doc, 'html', case when e.status <> 'draft' then e.html end,
    'sample_data', e.sample_data, 'draft_rev', e.draft_rev, 'updated_at', e.updated_at,
    'domain_ready', (send_domain_for(p_ws, coalesce(e.from_email, s.from_email, ''), false)).id is not null,
    'b', case when b.id is not null then jsonb_build_object('id', b.id, 'name', b.name, 'subject', b.subject, 'preheader', b.preheader, 'doc', b.doc,
      'html', case when b.status <> 'draft' then b.html end, 'sample_data', b.sample_data, 'draft_rev', b.draft_rev) end,
    'versions', case when b.id is not null then coalesce((select jsonb_object_agg(v.version, to_jsonb(v) - 'campaign_id' - 'version') from campaign_versions(p_ws, p_id) v), '{}') end,
    'counts', (select to_jsonb(n) - 'email_id' from campaign_counts(p_ws, p_id) n),
    'links', case when c.started_at is null then '[]'::jsonb else coalesce((select jsonb_agg(to_jsonb(l) order by l.people desc) from (
      select x.links[(v.data->>'link')::int + 1] as url, count(distinct v.message_id) as people
      from email_events v join email_messages m on m.id = v.message_id join emails x on x.id = m.email_id
      where m.email_id in (p_id, c.b_email_id) and not m.tx and v.kind = 'clicked' and (v.data->>'human')::boolean
      group by 1 order by 2 desc limit 20) l where l.url is not null), '[]') end);
end;
$$;

-- As in 005, with the version each person got and whether they reached the goal.
create or replace function mail.campaign_people(p_ws uuid, p_id uuid, p_show text default 'all', p_q text default '', p_after text default '', p_limit integer default 50) returns jsonb
language plpgsql stable security definer set search_path = mail, public as $$
declare
  b uuid := (select b_email_id from campaigns where email_id = p_id and workspace_id = p_ws);
  q text := '%' || replace(replace(replace(lower(btrim(coalesce(p_q, ''))), '\', '\\'), '%', '\%'), '_', '\_') || '%';
begin
  perform audience_may(p_ws);
  return coalesce((select jsonb_agg(to_jsonb(x) order by x.email) from (
    select m.id, m.to_email as email, m.status, m.skip_reason, m.error, m.sent_at, case when not m.bot_open then m.first_open_at end as opened_at, m.first_click_at as clicked_at,
      exists (select 1 from email_events v where v.message_id = m.id and v.kind = 'unsubscribed') as unsubscribed,
      h.at as goal_at, h.value as goal_value, case when b is null or m.send_after = 'infinity' then null when m.email_id = b then 'b' else 'a' end as version
    from email_messages m left join goal_hits h on h.message_id = m.id
    where m.workspace_id = p_ws and m.email_id in (p_id, b) and not m.tx and m.to_email > coalesce(p_after, '') and m.to_email like q
      and case coalesce(p_show, 'all')
        when 'opened' then m.first_open_at is not null and not m.bot_open
        when 'clicked' then m.first_click_at is not null
        when 'unsubscribed' then exists (select 1 from email_events v where v.message_id = m.id and v.kind = 'unsubscribed')
        when 'converted' then h.message_id is not null
        when 'bounced' then m.status = 'bounced'
        when 'complained' then m.complained_at is not null
        when 'missed' then m.status in ('skipped', 'failed', 'rejected', 'unknown')
        else true end
    order by m.to_email limit least(greatest(coalesce(p_limit, 50), 1), 200)) x), '[]');
end;
$$;

-- Going out -------------------------------------------------------------------------------------------------------------

-- As in 005. p_build.b is version B, built the same way as A.
create or replace function mail.campaign_send(p_ws uuid, p_id uuid, p_by uuid, p_send_at timestamptz, p_build jsonb) returns jsonb
language plpgsql security definer set search_path = mail, public as $$
declare
  e emails;
  b emails;
  c campaigns;
  bb jsonb := p_build->'b';
  later boolean := p_send_at is not null and p_send_at > now();
  n int;
begin
  select * into e from emails where id = p_id and workspace_id = p_ws and kind = 'broadcast' for update;
  select * into c from campaigns where email_id = p_id for update;
  if c.email_id is null then raise exception 'Campaign not found'; end if;
  if e.status <> 'draft' then return jsonb_build_object('status', e.status, 'people', c.recipients, 'repeat', true); end if;
  if (p_build->>'rev')::int is distinct from e.draft_rev then raise exception 'This campaign was just edited. Check it and send again.'; end if;
  if coalesce(p_build->>'html', '') = '' then raise exception 'Design the email first'; end if;
  if c.b_email_id is not null then
    select * into b from emails where id = c.b_email_id for update;
    if (bb->>'rev')::int is distinct from b.draft_rev then raise exception 'Version B was just edited. Check it and send again.'; end if;
    if btrim(b.subject) = '' then raise exception 'Add a subject to version B'; end if;
    if coalesce(bb->>'html', '') = '' then raise exception 'Design version B first'; end if;
    if c.ab->>'by' = 'goal' and c.goal is null then raise exception 'Set a goal first, or let opens or clicks decide'; end if;
    update emails set html = bb->>'html', text = coalesce(bb->>'text', ''), links = array(select jsonb_array_elements_text(coalesce(bb->'links', '[]'))),
      preheader = coalesce(bb->>'preheader', preheader), built_rev = b.draft_rev, from_name = e.from_name, from_email = e.from_email, reply_to = e.reply_to, updated_at = now()
    where id = b.id;
  end if;
  if p_send_at > now() + interval '30 days 1 minute' then raise exception 'Schedule it up to 30 days ahead'; end if;
  perform campaign_check(p_ws, p_id);
  update emails set html = p_build->>'html', text = coalesce(p_build->>'text', ''), links = array(select jsonb_array_elements_text(coalesce(p_build->'links', '[]'))),
    preheader = coalesce(p_build->>'preheader', preheader), built_rev = e.draft_rev, status = case when later then 'scheduled' else status end, updated_at = now()
  where id = p_id;
  update campaigns set send_at = case when later then p_send_at end, sent_by = p_by, paused = false, paused_why = null, stopped_at = null, finished_at = null, ab_sent = null, ab_ends_at = null, winner = null where email_id = p_id;
  if later then
    n := (campaign_preview(p_ws, c.audience)->>'people')::int;
    if n = 0 then raise exception 'Nobody in this audience can get it'; end if;
    update campaigns set recipients = n where email_id = p_id;
  else
    n := campaign_start(p_ws, p_id);
  end if;
  if b.id is not null and n < 2 then raise exception 'An A/B test needs at least 2 people'; end if;
  insert into audit_log (workspace_id, actor, action, target, data) values (p_ws, p_by, case when later then 'campaign.scheduled' else 'campaign.sent' end, p_id::text, jsonb_build_object('people', n));
  perform enqueue_job(p_ws, 'campaign_send', p_ws::text, '{"lane": "bulk"}', case when later then greatest(ceil(extract(epoch from p_send_at - now())), 0)::int else 0 end, 3);
  return jsonb_build_object('status', case when later then 'scheduled' else 'sending' end, 'people', n, 'repeat', false);
end;
$$;

-- The version with the better share of the people it reached. A tie is A's.
create function mail.campaign_better(p_ws uuid, p_id uuid, p_by text) returns text
language sql stable security definer set search_path = mail, public as $$
  select coalesce((select v.version from campaign_versions(p_ws, p_id) v
    order by (case p_by when 'opens' then v.opened when 'clicks' then v.clicked else v.converted end)::numeric / greatest(v.delivered, 1) desc, v.version limit 1), 'a');
$$;

-- As in 005, with A/B tests: who gets which version, when the winner is picked, and the rest sent to it. While a test only
-- waits there's nothing to do, so it isn't more, and campaigns_due asks again each minute.
create or replace function mail.campaigns_step(p_ws uuid, p_many integer default 5000) returns boolean
language plpgsql security definer set search_path = mail, public as $$
declare
  c record;
  n int;
  took int;
  last text;
  more boolean := false;
  why text;
  ids uuid[];
  have int;
  won uuid;
  held boolean := coalesce((select campaigns_paused from send_settings where workspace_id = p_ws), false);
begin
  perform pg_advisory_xact_lock(hashtextextended('campaigns:' || p_ws::text, 0));
  for c in
    select x.*, e.status, e.name from campaigns x join emails e on e.id = x.email_id
    where x.workspace_id = p_ws and not x.paused and (not held or x.stopped_at is not null) and (e.status = 'sending' or (e.status = 'scheduled' and x.send_at <= now()))
    order by coalesce(x.started_at, x.send_at)
    for update of x, e
  loop
    why := null;
    ids := array_remove(array[c.email_id, c.b_email_id], null);
    if c.status = 'scheduled' then
      begin
        perform campaign_start(p_ws, c.email_id);
        more := true;
      exception when raise_exception then
        why := sqlerrm;
      end;
    elsif c.stopped_at is not null then
      with gone as (
        update email_messages set status = 'skipped', skip_reason = 'canceled', tx_counted = false
        where id in (select id from email_messages where workspace_id = p_ws and email_id = any (ids) and not tx and status = 'queued' limit p_many)
        returning created_at)
      select count(*) into n from gone;
      -- Never queued: given back at once, the first time through.
      if not c.queued_all then
        took := greatest(c.recipients - (select count(*) from email_messages where email_id = any (ids) and not tx), 0);
        update campaigns set queued_all = true, recipients = recipients - took where email_id = c.email_id;
        n := n + took;
      end if;
      perform month_give_back(p_ws, c.started_at, n);
      if n > 0 then more := true; end if;
    elsif workspace_plan(p_ws) = 'free' then
      why := 'Campaigns need a paid plan';
    elsif not c.queued_all then
      begin
        have := (select count(*) from email_messages where email_id = any (ids) and not tx);
        with who as (
          select p.* from contacts_in(p_ws, c.audience) p
          where p.email > c.queued_to and not exists (select 1 from suppressions s where s.workspace_id = p_ws and s.email_clean = p.email)
          order by p.email limit least(p_many, greatest(c.recipients - have, 0))
        ), put as (
          insert into email_messages (workspace_id, email_id, to_email, dedupe, vars, tx_counted, created_at, send_after)
          -- Half and half: every other person, in no order that means anything. A test: everyone waits until it's picked.
          select p_ws, case when c.b_email_id is not null and c.ab->>'split' = 'half' and (have + row_number() over (order by md5(w.id::text))) % 2 = 0 then c.b_email_id else c.email_id end,
            w.email, 'camp:' || c.email_id || ':' || w.email, contact_vars(w::contacts), true, c.started_at,
            case when c.b_email_id is not null and c.ab->>'split' = 'test' then 'infinity' else now() end from who w
          on conflict (workspace_id, dedupe) do nothing returning 1)
        select count(*), max(who.email) into n, last from who;
        if n > 0 then
          update campaigns set queued_to = last where email_id = c.email_id;
        else
          -- Someone left between the count and now: given back.
          took := c.recipients - have;
          perform month_give_back(p_ws, c.started_at, took);
          update campaigns set queued_all = true, recipients = recipients - took where email_id = c.email_id;
        end if;
        more := true;
      exception when raise_exception then
        why := sqlerrm;
      end;
    elsif c.b_email_id is not null and c.ab->>'split' = 'test' then
      if c.winner is null and c.ab_sent is null then
        -- The people in the test, every other one with B. A message's ID is random, so its order is too.
        have := (select count(*) from email_messages where email_id = any (ids) and not tx and (status <> 'queued' or send_after < 'infinity'));
        took := least(greatest(ceil(c.recipients * (c.ab->>'share')::numeric / 100)::int, 2) - have, p_many);
        update email_messages m set email_id = case when x.at % 2 = 0 then c.b_email_id else c.email_id end, send_after = now()
        from (select id, have + row_number() over (order by id) as at from (
          select id from email_messages where workspace_id = p_ws and email_id = c.email_id and not tx and status = 'queued' and send_after = 'infinity'
          order by id limit greatest(took, 0)) y) x
        where m.id = x.id;
        get diagnostics n = row_count;
        if n = 0 then update campaigns set ab_sent = have where email_id = c.email_id; end if;
        more := true;
      elsif c.winner is null then
        -- The clock starts when the last test email has gone, which can take days for a new sender.
        if c.ab_ends_at is null and not exists (select 1 from email_messages where email_id = any (ids) and not tx and (status = 'sending' or (status = 'queued' and send_after < 'infinity'))) then
          c.ab_ends_at := coalesce((select max(sent_at) from email_messages where email_id = any (ids) and not tx), now()) + make_interval(hours => (c.ab->>'hours')::int);
          update campaigns set ab_ends_at = c.ab_ends_at where email_id = c.email_id;
        end if;
        if c.ab_ends_at <= now() then
          c.winner := campaign_better(p_ws, c.email_id, c.ab->>'by');
          update campaigns set winner = c.winner where email_id = c.email_id;
        end if;
      end if;
      if c.winner is not null then
        won := case c.winner when 'b' then c.b_email_id else c.email_id end;
        update email_messages set email_id = won, send_after = now()
        where id in (select id from email_messages where workspace_id = p_ws and email_id = c.email_id and not tx and status = 'queued' and send_after = 'infinity' limit p_many);
        get diagnostics n = row_count;
        if n > 0 then more := true; end if;
      end if;
    end if;
    if why is not null then
      update campaigns set paused = true, paused_why = left(why, 300) where email_id = c.email_id;
      perform enqueue_job(p_ws, 'sending_note', 'campaign_held:' || c.email_id, jsonb_build_object('about', 'campaign_held', 'email_id', c.email_id), 0, 5);
    end if;
  end loop;
  update emails e set status = 'sent', updated_at = now() from campaigns x
  where x.email_id = e.id and x.workspace_id = p_ws and e.status = 'sending' and x.queued_all
    and not exists (select 1 from email_messages m where m.email_id in (x.email_id, x.b_email_id) and not m.tx and m.status in ('queued', 'sending'));
  if found then
    update campaigns x set finished_at = now() from emails e where e.id = x.email_id and x.workspace_id = p_ws and e.status = 'sent' and x.finished_at is null;
  end if;
  return more;
end;
$$;

-- As in 007, for both versions.
create or replace function mail.campaign_claim(p_ws uuid, p_limit integer default 14) returns jsonb
language plpgsql security definer set search_path = mail, public as $$
declare
  s send_settings;
  room int;
  m record;
  g jsonb;
  d sending_domains;
  out jsonb := '[]';
  seen int;
  held uuid[] := '{}';
begin
  perform pg_advisory_xact_lock(hashtextextended('campaign_claim:' || p_ws::text, 0));
  select * into s from send_settings where workspace_id = p_ws;
  if s.workspace_id is null or s.campaigns_paused or workspace_plan(p_ws) = 'free' then return out; end if;
  room := campaign_day_room(p_ws);
  if room <= 0 then return out; end if;
  for i in 1..50 loop
    seen := 0;
    for m in
      select x.id, x.to_email, x.vars, x.attempts, c.email_id as campaign_id, e.id as email_id, e.subject, e.preheader, e.html, e.text, e.links, e.kind,
        coalesce(e.from_name, s.from_name) as from_name, lower(coalesce(e.from_email, s.from_email)) as from_addr, coalesce(e.reply_to, s.reply_to) as reply_to, e.reply_to as own_reply
      from campaigns c cross join lateral (values (c.email_id), (c.b_email_id)) v(id) join emails e on e.id = v.id and e.status = 'sending'
      join email_messages x on x.workspace_id = p_ws and x.email_id = v.id and not x.tx and x.status = 'queued' and x.send_after <= now()
      where c.workspace_id = p_ws and not c.paused and c.stopped_at is null
      order by x.send_after, x.id
      limit least(greatest(coalesce(p_limit, 14), 1), room, 200)
      for update of x skip locked
    loop
      seen := seen + 1;
      continue when m.campaign_id = any (held);
      g := email_guard(m.id);
      if g is null and not exists (select 1 from contacts where workspace_id = p_ws and email = m.to_email) then g := '{"reason": "erased"}'; end if;
      if g is null then
        select * into d from send_domain_for(p_ws, m.from_addr, false);
        update email_messages set status = 'sending', claimed_at = now(), attempts = m.attempts + 1 where id = m.id;
        out := out || jsonb_build_array(jsonb_build_object('id', m.id, 'to', m.to_email, 'email_id', m.email_id, 'kind', m.kind, 'marketing', true,
          'subject', m.subject, 'preheader', m.preheader, 'html', m.html, 'text', m.text, 'links', to_jsonb(m.links), 'from_name', m.from_name, 'from_email', m.from_addr,
          'reply_to', m.reply_to, 'address', s.address, 'topic', null, 'inbox', s.inbox_on and m.own_reply is null, 'mail_from', d.mail_from,
          'provider', case when d.provider = 'ses' and (d.ses_status = 'verified' or d.provider_id is null) then 'ses' else 'resend' end,
          'per_second', s.per_second, 'attempts', m.attempts + 1, 'vars', m.vars));
      elsif g ? 'retry_at' then
        update email_messages set send_after = (g->>'retry_at')::timestamptz where id = m.id;
      elsif g->>'reason' = 'no_domain' then
        held := held || m.campaign_id;
        update campaigns set paused = true, paused_why = left(format('%s isn''t verified in Domains', split_part(m.from_addr, '@', 2)), 300) where email_id = m.campaign_id;
        perform enqueue_job(p_ws, 'sending_note', 'campaign_held:' || m.campaign_id, jsonb_build_object('about', 'campaign_held', 'email_id', m.campaign_id), 0, 5);
      else
        update email_messages set status = 'skipped', skip_reason = g->>'reason' where id = m.id;
      end if;
    end loop;
    if out <> '[]' then return out; end if;
    -- Nothing left: null when the last ones were only skipped, so the campaign is marked finished now.
    if seen = 0 then return case when i = 1 then out end; end if;
  end loop;
  return null;
end;
$$;

-- An answer to version B belongs to its campaign. One line of inbox_get changes, whichever file it was last made in.
do $$
declare
  was text := pg_get_functiondef('mail.inbox_get(uuid, uuid)'::regprocedure);
  now_ text := replace(was, 'from campaigns k where k.email_id = e.id', 'from campaigns k where e.id in (k.email_id, k.b_email_id)');
begin
  if now_ = was then raise exception 'inbox_get has changed: look at this line again'; end if;
  execute now_;
end;
$$;

revoke all on function mail.goal_clean(jsonb),
  mail.goal_fits(jsonb, text, jsonb),
  mail.goal_value(jsonb, jsonb),
  mail.goal_event(),
  mail.campaign_b_follows(),
  mail.campaign_ab(uuid, uuid, jsonb),
  mail.campaign_pick(uuid, uuid, text),
  mail.campaign_versions(uuid, uuid),
  mail.campaign_counts(uuid, uuid),
  mail.campaign_better(uuid, uuid, text)
  from public, anon, authenticated;
grant execute on function mail.goal_clean(jsonb),
  mail.goal_fits(jsonb, text, jsonb),
  mail.goal_value(jsonb, jsonb),
  mail.goal_event(),
  mail.campaign_b_follows(),
  mail.campaign_ab(uuid, uuid, jsonb),
  mail.campaign_pick(uuid, uuid, text),
  mail.campaign_versions(uuid, uuid),
  mail.campaign_counts(uuid, uuid),
  mail.campaign_better(uuid, uuid, text)
  to service_role;
grant execute on function mail.campaign_ab(uuid, uuid, jsonb), mail.campaign_pick(uuid, uuid, text) to authenticated;

set check_function_bodies = true;
notify pgrst, 'reload schema';
