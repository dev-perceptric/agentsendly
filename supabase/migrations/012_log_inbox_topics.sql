-- Logs for every kind of send, an email when someone answers, and more choices for the people who get the emails.
--
--   log_type      what a send was: transactional, campaign or automation. Logs filters by it
--   an answer     waits two minutes for more of them, then goes to the one who looks after the conversation, or else to the
--                 members who want them. One email for all of them, at most every 15 minutes
--   a topic       is what a campaign or an automation is about, like Product news. People turn one off and keep the rest
--   left_at       when someone unsubscribed. A bounce or a complaint can take over `reason`, and this stays, so unblocking
--                 the address never signs them up again. Only the person can, with the link in an email we sent them
--                 (email_resubscribe). Nothing for members, imports or the API clears it

set check_function_bodies = false;

-- Logs --------------------------------------------------------------------------------------------------------------------

alter table mail.email_messages add column log_type text generated always as
  (case when tx then 'transactional' when dedupe like 'auto:%' then 'automation' else 'campaign' end) stored;
create index email_messages_log on mail.email_messages (workspace_id, created_at desc, id desc);
create index email_messages_log_type on mail.email_messages (workspace_id, log_type, created_at desc, id desc);
-- The first one above does all that this one did.
drop index mail.email_messages_ws_created;

-- Topics ------------------------------------------------------------------------------------------------------------------

create table mail.topics (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  -- People who get the emails read both.
  name text not null check (length(name) between 1 and 80),
  description text not null default '' check (length(description) <= 200),
  created_by uuid,
  created_at timestamptz not null default now()
);
create unique index topics_name on mail.topics (workspace_id, lower(name));

-- Who turned one off. By address, like suppressions, so deleting a contact and importing it again changes nothing.
create table mail.topic_optouts (
  topic_id uuid not null references mail.topics(id) on delete cascade,
  email_clean text not null check (length(email_clean) <= 254),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  at timestamptz not null default now(),
  primary key (topic_id, email_clean)
);
create index topic_optouts_person on mail.topic_optouts (workspace_id, email_clean);

alter table mail.topics enable row level security;
alter table mail.topic_optouts enable row level security;
create policy "members read" on mail.topics for select to authenticated using (workspace_id = any ((select mail.my_workspaces())::uuid[]));
create policy "members read" on mail.topic_optouts for select to authenticated using (workspace_id = any ((select mail.my_workspaces())::uuid[]));

-- A new one, or changes to one.
create function mail.topic_save(p_ws uuid, p_id uuid, p_name text, p_description text default '') returns uuid
language plpgsql security definer set search_path = mail, public as $$
declare
  n text := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
  d text := btrim(regexp_replace(coalesce(p_description, ''), '\s+', ' ', 'g'));
  r uuid;
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  if n = '' then raise exception 'Name the topic'; end if;
  if length(n) > 80 then raise exception 'A name has up to 80 characters'; end if;
  if length(d) > 200 then raise exception 'A description has up to 200 characters'; end if;
  if exists (select 1 from topics where workspace_id = p_ws and lower(name) = lower(n) and id is distinct from p_id) then raise exception 'You already have a topic with this name'; end if;
  if p_id is null then
    if (select count(*) from topics where workspace_id = p_ws) >= 20 then raise exception 'Up to 20 topics'; end if;
    insert into topics (workspace_id, name, description, created_by) values (p_ws, n, d, auth.uid()) returning id into r;
  else
    update topics set name = n, description = d where id = p_id and workspace_id = p_ws returning id into r;
    if r is null then raise exception 'Topic not found'; end if;
  end if;
  return r;
end;
$$;

create function mail.topics_overview(p_ws uuid) returns jsonb
language plpgsql stable security definer set search_path = mail, public as $$
begin
  perform audience_may(p_ws);
  return coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'name', t.name, 'description', t.description,
    'off', (select count(*) from topic_optouts o where o.topic_id = t.id)) order by lower(t.name)) from topics t where t.workspace_id = p_ws), '[]');
end;
$$;

-- Deleting one forgets who turned it off, so nothing that still sends may be about it.
create function mail.topic_delete(p_ws uuid, p_id uuid) returns void
language plpgsql security definer set search_path = mail, public as $$
declare
  n text;
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  perform 1 from topics where id = p_id and workspace_id = p_ws for update;
  if not found then raise exception 'Topic not found'; end if;
  select e.name into n from campaigns c join emails e on e.id = c.email_id
  where c.workspace_id = p_ws and e.status in ('scheduled', 'sending') and c.audience->>'topic' = p_id::text limit 1;
  if n is null then
    select a.name into n from automations a join automation_versions v on v.automation_id = a.id and v.version = a.live_version
    where a.workspace_id = p_ws and a.status <> 'archived' and v.body->>'topic' = p_id::text limit 1;
  end if;
  if n is not null then raise exception '% still uses this topic', n; end if;
  delete from topics where id = p_id;
end;
$$;

-- What an email is about: its campaign's topic, or the one its automation was last published with. Null for everything else.
create function mail.topic_of(p_email uuid) returns uuid
language sql stable security definer set search_path = mail, public as $$
  select coalesce(
    (select nullif(c.audience->>'topic', '')::uuid from campaigns c where c.email_id = p_email),
    (select nullif(v.body->>'topic', '')::uuid from automation_emails l join automations a on a.id = l.automation_id
      join automation_versions v on v.automation_id = a.id and v.version = a.live_version where l.email_id = p_email));
$$;

-- Whether this person turned off what this email is about. email_guard asks right before it goes.
create function mail.topic_blocked(p_ws uuid, p_email uuid, p_to text) returns boolean
language sql stable security definer set search_path = mail, public as $$
  select exists (select 1 from topic_optouts o where o.workspace_id = p_ws and o.email_clean = lower(p_to) and o.topic_id = topic_of(p_email));
$$;

-- As in 004, with `topic`: people who turned it off aren't in the audience, so no count or start has them.
create or replace function mail.audience_sql(p_ws uuid, p_audience jsonb) returns text
language plpgsql stable security definer set search_path = mail, public as $$
declare
  a jsonb := coalesce(p_audience, '{}');
  id_ constant text := '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$';
  k text;
  x text;
  r jsonb;
  one text;
  yes text[] := '{}';
  no text[] := '{}';
  about text := '';
begin
  foreach k in array array['lists', 'segments', 'not_lists', 'not_segments'] loop
    if a ? k and jsonb_typeof(a->k) <> 'array' then raise exception 'This audience isn''t valid'; end if;
    if jsonb_array_length(coalesce(a->k, '[]')) > 50 then raise exception 'Up to 50 lists and segments'; end if;
    for x in select jsonb_array_elements_text(coalesce(a->k, '[]')) loop
      if x !~ id_ then raise exception 'This audience isn''t valid'; end if;
      if k in ('lists', 'not_lists') then
        if not exists (select 1 from lists where id = x::uuid and workspace_id = p_ws) then raise exception 'A list picked here was deleted. Pick again.'; end if;
        one := format('exists (select 1 from mail.list_members lm where lm.list_id = %L and lm.contact_id = c.id)', x);
      else
        select rule into r from segments where id = x::uuid and workspace_id = p_ws;
        if not found then raise exception 'A segment picked here was deleted. Pick again.'; end if;
        one := segment_sql(p_ws, r);
      end if;
      if k in ('lists', 'segments') then yes := yes || one; else no := no || one; end if;
    end loop;
  end loop;
  x := a->>'topic';
  if x <> '' then
    if x !~ id_ then raise exception 'This audience isn''t valid'; end if;
    if not exists (select 1 from topics where id = x::uuid and workspace_id = p_ws) then raise exception 'The topic picked here was deleted. Pick again.'; end if;
    about := format(' and not exists (select 1 from mail.topic_optouts o where o.topic_id = %L and o.email_clean = c.email)', x);
  end if;
  return (case when coalesce((a->>'everyone')::boolean, false) then 'true'
               when cardinality(yes) = 0 then 'false'
               else '(' || array_to_string(yes, ' or ') || ')' end)
      || case when cardinality(no) > 0 then ' and not (' || array_to_string(no, ' or ') || ')' else '' end || about;
end;
$$;

-- An automation goes live with a topic that exists, or with none.
create function mail.automation_topic_check() returns trigger
language plpgsql security definer set search_path = mail, public as $$
begin
  if coalesce(new.body->>'topic', '') <> '' and not exists (select 1 from topics where id::text = new.body->>'topic' and workspace_id = new.workspace_id) then
    raise exception 'The topic picked here was deleted. Pick again.';
  end if;
  return new;
end;
$$;
create trigger automation_versions_topic before insert on mail.automation_versions for each row execute function mail.automation_topic_check();

-- Leaving and coming back ---------------------------------------------------------------------------------------------------

alter table mail.suppressions add column left_at timestamptz;
update mail.suppressions set left_at = at where reason = 'unsubscribed';
update mail.suppressions s set left_at = x.at from (
  select m.workspace_id, lower(m.to_email) as email, min(v.at) as at from mail.email_events v join mail.email_messages m on m.id = v.message_id
  where v.kind = 'unsubscribed' and not m.test group by 1, 2) x
where s.left_at is null and x.workspace_id = s.workspace_id and x.email = s.email_clean;

alter table mail.email_events drop constraint email_events_kind_check,
  add constraint email_events_kind_check check (kind in ('delivered', 'bounced', 'complained', 'rejected', 'delayed', 'clicked', 'unsubscribed', 'resubscribed', 'opened'));
alter table mail.webhook_endpoints drop constraint webhook_endpoints_events_check,
  add constraint webhook_endpoints_events_check check (cardinality(events) >= 1 and events <@ array['email.sent', 'email.delivered', 'email.opened', 'email.clicked', 'email.bounced',
    'email.complained', 'email.suppressed', 'email.failed', 'email.replied', 'contact.unsubscribed', 'contact.resubscribed']);

-- As before, and it remembers that someone left whatever else is true of the address.
create or replace function mail.suppress(p_ws uuid, p_source text, p_rows jsonb, p_import uuid default null) returns integer
language plpgsql security definer set search_path = mail, public as $$
declare
  n int;
begin
  if jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) > 10000 then
    raise exception 'Send up to 10,000 at a time';
  end if;
  insert into suppressions (workspace_id, email_clean, reason, source, import_id, left_at)
  select distinct on (lower(r.email_clean)) p_ws, lower(r.email_clean), r.reason, p_source, p_import, case when r.reason = 'unsubscribed' then now() end
  from jsonb_to_recordset(p_rows) as r(email_clean text, reason text)
  where coalesce(r.email_clean, '') <> '' and r.reason in ('unsubscribed', 'bounced', 'complained', 'cleaned', 'manual')
  order by lower(r.email_clean), array_position(array['complained', 'unsubscribed', 'manual', 'bounced', 'cleaned'], r.reason)
  on conflict (workspace_id, email_clean) do update set
    reason = case when array_position(array['complained', 'unsubscribed', 'manual', 'bounced', 'cleaned'], excluded.reason)
                       < array_position(array['complained', 'unsubscribed', 'manual', 'bounced', 'cleaned'], suppressions.reason)
                  then excluded.reason else suppressions.reason end,
    at = least(suppressions.at, excluded.at),
    left_at = coalesce(suppressions.left_at, case when suppressions.reason = 'unsubscribed' then suppressions.at end, excluded.left_at);
  get diagnostics n = row_count;
  return n;
end;
$$;

-- The two that may take a row away: a member unblocking an address, and the person coming back.
create or replace function mail.person_said() returns boolean
language plpgsql stable as $$
declare
  stack text;
begin
  get diagnostics stack = pg_context;
  return stack ~ 'function (mail\.)?(suppressions_remove|email_resubscribe)\(';
end;
$$;

-- Unblocks an address. Someone who unsubscribed stays unsubscribed: only what came on top of that is lifted.
create or replace function mail.suppressions_remove(p_ws uuid, p_email text) returns boolean
language plpgsql security definer set search_path = mail, public as $$
declare
  e text := lower(btrim(coalesce(p_email, '')));
  gone boolean;
begin
  if not (is_member(p_ws) or auth.uid() is null) then raise exception 'Workspace not found'; end if;
  update suppressions set reason = 'unsubscribed' where workspace_id = p_ws and email_clean = e and reason <> 'unsubscribed' and left_at is not null;
  gone := found;
  delete from suppressions where workspace_id = p_ws and email_clean = e and reason <> 'unsubscribed';
  gone := gone or found;
  if gone and email_block_clean(e) <> e then
    delete from suppressions s where s.workspace_id = p_ws and s.email_clean = email_block_clean(e) and s.reason = 'manual' and s.source = 'block_list' and s.left_at is null
      and not exists (select 1 from suppressions o where o.workspace_id = p_ws and o.source = 'block_list' and o.email_clean <> s.email_clean
                      and email_block_clean(o.email_clean) = s.email_clean);
  end if;
  return gone;
end;
$$;

-- One webhook for each change, never for a repeat: the callers look first, one at a time for each address.
create function mail.contact_emit(m mail.email_messages, p_event text, p_topic uuid default null) returns void
language sql security definer set search_path = mail, public as $$
  select webhook_emit(m.workspace_id, p_event, 'ct:' || gen_random_uuid(), jsonb_build_object('email', lower(m.to_email), 'topic',
    (select jsonb_build_object('id', t.id, 'name', t.name) from topics t where t.id = p_topic), 'send_id', m.id, 'email_name', (select e.name from emails e where e.id = m.email_id)));
$$;

create function mail.contact_lock(p_ws uuid, p_email text) returns void
language sql security definer set search_path = mail, public as $$
  select pg_advisory_xact_lock(hashtextextended('choices:' || p_ws || ':' || lower(p_email), 0));
$$;

-- What the page behind an unsubscribe link shows. The address is half hidden: an email gets forwarded.
create or replace function mail.email_unsubscribe_info(p_message uuid) returns jsonb
language sql stable security definer set search_path = mail, public as $$
  select jsonb_build_object('from', coalesce(e.from_name, s.from_name), 'to', regexp_replace(m.to_email, '^(.)[^@]*', '\1***'),
    'done', exists (select 1 from suppressions x where x.workspace_id = m.workspace_id and x.email_clean = lower(m.to_email) and (x.reason = 'unsubscribed' or x.left_at is not null)),
    'topic', topic_of(m.email_id),
    'topics', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'name', t.name, 'description', t.description,
      'on', not exists (select 1 from topic_optouts o where o.topic_id = t.id and o.email_clean = lower(m.to_email))) order by lower(t.name))
      from topics t where t.workspace_id = m.workspace_id), '[]'))
  from email_messages m join emails e on e.id = m.email_id left join send_settings s on s.workspace_id = m.workspace_id
  where m.id = p_message;
$$;

-- Out of everything.
create or replace function mail.email_unsubscribe(p_message uuid) returns boolean
language plpgsql security definer set search_path = mail, public as $$
declare
  m email_messages;
  new_ boolean;
begin
  select * into m from email_messages where id = p_message;
  if m.id is null then return false; end if;
  -- A test changes no one.
  if not m.test then
    perform contact_lock(m.workspace_id, m.to_email);
    new_ := not exists (select 1 from suppressions where workspace_id = m.workspace_id and email_clean = lower(m.to_email) and (reason = 'unsubscribed' or left_at is not null));
    perform suppress(m.workspace_id, 'unsubscribe', jsonb_build_array(jsonb_build_object('email_clean', lower(m.to_email), 'reason', 'unsubscribed')));
    if new_ then perform contact_emit(m, 'contact.unsubscribed'); end if;
  end if;
  insert into email_events (workspace_id, message_id, kind, data) values (m.workspace_id, m.id, 'unsubscribed', jsonb_build_object('test', m.test));
  return true;
end;
$$;

-- Back in, by the person alone: the server calls it when they press the button behind a link that only their emails have.
-- In the first hour that's an undo. After it they say so twice (p_sure). Answers 'done', 'confirm', or 'blocked' when they
-- marked an email as spam or the workspace blocked them, which this doesn't change.
create function mail.email_resubscribe(p_message uuid, p_sure boolean default false) returns text
language plpgsql security definer set search_path = mail, public as $$
declare
  m email_messages;
  x suppressions;
begin
  select * into m from email_messages where id = p_message;
  if m.id is null then return null; end if;
  if m.test then return 'done'; end if;
  perform contact_lock(m.workspace_id, m.to_email);
  select * into x from suppressions where workspace_id = m.workspace_id and email_clean = lower(m.to_email) for update;
  if x.reason in ('complained', 'manual') then return 'blocked'; end if;
  if x.email_clean is null or (x.reason <> 'unsubscribed' and x.left_at is null) then return 'done'; end if;
  if not coalesce(p_sure, false) and coalesce(x.left_at, x.at) < now() - interval '1 hour' then return 'confirm'; end if;
  if x.reason = 'unsubscribed' then
    delete from suppressions where workspace_id = m.workspace_id and email_clean = x.email_clean;
  else
    -- Their address bounced as well, and that stays.
    update suppressions set left_at = null where workspace_id = m.workspace_id and email_clean = x.email_clean;
  end if;
  insert into email_events (workspace_id, message_id, kind, data) values (m.workspace_id, m.id, 'resubscribed', '{}');
  perform contact_emit(m, 'contact.resubscribed');
  return 'done';
end;
$$;

-- Which topics they want. p_shown are the ones the page had, so a topic made since isn't turned off unasked. Someone who
-- unsubscribed from everything stays that way, whatever is on here.
create function mail.email_topics_set(p_message uuid, p_shown uuid[], p_on uuid[]) returns boolean
language plpgsql security definer set search_path = mail, public as $$
declare
  m email_messages;
  who text;
  t record;
begin
  select * into m from email_messages where id = p_message;
  if m.id is null then return false; end if;
  if m.test then return true; end if;
  who := lower(m.to_email);
  perform contact_lock(m.workspace_id, who);
  for t in select id, name, id = any (coalesce(p_on, '{}')) as want from topics where workspace_id = m.workspace_id and id = any (coalesce(p_shown, '{}')) order by name loop
    if t.want then
      delete from topic_optouts where topic_id = t.id and email_clean = who;
    else
      insert into topic_optouts (topic_id, email_clean, workspace_id) values (t.id, who, m.workspace_id) on conflict do nothing;
    end if;
    continue when not found;
    insert into email_events (workspace_id, message_id, kind, data) values (m.workspace_id, m.id, case when t.want then 'resubscribed' else 'unsubscribed' end, jsonb_build_object('topic', t.name));
    perform contact_emit(m, case when t.want then 'contact.resubscribed' else 'contact.unsubscribed' end, t.id);
  end loop;
  return true;
end;
$$;

-- An email when someone answers ---------------------------------------------------------------------------------------------

-- What each member chose for a workspace: answers in conversations nobody has and in their own, only in their own, or none.
-- No row is `all` for an owner and `mine` for everyone else.
create table mail.inbox_notify (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null,
  wants text not null check (wants in ('all', 'mine', 'none')),
  updated_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);
alter table mail.inbox_notify enable row level security;
create policy "own row" on mail.inbox_notify for select to authenticated using (user_id = (select auth.uid()) and workspace_id = any ((select mail.my_workspaces())::uuid[]));

alter table mail.send_settings add column inbox_told_at timestamptz;
-- What's here already is nobody's news.
alter table mail.inbox_messages add column told boolean not null default true;
alter table mail.inbox_messages alter column told set default false;
create index inbox_messages_untold on mail.inbox_messages (workspace_id) where (kind = 'in' and not told);

create function mail.inbox_notify_get(p_ws uuid) returns text
language sql stable security definer set search_path = mail, public as $$
  select coalesce((select n.wants from inbox_notify n where n.workspace_id = p_ws and n.user_id = auth.uid()), case when m.role = 'owner' then 'all' else 'mine' end)
  from workspace_members m where m.workspace_id = p_ws and m.user_id = auth.uid();
$$;
create function mail.inbox_notify_set(p_ws uuid, p_wants text) returns void
language plpgsql security definer set search_path = mail, public as $$
begin
  if auth.uid() is null or not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  if p_wants is null or p_wants not in ('all', 'mine', 'none') then raise exception 'Pick which answers you want'; end if;
  insert into inbox_notify (workspace_id, user_id, wants) values (p_ws, auth.uid(), p_wants)
  on conflict (workspace_id, user_id) do update set wants = excluded.wants, updated_at = now();
end;
$$;

-- Each answer asks for the note. One job waits for a workspace at a time, so a burst is one email.
create function mail.inbox_message_in() returns trigger
language plpgsql security definer set search_path = mail, public as $$
declare
  last timestamptz := (select inbox_told_at from send_settings where workspace_id = new.workspace_id);
begin
  perform enqueue_job(new.workspace_id, 'inbox_note', 'inbox', '{}', greatest(120, coalesce(ceil(extract(epoch from last + interval '15 minutes' - now())), 0))::int, 3);
  return null;
end;
$$;
create trigger inbox_messages_in after insert on mail.inbox_messages for each row
  when (new.kind = 'in' and not new.auto and not new.spam) execute function mail.inbox_message_in();

-- What's new since the last note, for each person who hears about it, taken once: { workspace, ids, people: [{ email, total,
-- conversations: [{ id, who, subject, text, count }] }] }. Left out: what the team has answered, closed or called spam since,
-- automatic notes, and anything from an address of ours (p_own, and the one the conversation is sent from), which would answer
-- itself forever. Nobody hears about an email they wrote.
create function mail.inbox_note_take(p_ws uuid, p_own text[] default '{}') returns jsonb
language plpgsql security definer set search_path = mail, public as $$
declare
  ids uuid[];
  r jsonb;
begin
  with t as (update inbox_messages set told = true where workspace_id = p_ws and kind = 'in' and not told returning id) select array_agg(id) into ids from t;
  if ids is null then return null; end if;
  with fresh as (
    select c.id, c.assignee, lower(coalesce(x.from_email, c.email)) as from_email, coalesce(nullif(c.name, ''), c.email) as who, c.subject, c.last_text, x.created_at
    from inbox_messages x join inbox_conversations c on c.id = x.conversation_id
    where x.id = any (ids) and not x.auto and not x.spam and c.state = 'open' and c.waiting
      and lower(coalesce(x.from_email, c.email)) <> lower(c.from_email)
      and not exists (select 1 from unnest(coalesce(p_own, '{}')) o where lower(coalesce(x.from_email, c.email)) = lower(o) or split_part(lower(coalesce(x.from_email, c.email)), '@', 2) = lower(o))
  ), told as (
    select lower(u.email) as email, f.id, f.who, f.subject, f.last_text as text, count(*) as count, max(f.created_at) as at
    from fresh f join workspace_members m on m.workspace_id = p_ws join auth.users u on u.id = m.user_id
    left join inbox_notify n on n.workspace_id = p_ws and n.user_id = m.user_id
    where lower(u.email) <> f.from_email and case
      when exists (select 1 from workspace_members a where a.workspace_id = p_ws and a.user_id = f.assignee) then m.user_id = f.assignee and coalesce(n.wants, 'mine') <> 'none'
      else coalesce(n.wants, case when m.role = 'owner' then 'all' end, 'mine') = 'all' end
    group by 1, 2, 3, 4, 5
  ), ranked as (select *, row_number() over (partition by email order by at desc) as nth, count(*) over (partition by email) as total from told)
  select jsonb_agg(p) into r from (
    select jsonb_build_object('email', email, 'total', max(total), 'conversations',
      jsonb_agg(jsonb_build_object('id', id, 'who', who, 'subject', subject, 'text', text, 'count', count) order by at desc)) as p
    from ranked where nth <= 10 group by email order by email) x;
  if r is null then return null; end if;
  update send_settings set inbox_told_at = now() where workspace_id = p_ws;
  return jsonb_build_object('workspace', (select name from workspaces where id = p_ws), 'ids', to_jsonb(ids), 'people', r);
end;
$$;

-- Nobody got it, for certain: the next try takes them again.
create function mail.inbox_note_back(p_ws uuid, p_ids uuid[]) returns void
language sql security definer set search_path = mail, public as $$
  update inbox_messages set told = false where workspace_id = p_ws and id = any (p_ids);
$$;

-- Who may do what -----------------------------------------------------------------------------------------------------------

revoke all on mail.topics, mail.topic_optouts, mail.inbox_notify from anon, authenticated;
grant select on mail.topics, mail.topic_optouts, mail.inbox_notify to authenticated;
grant all on mail.topics, mail.topic_optouts, mail.inbox_notify to service_role;
revoke all on function mail.topic_save(uuid, uuid, text, text), mail.topics_overview(uuid), mail.topic_delete(uuid, uuid), mail.topic_of(uuid), mail.topic_blocked(uuid, uuid, text),
  mail.automation_topic_check(), mail.contact_emit(mail.email_messages, text, uuid), mail.contact_lock(uuid, text), mail.email_resubscribe(uuid, boolean),
  mail.email_topics_set(uuid, uuid[], uuid[]), mail.inbox_notify_get(uuid), mail.inbox_notify_set(uuid, text), mail.inbox_message_in(), mail.inbox_note_take(uuid, text[]),
  mail.inbox_note_back(uuid, uuid[])
  from public, anon, authenticated;
grant execute on function mail.topic_save(uuid, uuid, text, text), mail.topics_overview(uuid), mail.topic_delete(uuid, uuid), mail.topic_of(uuid), mail.topic_blocked(uuid, uuid, text),
  mail.contact_emit(mail.email_messages, text, uuid), mail.contact_lock(uuid, text), mail.email_resubscribe(uuid, boolean),
  mail.email_topics_set(uuid, uuid[], uuid[]), mail.inbox_notify_get(uuid), mail.inbox_notify_set(uuid, text), mail.inbox_note_take(uuid, text[]),
  mail.inbox_note_back(uuid, uuid[])
  to service_role;
grant execute on function mail.topic_save(uuid, uuid, text, text), mail.topics_overview(uuid), mail.topic_delete(uuid, uuid), mail.inbox_notify_get(uuid), mail.inbox_notify_set(uuid, text)
  to authenticated;
set check_function_bodies = true;
notify pgrst, 'reload schema';
