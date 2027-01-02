-- Where 009 to 012 meet: a topic someone turned off holds for automations and for a campaign's version B, and a domain
-- added over the API follows the same rules as one added in the app (009).

create or replace function mail.topic_of(p_email uuid) returns uuid
language sql stable security definer set search_path = mail, public as $$
  select coalesce(
    (select nullif(c.audience->>'topic', '')::uuid from campaigns c where c.email_id = p_email),
    (select nullif(c.audience->>'topic', '')::uuid from campaigns c where c.b_email_id = p_email limit 1),
    (select nullif(v.body->>'topic', '')::uuid from automation_emails l join automations a on a.id = l.automation_id
      join automation_versions v on v.automation_id = a.id and v.version = a.live_version where l.email_id = p_email));
$$;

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

  -- What they chose on the unsubscribe page. Campaigns look when it's queued too; here it's the last word, for automations as well.
  if not m.tx and topic_blocked(m.workspace_id, m.email_id, m.to_email) then
    return jsonb_build_object('reason', 'topic');
  end if;

  return null;
end;
$$;

create or replace function mail.api_domain_add(p_ws uuid, p_domain text) returns uuid
language plpgsql security definer set search_path = mail, public as $$
declare
  d text := lower(trim(both '.' from trim(coalesce(p_domain, ''))));
  did uuid;
  had sending_domains;
begin
  if d !~ '^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$' or length(d) > 240 then raise exception 'Not a domain: %', left(p_domain, 100); end if;
  perform pg_advisory_xact_lock(hashtextextended('domain_add:' || p_ws::text, 0));
  if (select count(*) from sending_domains where workspace_id = p_ws) >= 20 then raise exception 'Up to 20 sending domains'; end if;
  select * into had from sending_domains where domain = d for update;
  if had.id is not null then
    if had.workspace_id = p_ws or not domain_claim_open(had) then raise exception 'That domain is already added to a workspace'; end if;
    delete from sending_domains where id = had.id;
    insert into audit_log (workspace_id, action, target) values (had.workspace_id, 'sending.domain_remove', d);
  end if;
  insert into sending_domains (workspace_id, domain, mail_from, tracking_host) values (p_ws, d, 'send.' || d, 't.' || d) returning id into did;
  perform send_settings_of(p_ws);
  perform enqueue_job(p_ws, 'domain_check', did::text, jsonb_build_object('domain_id', did), 0, 5);
  insert into audit_log (workspace_id, action, target, data) values (p_ws, 'sending.domain_add', d, '{"via": "api"}');
  return did;
end;
$$;
