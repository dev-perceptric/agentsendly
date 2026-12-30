-- Campaigns: one email to many contacts, now or at a set time. From Claritia's campaigns, without its A/B tests,
-- topics and planner.
--
--   a campaign    is an emails row of kind 'broadcast' (its name, subject, sender and design) plus a campaigns row (who
--                 gets it, when, and how far it is)
--   its state     is emails.status: draft, scheduled (waits for send_at), sending, sent. `paused` holds the last two back
--   who gets it   is worked out when it starts, so a scheduled one reaches whoever is in the segment then
--   never twice   one message for each address, by its dedupe key, however often the start is asked for or repeated
--   the plan      each person counts as one email of the month, taken before the first one goes: all of them or none
--   receipts      go on whatever a campaign does. Campaigns have their own pause, their own day's room and their own job
--
-- campaign_send starts one, for the server alone, which builds the design first. The worker's campaign_send job then
-- repeats campaigns_step (start what's due, queue the next few thousand, finish) and campaign_claim (hand some over).

set check_function_bodies = false;

create table mail.campaigns (
  email_id uuid primary key references mail.emails(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  audience jsonb not null default '{}' check (jsonb_typeof(audience) = 'object' and length(audience::text) <= 10000),
  send_at timestamptz,
  paused boolean not null default false,
  -- Why the app paused it; null when a person did.
  paused_why text check (length(paused_why) <= 300),
  -- Everyone it's for, blocked people left out, counted when it started.
  recipients integer not null default 0,
  -- Queueing goes by address, a few thousand at a time; this is the last one queued.
  queued_to text not null default '',
  queued_all boolean not null default false,
  sent_by uuid,
  started_at timestamptz,
  finished_at timestamptz,
  stopped_at timestamptz,
  created_at timestamptz not null default now()
);
create index campaigns_workspace on mail.campaigns (workspace_id, created_at desc);
alter table mail.campaigns enable row level security;
create policy "members read" on mail.campaigns for select to authenticated using (workspace_id = any ((select mail.my_workspaces())::uuid[]));

-- Campaigns pause apart from everything the API sends: `paused` stays for the API's optional emails.
alter table mail.send_settings
  add column campaigns_paused boolean not null default false,
  add column campaigns_paused_at timestamptz,
  add column campaigns_paused_reason text check (length(campaigns_paused_reason) <= 300),
  add column campaigns_resumed_at timestamptz;
-- A campaign's own queue, so claiming it never walks past receipts.
create index email_messages_campaign_ready on mail.email_messages (workspace_id, email_id, send_after) where (status = 'queued' and not tx);
create index email_messages_campaign_sent on mail.email_messages (workspace_id, sent_at) where (sent_at is not null and not tx);

-- A new draft: blank, from a template, or a copy of another campaign.
create function mail.campaign_new(p_ws uuid, p_name text, p_subject text default '', p_preheader text default '', p_doc jsonb default null, p_copy uuid default null) returns uuid
language plpgsql security definer set search_path = mail, public as $$
declare
  n text := left(coalesce(nullif(btrim(p_name), ''), 'Untitled campaign'), 200);
  o emails;
  aud jsonb := '{}';
  id_ uuid;
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  if p_doc is not null and jsonb_typeof(p_doc) <> 'object' then raise exception 'The email is not valid'; end if;
  if (select count(*) from emails where workspace_id = p_ws and kind = 'broadcast' and status = 'draft') >= 200 then raise exception 'Up to 200 drafts. Delete some first.'; end if;
  if p_copy is not null then
    select * into o from emails where id = p_copy and workspace_id = p_ws and kind = 'broadcast';
    if not found then raise exception 'Campaign not found'; end if;
    select audience into aud from campaigns where email_id = p_copy;
  end if;
  insert into emails (workspace_id, name, kind, subject, preheader, html, text, doc, status, marketing, from_name, from_email, reply_to, sample_data, created_by, updated_by)
  values (p_ws, n, 'broadcast', left(coalesce(nullif(btrim(p_subject), ''), o.subject, ''), 300), left(coalesce(nullif(p_preheader, ''), o.preheader, ''), 300), '', '',
    coalesce(p_doc, o.doc), 'draft', true, o.from_name, o.from_email, o.reply_to, o.sample_data, auth.uid(), auth.uid())
  returning id into id_;
  insert into campaigns (email_id, workspace_id, audience) values (id_, p_ws, coalesce(aud, '{}'));
  return id_;
end;
$$;

-- Only the keys given change. The name can change at any time, the rest while it's a draft.
create function mail.campaign_save(p_ws uuid, p_id uuid, p_values jsonb) returns void
language plpgsql security definer set search_path = mail, public as $$
declare
  e emails;
  f text := lower(btrim(coalesce(p_values->>'from_email', '')));
  r text := lower(btrim(coalesce(p_values->>'reply_to', '')));
  ok constant text := '^[^@\s"<>]+@[^@\s"<>]+\.[^@\s"<>]+$';
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  if p_values is null or jsonb_typeof(p_values) <> 'object' then raise exception 'Send an object'; end if;
  select * into e from emails where id = p_id and workspace_id = p_ws and kind = 'broadcast' for update;
  if not found then raise exception 'Campaign not found'; end if;
  if e.status <> 'draft' and p_values - 'name' <> '{}' then raise exception 'This campaign is not a draft anymore'; end if;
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

-- A draft goes for good. One that was sent stays, with its results.
create function mail.campaign_delete(p_ws uuid, p_id uuid) returns void
language plpgsql security definer set search_path = mail, public as $$
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  delete from emails where id = p_id and workspace_id = p_ws and kind = 'broadcast' and status = 'draft'
    and not exists (select 1 from email_messages m where m.email_id = p_id and not m.test);
  if not found then raise exception 'Only a draft can be deleted'; end if;
end;
$$;

-- The postal address every campaign carries.
create function mail.sender_address_save(p_ws uuid, p_address text) returns void
language plpgsql security definer set search_path = mail, public as $$
declare
  a text := btrim(regexp_replace(coalesce(p_address, ''), '\s+', ' ', 'g'));
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  if length(a) < 8 then raise exception 'Add your full postal address'; end if;
  if length(a) > 300 then raise exception 'Up to 300 characters'; end if;
  perform send_settings_of(p_ws);
  update send_settings set address = a, updated_at = now() where workspace_id = p_ws;
end;
$$;

-- How many people an audience reaches, and how many of them are left out because they're blocked.
create function mail.campaign_preview(p_ws uuid, p_audience jsonb) returns jsonb
language plpgsql stable security definer set search_path = mail, public as $$
declare
  r jsonb;
begin
  perform audience_may(p_ws);
  select jsonb_build_object('people', count(*) filter (where x.email_clean is null), 'skipped', count(x.email_clean)) into r
  from contacts_in(p_ws, p_audience) c left join suppressions x on x.workspace_id = p_ws and x.email_clean = c.email;
  return r;
end;
$$;

-- How each campaign did: tests left out, and opens by a mail scanner too.
create function mail.campaign_counts(p_ws uuid, p_id uuid default null) returns table (email_id uuid, queued bigint, sent bigint, delivered bigint, opened bigint, clicked bigint, unsubscribed bigint, bounced bigint, complained bigint, skipped bigint, failed bigint)
language sql stable security definer set search_path = mail, public as $$
  select m.email_id, count(*) filter (where m.status in ('queued', 'sending')), count(m.sent_at), count(*) filter (where m.delivered_at is not null and m.status not in ('bounced', 'rejected')),
    count(*) filter (where m.first_open_at is not null and not m.bot_open), count(m.first_click_at),
    count(*) filter (where exists (select 1 from email_events v where v.message_id = m.id and v.kind = 'unsubscribed')),
    count(*) filter (where m.status = 'bounced'), count(*) filter (where m.complained_at is not null),
    count(*) filter (where m.status = 'skipped'), count(*) filter (where m.status in ('failed', 'rejected', 'unknown'))
  from campaigns c join email_messages m on m.email_id = c.email_id and not m.tx
  where c.workspace_id = p_ws and (p_id is null or c.email_id = p_id)
  group by m.email_id;
$$;

create function mail.campaigns_overview(p_ws uuid) returns jsonb
language plpgsql stable security definer set search_path = mail, public as $$
begin
  perform audience_may(p_ws);
  return coalesce((select jsonb_agg(to_jsonb(x) order by x.at desc) from (
    select e.id, e.name, e.subject, e.status, c.paused, c.send_at, c.started_at, c.finished_at, c.stopped_at, c.recipients, e.updated_at,
      coalesce(c.started_at, e.updated_at) as at, coalesce(n.sent, 0) as sent, coalesce(n.delivered, 0) as delivered, coalesce(n.opened, 0) as opened,
      coalesce(n.clicked, 0) as clicked, coalesce(n.unsubscribed, 0) as unsubscribed
    from campaigns c join emails e on e.id = c.email_id left join campaign_counts(p_ws) n on n.email_id = c.email_id
    where c.workspace_id = p_ws and e.status <> 'archived' order by coalesce(c.started_at, e.updated_at) desc limit 500) x), '[]');
end;
$$;

-- What campaigns need from the workspace: the plan and its room, the sender, the address, and whether they're paused.
create function mail.campaigns_setup(p_ws uuid) returns jsonb
language plpgsql stable security definer set search_path = mail, public as $$
declare
  s send_settings;
  p text := workspace_plan(p_ws);
begin
  perform audience_may(p_ws);
  select * into s from send_settings where workspace_id = p_ws;
  return jsonb_build_object('paid', p <> 'free', 'cap', tx_month_cap(p),
    'used', coalesce((select sends from tx_month where workspace_id = p_ws and month = date_trunc('month', now())::date), 0),
    'day_cap', campaign_day_room(p_ws, true), 'from_name', s.from_name, 'from_email', s.from_email, 'reply_to', s.reply_to, 'address', s.address,
    'paused', coalesce(s.campaigns_paused, false), 'paused_reason', s.campaigns_paused_reason);
end;
$$;

-- One campaign: its settings, how it did, and its most clicked links.
create function mail.campaign_get(p_ws uuid, p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = mail, public as $$
declare
  e emails;
  c campaigns;
  s send_settings;
begin
  perform audience_may(p_ws);
  select * into e from emails where id = p_id and workspace_id = p_ws and kind = 'broadcast' and status <> 'archived';
  if not found then return null; end if;
  select * into c from campaigns where email_id = p_id;
  select * into s from send_settings where workspace_id = p_ws;
  return to_jsonb(c) - 'queued_to' || jsonb_build_object('id', e.id, 'name', e.name, 'subject', e.subject, 'preheader', e.preheader, 'status', e.status,
    'from_name', e.from_name, 'from_email', e.from_email, 'reply_to', e.reply_to, 'doc', e.doc, 'html', case when e.status <> 'draft' then e.html end,
    'sample_data', e.sample_data, 'draft_rev', e.draft_rev, 'updated_at', e.updated_at,
    'domain_ready', (send_domain_for(p_ws, coalesce(e.from_email, s.from_email, ''), false)).id is not null,
    'counts', (select to_jsonb(n) - 'email_id' from campaign_counts(p_ws, p_id) n),
    'links', case when c.started_at is null then '[]'::jsonb else coalesce((select jsonb_agg(to_jsonb(l) order by l.people desc) from (
      select e.links[(v.data->>'link')::int + 1] as url, count(distinct v.message_id) as people
      from email_events v join email_messages m on m.id = v.message_id
      where m.email_id = p_id and not m.tx and v.kind = 'clicked' and (v.data->>'human')::boolean
      group by 1 order by 2 desc limit 20) l where l.url is not null), '[]') end);
end;
$$;

-- Who a campaign went to, fifty at a time by address.
create function mail.campaign_people(p_ws uuid, p_id uuid, p_show text default 'all', p_q text default '', p_after text default '', p_limit integer default 50) returns jsonb
language plpgsql stable security definer set search_path = mail, public as $$
declare
  q text := '%' || replace(replace(replace(lower(btrim(coalesce(p_q, ''))), '\', '\\'), '%', '\%'), '_', '\_') || '%';
begin
  perform audience_may(p_ws);
  return coalesce((select jsonb_agg(to_jsonb(x) order by x.email) from (
    select m.id, m.to_email as email, m.status, m.skip_reason, m.error, m.sent_at, case when not m.bot_open then m.first_open_at end as opened_at, m.first_click_at as clicked_at,
      exists (select 1 from email_events v where v.message_id = m.id and v.kind = 'unsubscribed') as unsubscribed
    from email_messages m
    where m.workspace_id = p_ws and m.email_id = p_id and not m.tx and m.to_email > coalesce(p_after, '') and m.to_email like q
      and case coalesce(p_show, 'all')
        when 'opened' then m.first_open_at is not null and not m.bot_open
        when 'clicked' then m.first_click_at is not null
        when 'unsubscribed' then exists (select 1 from email_events v where v.message_id = m.id and v.kind = 'unsubscribed')
        when 'bounced' then m.status = 'bounced'
        when 'complained' then m.complained_at is not null
        when 'missed' then m.status in ('skipped', 'failed', 'rejected', 'unknown')
        else true end
    order by m.to_email limit least(greatest(coalesce(p_limit, 50), 1), 200)) x), '[]');
end;
$$;

-- What a contact's own fields give the email: {{first_name}}, {{plan}}. Their address too.
create function mail.contact_vars(c mail.contacts) returns jsonb
language sql immutable set search_path = mail, public as $$
  select jsonb_strip_nulls(c.fields || jsonb_build_object('first_name', c.first_name, 'last_name', c.last_name, 'company', c.company, 'title', c.title, 'email', c.email));
$$;

-- How many campaign emails may go in a day (p_whole), or still today. A new sender starts at 1,000 and doubles each
-- week, as receipts do, counted apart from them.
create function mail.campaign_day_room(p_ws uuid, p_whole boolean default false) returns integer
language plpgsql stable security definer set search_path = mail, public as $$
declare
  s send_settings;
  cap int;
begin
  select * into s from send_settings where workspace_id = p_ws;
  cap := least(coalesce(s.per_day, 50000), coalesce(tx_day_limit(s.tx_started_at, coalesce(s.own_product, false)), 2147483647));
  if p_whole then return cap; end if;
  return greatest(cap - (select count(*) from email_messages where workspace_id = p_ws and not tx and sent_at > now() - interval '1 day'), 0);
end;
$$;

-- Everything that must be true to start, checked here so that no way in can miss it, then the plan's room is taken for
-- everyone at once. Raises what to fix.
create function mail.campaign_start(p_ws uuid, p_id uuid) returns integer
language plpgsql security definer set search_path = mail, public as $$
declare
  e emails;
  c campaigns;
  s send_settings := send_settings_of(p_ws);
  addr text;
  n int;
  used int;
  warn int;
  capn int := tx_month_cap(workspace_plan(p_ws));
  share int;
begin
  select * into e from emails where id = p_id and workspace_id = p_ws and kind = 'broadcast' for update;
  select * into c from campaigns where email_id = p_id for update;
  if c.email_id is null then raise exception 'Campaign not found'; end if;
  perform campaign_check(p_ws, p_id);
  select (campaign_preview(p_ws, c.audience)->>'people')::int into n;
  if n = 0 then raise exception 'Nobody in this audience can get it'; end if;
  insert into tx_month (workspace_id, month, sends) values (p_ws, date_trunc('month', now())::date, n)
  on conflict (workspace_id, month) do update set sends = tx_month.sends + n
  returning sends, warned into used, warn;
  if used > capn then
    raise exception 'This goes to % people, and your plan has % emails left this month', to_char(n, 'FM999,999,999'), to_char(greatest(capn - (used - n), 0), 'FM999,999,999');
  end if;
  share := case when used >= capn then 100 when used >= ceil(capn * 0.8) then 80 end;
  if share > warn then
    update tx_month set warned = share where workspace_id = p_ws and month = date_trunc('month', now())::date;
    perform enqueue_job(p_ws, 'sending_note', 'tx_limit:' || to_char(now(), 'YYYY-MM') || ':' || share, jsonb_build_object('about', 'tx_limit', 'share', share), 0, 3);
  end if;
  if s.tx_started_at is null then update send_settings set tx_started_at = now() where workspace_id = p_ws; end if;
  update campaigns set recipients = n, started_at = now(), queued_to = '', queued_all = false where email_id = p_id;
  update emails set status = 'sending', updated_at = now() where id = p_id;
  return n;
end;
$$;

-- The part that's true or not whoever is in the audience.
create function mail.campaign_check(p_ws uuid, p_id uuid) returns void
language plpgsql stable security definer set search_path = mail, public as $$
declare
  e emails;
  s send_settings;
  addr text;
begin
  select * into e from emails where id = p_id and workspace_id = p_ws and kind = 'broadcast';
  select * into s from send_settings where workspace_id = p_ws;
  if workspace_plan(p_ws) = 'free' then raise exception 'Campaigns need a paid plan'; end if;
  if coalesce(s.campaigns_paused, false) then raise exception 'Campaigns are paused for this workspace'; end if;
  if coalesce(btrim(e.subject), '') = '' then raise exception 'Add a subject'; end if;
  if coalesce(btrim(s.address), '') = '' then raise exception 'Add your postal address'; end if;
  addr := lower(coalesce(e.from_email, s.from_email, ''));
  if addr = '' then raise exception 'Select who it''s from'; end if;
  if (send_domain_for(p_ws, addr, false)).id is null then raise exception '% isn''t verified in Domains', split_part(addr, '@', 2); end if;
end;
$$;

-- Send, now or at p_send_at (up to 30 days ahead), by the server once it has built the design. p_build.rev is the draft
-- it was built from: a save since then is refused, so what goes is what was checked. Asked again, it changes nothing.
create function mail.campaign_send(p_ws uuid, p_id uuid, p_by uuid, p_send_at timestamptz, p_build jsonb) returns jsonb
language plpgsql security definer set search_path = mail, public as $$
declare
  e emails;
  c campaigns;
  later boolean := p_send_at is not null and p_send_at > now();
  n int;
begin
  select * into e from emails where id = p_id and workspace_id = p_ws and kind = 'broadcast' for update;
  select * into c from campaigns where email_id = p_id for update;
  if c.email_id is null then raise exception 'Campaign not found'; end if;
  if e.status <> 'draft' then return jsonb_build_object('status', e.status, 'people', c.recipients, 'repeat', true); end if;
  if (p_build->>'rev')::int is distinct from e.draft_rev then raise exception 'This campaign was just edited. Check it and send again.'; end if;
  if coalesce(p_build->>'html', '') = '' then raise exception 'Design the email first'; end if;
  if p_send_at > now() + interval '30 days 1 minute' then raise exception 'Schedule it up to 30 days ahead'; end if;
  perform campaign_check(p_ws, p_id);
  update emails set html = p_build->>'html', text = coalesce(p_build->>'text', ''), links = array(select jsonb_array_elements_text(coalesce(p_build->'links', '[]'))),
    preheader = coalesce(p_build->>'preheader', preheader), built_rev = e.draft_rev, status = case when later then 'scheduled' else status end, updated_at = now()
  where id = p_id;
  update campaigns set send_at = case when later then p_send_at end, sent_by = p_by, paused = false, paused_why = null, stopped_at = null, finished_at = null where email_id = p_id;
  if later then
    n := (campaign_preview(p_ws, c.audience)->>'people')::int;
    if n = 0 then raise exception 'Nobody in this audience can get it'; end if;
    update campaigns set recipients = n where email_id = p_id;
  else
    n := campaign_start(p_ws, p_id);
  end if;
  insert into audit_log (workspace_id, actor, action, target, data) values (p_ws, p_by, case when later then 'campaign.scheduled' else 'campaign.sent' end, p_id::text, jsonb_build_object('people', n));
  perform enqueue_job(p_ws, 'campaign_send', p_ws::text, '{"lane": "bulk"}', case when later then greatest(ceil(extract(epoch from p_send_at - now())), 0)::int else 0 end, 3);
  return jsonb_build_object('status', case when later then 'scheduled' else 'sending' end, 'people', n, 'repeat', false);
end;
$$;

-- A test, to people in the workspace only: a test send, so it counts nowhere and changes no one.
create function mail.campaign_test(p_ws uuid, p_id uuid, p_to text[], p_vars jsonb, p_build jsonb) returns jsonb
language plpgsql security definer set search_path = mail, public as $$
declare
  e emails;
  s send_settings := send_settings_of(p_ws);
  addr text;
  t text;
  out jsonb := '[]';
  mid uuid;
begin
  select * into e from emails where id = p_id and workspace_id = p_ws and kind = 'broadcast' and status = 'draft' for update;
  if not found then raise exception 'This campaign is not a draft anymore'; end if;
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

-- Hold it, or go on. What's already with the provider still goes.
create function mail.campaign_pause(p_ws uuid, p_id uuid, p_on boolean) returns void
language plpgsql security definer set search_path = mail, public as $$
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  perform 1 from emails where id = p_id and workspace_id = p_ws and kind = 'broadcast' and status in ('scheduled', 'sending') for update;
  if not found then raise exception 'This campaign isn''t sending'; end if;
  if exists (select 1 from campaigns where email_id = p_id and stopped_at is not null) then raise exception 'This campaign was stopped'; end if;
  update campaigns set paused = coalesce(p_on, true), paused_why = null where email_id = p_id;
  insert into audit_log (workspace_id, actor, action, target) values (p_ws, auth.uid(), case when p_on then 'campaign.paused' else 'campaign.resumed' end, p_id::text);
  if not p_on then perform enqueue_job(p_ws, 'campaign_send', p_ws::text, '{"lane": "bulk"}', 0, 3); end if;
end;
$$;

-- Cancel. One that hasn't started is a draft again. One that has stops for good, and everyone still waiting is skipped
-- and given back to the plan (campaigns_step does it, a few thousand at a time).
create function mail.campaign_cancel(p_ws uuid, p_id uuid) returns text
language plpgsql security definer set search_path = mail, public as $$
declare
  st text;
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  select status into st from emails where id = p_id and workspace_id = p_ws and kind = 'broadcast' for update;
  if st = 'scheduled' then
    update emails set status = 'draft', updated_at = now() where id = p_id;
    update campaigns set send_at = null, paused = false, paused_why = null, recipients = 0 where email_id = p_id;
  elsif st = 'sending' then
    update campaigns set stopped_at = coalesce(stopped_at, now()), paused = false, paused_why = null where email_id = p_id;
    perform enqueue_job(p_ws, 'campaign_send', p_ws::text, '{"lane": "bulk"}', 0, 3);
  else
    raise exception 'This campaign isn''t sending';
  end if;
  insert into audit_log (workspace_id, actor, action, target) values (p_ws, auth.uid(), 'campaign.canceled', p_id::text);
  return case st when 'scheduled' then 'draft' else 'stopped' end;
end;
$$;

-- After too many bounces or complaints, only the owner starts campaigns again, and only what comes after counts.
create function mail.campaigns_resume(p_ws uuid) returns void
language plpgsql security definer set search_path = mail, public as $$
begin
  if not is_owner(p_ws) then raise exception 'Only the workspace owner can resume campaigns'; end if;
  update send_settings set campaigns_paused = false, campaigns_paused_reason = null, campaigns_paused_at = null, campaigns_resumed_at = now(), updated_at = now() where workspace_id = p_ws and campaigns_paused;
  if found then
    insert into audit_log (workspace_id, actor, action, target) values (p_ws, auth.uid(), 'sending.resume', p_ws::text);
    perform enqueue_job(p_ws, 'campaign_send', p_ws::text, '{"lane": "bulk"}', 0, 3);
  end if;
end;
$$;

-- One step for a workspace's campaigns: starts the ones that are due, queues the next people of the ones that started,
-- skips who's left of the ones stopped, and marks the finished ones sent. True while there's more of that to do now.
create function mail.campaigns_step(p_ws uuid, p_many integer default 5000) returns boolean
language plpgsql security definer set search_path = mail, public as $$
declare
  c record;
  n int;
  took int;
  last text;
  more boolean := false;
  why text;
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
        where id in (select id from email_messages where workspace_id = p_ws and email_id = c.email_id and not tx and status = 'queued' limit p_many)
        returning created_at)
      select count(*) into n from gone;
      -- Never queued: given back at once, the first time through.
      if not c.queued_all then
        took := greatest(c.recipients - (select count(*) from email_messages where email_id = c.email_id and not tx), 0);
        update campaigns set queued_all = true, recipients = recipients - took where email_id = c.email_id;
        n := n + took;
      end if;
      perform month_give_back(p_ws, c.started_at, n);
      if n > 0 then more := true; end if;
    elsif workspace_plan(p_ws) = 'free' then
      why := 'Campaigns need a paid plan';
    elsif not c.queued_all then
      begin
        with who as (
          select p.* from contacts_in(p_ws, c.audience) p
          where p.email > c.queued_to and not exists (select 1 from suppressions s where s.workspace_id = p_ws and s.email_clean = p.email)
          order by p.email limit least(p_many, greatest(c.recipients - (select count(*) from email_messages where email_id = c.email_id and not tx), 0))
        ), put as (
          insert into email_messages (workspace_id, email_id, to_email, dedupe, vars, tx_counted, created_at)
          select p_ws, c.email_id, w.email, 'camp:' || c.email_id || ':' || w.email, contact_vars(w::contacts), true, c.started_at from who w
          on conflict (workspace_id, dedupe) do nothing returning 1)
        select count(*), max(who.email) into n, last from who;
        if n > 0 then
          update campaigns set queued_to = last where email_id = c.email_id;
        else
          -- Someone left between the count and now: given back.
          took := c.recipients - (select count(*) from email_messages where email_id = c.email_id and not tx);
          perform month_give_back(p_ws, c.started_at, took);
          update campaigns set queued_all = true, recipients = recipients - took where email_id = c.email_id;
        end if;
        more := true;
      exception when raise_exception then
        why := sqlerrm;
      end;
    end if;
    if why is not null then
      update campaigns set paused = true, paused_why = left(why, 300) where email_id = c.email_id;
      perform enqueue_job(p_ws, 'sending_note', 'campaign_held:' || c.email_id, jsonb_build_object('about', 'campaign_held', 'email_id', c.email_id), 0, 5);
    end if;
  end loop;
  update emails e set status = 'sent', updated_at = now() from campaigns x
  where x.email_id = e.id and x.workspace_id = p_ws and e.status = 'sending' and x.queued_all
    and not exists (select 1 from email_messages m where m.email_id = e.id and not m.tx and m.status in ('queued', 'sending'));
  if found then
    update campaigns x set finished_at = now() from emails e where e.id = x.email_id and x.workspace_id = p_ws and e.status = 'sent' and x.finished_at is null;
  end if;
  return more;
end;
$$;

create function mail.month_give_back(p_ws uuid, p_at timestamptz, p_n integer) returns void
language sql security definer set search_path = mail, public as $$
  update tx_month set sends = greatest(sends - p_n, 0) where workspace_id = p_ws and month = date_trunc('month', p_at)::date and p_n > 0;
$$;

-- The next emails for the worker, marked as with it. Someone who left, bounced or was deleted since is skipped here.
-- Null when it only skipped people: call again. A campaign whose domain is gone is paused, and the
-- people left keep their place.
create function mail.campaign_claim(p_ws uuid, p_limit integer default 14) returns jsonb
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
      select x.id, x.to_email, x.vars, x.attempts, e.id as email_id, e.subject, e.preheader, e.html, e.text, e.links, e.kind,
        coalesce(e.from_name, s.from_name) as from_name, lower(coalesce(e.from_email, s.from_email)) as from_addr, coalesce(e.reply_to, s.reply_to) as reply_to
      from campaigns c join emails e on e.id = c.email_id and e.status = 'sending'
      join email_messages x on x.workspace_id = p_ws and x.email_id = c.email_id and not x.tx and x.status = 'queued' and x.send_after <= now()
      where c.workspace_id = p_ws and not c.paused and c.stopped_at is null
      order by x.send_after, x.id
      limit least(greatest(coalesce(p_limit, 14), 1), room, 200)
      for update of x skip locked
    loop
      seen := seen + 1;
      continue when m.email_id = any (held);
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
        held := held || m.email_id;
        update campaigns set paused = true, paused_why = left(format('%s isn''t verified in Domains', split_part(m.from_addr, '@', 2)), 300) where email_id = m.email_id;
        perform enqueue_job(p_ws, 'sending_note', 'campaign_held:' || m.email_id, jsonb_build_object('about', 'campaign_held', 'email_id', m.email_id), 0, 5);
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

-- Every minute: a job for each workspace whose campaigns have something to do, in case one was lost or a time came.
create function mail.campaigns_due() returns integer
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
  return n;
end;
$$;

-- A list or segment a campaign still needs can't go. Closing a workspace takes them all.
create function mail.audience_in_use() returns trigger
language plpgsql security definer set search_path = mail, public as $$
declare
  n text;
begin
  select e.name into n from campaigns c join emails e on e.id = c.email_id
  where c.workspace_id = old.workspace_id and (e.status = 'scheduled' or (e.status = 'sending' and not c.queued_all)) and c.audience::text like '%' || old.id || '%' limit 1;
  if n is not null and exists (select 1 from workspaces where id = old.workspace_id) then
    raise exception '% still sends to it. Cancel that campaign first.', n;
  end if;
  return old;
end;
$$;
create trigger lists_in_use before delete on mail.lists for each row execute function mail.audience_in_use();
create trigger segments_in_use before delete on mail.segments for each row execute function mail.audience_in_use();

-- A receipt's room for the day is receipts' own: a campaign never uses it up.
create or replace function mail.send_claim(p_ws uuid, p_limit integer DEFAULT 14) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  s send_settings;
  room int;
  m record;
  g jsonb;
  out jsonb := '[]';
  d sending_domains;
  tries int;
  mail jsonb;
  lset uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended('send_claim:' || p_ws::text, 0));
  -- One that asked for it goes back in line instead (retry_unclear), up to its three tries.
  update email_messages set status = 'queued', claimed_at = null, send_after = now()
  where workspace_id = p_ws and status = 'sending' and claimed_at < now() - interval '10 minutes' and tx and attempts < 3 and tx_extra @> '{"retry_unclear": true}';
  update email_messages set status = 'unknown', error = 'The worker stopped mid-send; not sent again in case it went out'
  where workspace_id = p_ws and status = 'sending' and claimed_at < now() - interval '10 minutes';

  select * into s from send_settings where workspace_id = p_ws;
  if s.workspace_id is null or (s.paused and s.tx_paused) then return out; end if;
  room := s.per_day - (select count(*) from email_messages where workspace_id = p_ws and tx and sent_at > now() - interval '1 day');
  if room <= 0 then return out; end if;
  for m in
    select x.id, x.to_email, x.email_id, x.vars, x.from_name, x.reply_to, x.tx, x.tx_extra, x.attempts, e.kind, e.marketing,
      coalesce(case when x.tx then x.tx_extra->>'from' end, e.from_email, s.from_email) as from_addr
    from email_messages x join emails e on e.id = x.email_id
    where x.workspace_id = p_ws and x.status = 'queued' and x.tx and x.send_after <= now()
      and (case when tx_optional(x.tx_extra) then not s.paused else not s.tx_paused end)
    order by tx_optional(x.tx_extra), x.send_after, x.id
    limit least(greatest(coalesce(p_limit, 14), 1), room, 200)
    for update of x skip locked
  loop
    select * into d from send_domain_for(p_ws, m.from_addr, m.tx and not m.marketing);
    g := email_guard(m.id);
    if g is null then
      tries := m.attempts + 1;
      select jsonb_build_object(
        'id', m.id, 'to', m.to_email, 'email_id', e.id, 'kind', e.kind, 'marketing', e.marketing,
        'subject', coalesce(m.tx_extra->>'subject', e.subject), 'preheader', case when b.message_id is null then coalesce(m.tx_extra->>'preheader', e.preheader) else m.tx_extra->>'preheader' end,
        'html', coalesce(b.html, e.html), 'text', coalesce(b.text, e.text), 'finished', b.message_id is not null,
        'links', case when b.message_id is null then to_jsonb(e.links) else '[]'::jsonb end, 'variant', null,
        'from_name', coalesce(m.from_name, e.from_name, s.from_name), 'from_email', m.from_addr, 'retry_unclear', coalesce((m.tx_extra->>'retry_unclear')::boolean, false),
        'reply_to', coalesce(m.reply_to, case when m.tx then e.reply_to end, s.reply_to), 'address', s.address, 'topic', null,
        'mail_from', d.mail_from, 'provider', case when d.provider = 'ses' and (d.ses_status = 'verified' or d.provider_id is null) then 'ses' else 'resend' end, 'per_second', s.per_second, 'attempts', tries, 'vars', m.vars, 'sender_user', null,
        'cc', m.tx_extra->'cc', 'bcc', m.tx_extra->'bcc', 'headers', m.tx_extra->'headers', 'tags', m.tx_extra->'tags',
        'attachments', case when m.tx then (select jsonb_agg(jsonb_build_object('filename', a.filename, 'type', a.content_type, 'content', translate(encode(a.content, 'base64'), E'\n', '')) order by a.id)
          from tx_attachments a where a.message_id = m.id) end)
      into mail
      from emails e left join tx_bodies b on m.tx and b.message_id = m.id where e.id = m.email_id;
      -- The addresses its links went out with, read with the html itself: an edit a moment later can't come between.
      lset := null;
      if m.tx and coalesce(mail->'links', 'null') not in ('null', '[]') then
        lset := md5(mail->>'links')::uuid;
        insert into email_link_sets (email_id, id, links) values (m.email_id, lset, array(select jsonb_array_elements_text(mail->'links')))
        on conflict do nothing;
      end if;
      update email_messages set status = 'sending', claimed_at = now(), attempts = tries, link_set = lset where id = m.id;
      out := out || jsonb_build_array(mail);
    elsif g ? 'retry_at' then
      -- A pause, or a domain that's off for now: it waits, never skipped.
      update email_messages set send_after = (g->>'retry_at')::timestamptz,
        error = case when g->>'reason' = 'domain_wait' then 'Waiting for the sending domain' else error end where id = m.id;
    else
      update email_messages set status = 'skipped', skip_reason = g->>'reason' where id = m.id;
    end if;
  end loop;
  return out;
end;
$$;

-- Only API sends here; campaigns_due looks after the rest.
create or replace function mail.sends_due() returns int
language plpgsql security definer set search_path = mail, public as $$
declare
  r record;
  n int := 0;
begin
  for r in
    select distinct x.workspace_id from email_messages x
    join send_settings s on s.workspace_id = x.workspace_id and not s.tx_paused
    where x.status = 'queued' and x.tx and x.send_after <= now()
    limit 500
  loop
    perform enqueue_job(r.workspace_id, 'send', r.workspace_id::text, '{}'::jsonb, 0, 3);
    n := n + 1;
  end loop;
  update email_messages set status = 'unknown', error = 'The worker stopped mid-send; not sent again in case it went out'
  where status = 'sending' and claimed_at < now() - interval '10 minutes';
  return n + campaigns_due();
end;
$$;

-- A campaign's emails count in the month like any other, so one that never went is given back. The day's count is receipts' own.
create or replace function mail.tx_message_status() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
begin
  if new.tx_counted and new.status in ('failed', 'rejected', 'skipped') then
    update tx_month set sends = greatest(sends - 1, 0) where workspace_id = new.workspace_id and month = date_trunc('month', new.created_at)::date;
    if new.tx then update tx_day set sends = greatest(sends - 1, 0) where workspace_id = new.workspace_id and day = new.created_at::date; end if;
    new.tx_counted := false;
  end if;
  if new.tx and new.status not in ('queued', 'sending') then
    delete from tx_attachments where message_id = new.id;
    delete from tx_bodies where message_id = new.id;
    if coalesce((new.tx_extra->>'hidden')::boolean, false) then
      new.vars := tx_masked(new.vars);
      new.tx_extra := new.tx_extra - 'subject' - 'preheader';
    end if;
  end if;
  return new;
end;
$$;
drop trigger email_messages_tx_status on mail.email_messages;
create trigger email_messages_tx_status before update of status on mail.email_messages for each row
  when ((new.tx or new.tx_counted) and new.status is distinct from old.status) execute function mail.tx_message_status();

-- The last look at one message before it goes.
create or replace function mail.email_guard(p_message uuid, p_now timestamp with time zone DEFAULT now()) RETURNS jsonb
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  m email_messages;
  e emails;
  s send_settings;
  tx_plain boolean;
  addr text;
  tester text := test_sender();
  opt boolean;
begin
  select * into m from email_messages where id = p_message;
  if not found then return jsonb_build_object('reason', 'missing'); end if;
  opt := m.tx and tx_optional(m.tx_extra);
  select * into e from emails where id = m.email_id;
  select * into s from send_settings where workspace_id = m.workspace_id;
  if s.workspace_id is null then return jsonb_build_object('reason', 'no_settings'); end if;
  -- Campaigns, what an app must send and its optional emails each pause by themselves; a paused message waits.
  if (case when not m.tx then s.campaigns_paused when opt then s.paused else s.tx_paused end) then return jsonb_build_object('reason', 'paused', 'retry_at', p_now + interval '10 minutes'); end if;
  tx_plain := e.kind = 'transactional' and not e.marketing;
  addr := lower(coalesce(case when m.tx then m.tx_extra->>'from' end, e.from_email, s.from_email, ''));
  if m.tx and tester is not null and addr = tester then
    -- The test sender only ever reaches the workspace's own people.
    if not is_member_address(m.workspace_id, m.to_email) then return jsonb_build_object('reason', 'not_member'); end if;
  elsif (send_domain_for(m.workspace_id, addr, tx_plain)).id is null then
    if domain_waits(m.workspace_id, addr, m.tx, coalesce((m.tx_extra->>'scheduled_at')::timestamptz, m.created_at)) then
      return jsonb_build_object('reason', 'domain_wait', 'retry_at', p_now + case when m.tx then interval '10 minutes' else interval '1 hour' end);
    end if;
    return jsonb_build_object('reason', 'no_domain');
  end if;
  -- Every kind, tests included: suppressions and erasures. A plain transactional email (187) skips a marketing
  -- unsubscribe, but never a bounce, a complaint or a block.
  if exists (select 1 from suppressions where workspace_id = m.workspace_id and email_clean = lower(m.to_email)
             and (not tx_plain or opt or reason <> 'unsubscribed')) then
    return jsonb_build_object('reason', 'suppressed');
  end if;

  return null;
end;
$$;

-- Campaigns are held to a share on every rule, sooner than receipts, and the owners hear about a pause.
create or replace function mail.send_health_check(p_ws uuid, p_tx boolean, p_kind text) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  s send_settings;
  grp text;
  week timestamptz;
  sent int;
  bad int;
  day_sent int;
  day_bad int;
  over boolean;
  why text;
  hit boolean := false;
begin
  select * into s from send_settings where workspace_id = p_ws;
  if s.workspace_id is null then return false; end if;
  -- Each kind is counted and paused by itself: what an app must send, what it sends as optional, and campaigns.
  foreach grp in array case when p_tx then array['tx'] else array['optional', 'campaign'] end loop
    -- Started again by hand: only what came after counts.
    week := greatest(now() - interval '7 days', case grp when 'tx' then s.tx_resumed_at when 'campaign' then s.campaigns_resumed_at end);
    select count(*), count(*) filter (where sent_at > now() - interval '1 day') into sent, day_sent
    from email_messages where workspace_id = p_ws and sent_at > week and case when not tx then 'campaign' when tx_optional(tx_extra) then 'optional' else 'tx' end = grp;
    select count(*), count(*) filter (where v.at > now() - interval '1 day') into bad, day_bad
    from email_events v join email_messages m on m.id = v.message_id
    where v.workspace_id = p_ws and v.kind = p_kind and v.at > week and case when not m.tx then 'campaign' when tx_optional(m.tx_extra) then 'optional' else 'tx' end = grp
      and (p_kind <> 'bounced' or v.data->>'bounce' = 'hard');
    if p_kind = 'bounced' then
      over := (sent >= 200 and bad * 100 >= sent * 4) or (day_bad >= case grp when 'campaign' then 20 else 50 end and (grp = 'optional' or day_bad * 100 >= day_sent * 4));
      why := format('Hard bounces reached %s of %s sent in 7 days', bad, sent);
    else
      over := (sent >= 500 and bad * 1000 >= sent * 2) or (day_bad >= case grp when 'campaign' then 5 else 10 end and (grp = 'optional' or day_bad * 1000 >= day_sent * 2));
      why := format('Spam complaints reached %s of %s sent in 7 days', bad, sent);
    end if;
    continue when not over;
    hit := true;
    if grp = 'tx' then
      update send_settings set tx_paused = true, tx_paused_at = now(), tx_paused_reason = why where workspace_id = p_ws and not tx_paused;
    elsif grp = 'campaign' then
      update send_settings set campaigns_paused = true, campaigns_paused_at = now(), campaigns_paused_reason = why where workspace_id = p_ws and not campaigns_paused;
    else
      update send_settings set paused = true, paused_at = now(), paused_reason = why where workspace_id = p_ws and not paused;
    end if;
    if found then
      if grp = 'tx' then perform enqueue_job(p_ws, 'sending_note', 'tx_paused', '{"about": "tx_paused"}', 0, 5); end if;
      if grp = 'campaign' then perform enqueue_job(p_ws, 'sending_note', 'campaigns_paused', '{"about": "campaigns_paused"}', 0, 5); end if;
      insert into audit_log (workspace_id, action, target, data)
      values (p_ws, case grp when 'tx' then 'sending.tx_paused' when 'campaign' then 'sending.campaigns_paused' else 'sending.paused' end, p_ws::text,
        jsonb_build_object(case when p_kind = 'bounced' then 'bounces' else 'complaints' end, bad, 'sent', sent));
    end if;
  end loop;
  return hit;
end;
$$;

-- The email to the owners when campaigns were paused.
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
  elsif about = 'tx_limit' then
    return base || jsonb_build_object('cap', tx_month_cap(workspace_plan(p_ws)),
      'sends', coalesce((select sends from tx_month where workspace_id = p_ws and month = date_trunc('month', now())::date), 0));
  end if;
  return null;
end;
$$;

-- The editor saves a campaign's design as it saves an email's.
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
    where id = p_id and workspace_id = p_ws and status = 'draft' and kind in ('transactional', 'broadcast')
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
  select doc, subject into e from emails where id = p_email and workspace_id = p_ws and kind in ('transactional', 'broadcast');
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
  update emails set sample_data = p_sample, updated_at = now(), updated_by = auth.uid() where id = p_id and workspace_id = p_ws and kind in ('transactional', 'broadcast');
  if not found then raise exception 'Email not found'; end if;
end;
$$;

-- Nothing for people who aren't signed in, and no direct writes for people who are.
revoke all on mail.campaigns from anon, authenticated;
grant select on mail.campaigns to authenticated;
grant all on mail.campaigns to service_role;
revoke all on function mail.campaign_new(uuid, text, text, text, jsonb, uuid),
  mail.campaign_save(uuid, uuid, jsonb),
  mail.campaign_delete(uuid, uuid),
  mail.sender_address_save(uuid, text),
  mail.campaign_preview(uuid, jsonb),
  mail.campaign_counts(uuid, uuid),
  mail.campaigns_overview(uuid),
  mail.campaigns_setup(uuid),
  mail.campaign_get(uuid, uuid),
  mail.campaign_people(uuid, uuid, text, text, text, integer),
  mail.contact_vars(mail.contacts),
  mail.campaign_day_room(uuid, boolean),
  mail.campaign_start(uuid, uuid),
  mail.campaign_check(uuid, uuid),
  mail.campaign_send(uuid, uuid, uuid, timestamptz, jsonb),
  mail.campaign_test(uuid, uuid, text[], jsonb, jsonb),
  mail.campaign_pause(uuid, uuid, boolean),
  mail.campaign_cancel(uuid, uuid),
  mail.campaigns_resume(uuid),
  mail.campaigns_step(uuid, integer),
  mail.month_give_back(uuid, timestamptz, integer),
  mail.campaign_claim(uuid, integer),
  mail.campaigns_due(),
  mail.audience_in_use()
  from public, anon, authenticated;
grant execute on function mail.campaign_new(uuid, text, text, text, jsonb, uuid),
  mail.campaign_save(uuid, uuid, jsonb),
  mail.campaign_delete(uuid, uuid),
  mail.sender_address_save(uuid, text),
  mail.campaign_preview(uuid, jsonb),
  mail.campaign_counts(uuid, uuid),
  mail.campaigns_overview(uuid),
  mail.campaigns_setup(uuid),
  mail.campaign_get(uuid, uuid),
  mail.campaign_people(uuid, uuid, text, text, text, integer),
  mail.contact_vars(mail.contacts),
  mail.campaign_day_room(uuid, boolean),
  mail.campaign_start(uuid, uuid),
  mail.campaign_check(uuid, uuid),
  mail.campaign_send(uuid, uuid, uuid, timestamptz, jsonb),
  mail.campaign_test(uuid, uuid, text[], jsonb, jsonb),
  mail.campaign_pause(uuid, uuid, boolean),
  mail.campaign_cancel(uuid, uuid),
  mail.campaigns_resume(uuid),
  mail.campaigns_step(uuid, integer),
  mail.month_give_back(uuid, timestamptz, integer),
  mail.campaign_claim(uuid, integer),
  mail.campaigns_due(),
  mail.audience_in_use()
  to service_role;
grant execute on function mail.campaign_new(uuid, text, text, text, jsonb, uuid),
  mail.campaign_save(uuid, uuid, jsonb),
  mail.campaign_delete(uuid, uuid),
  mail.sender_address_save(uuid, text),
  mail.campaign_preview(uuid, jsonb),
  mail.campaigns_overview(uuid),
  mail.campaigns_setup(uuid),
  mail.campaign_get(uuid, uuid),
  mail.campaign_people(uuid, uuid, text, text, text, integer),
  mail.campaign_pause(uuid, uuid, boolean),
  mail.campaign_cancel(uuid, uuid),
  mail.campaigns_resume(uuid)
  to authenticated;

set check_function_bodies = true;
notify pgrst, 'reload schema';
