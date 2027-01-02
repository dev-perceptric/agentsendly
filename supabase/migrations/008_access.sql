-- Who may do what, and who a send may reach.
-- API keys are made and revoked by owners and admins. Tests go to the workspace's own people, up to 200 a day. A new
-- email with no From address borrows the test sender for them. Copies (cc, bcc) skip blocked addresses like everyone
-- else. A campaign leaves room in the month for the emails an app sends.

create or replace function mail.create_api_key_v2(p_workspace uuid, p_name text, p_prefix text, p_hash text, p_scopes text[], p_expires timestamp with time zone, p_test boolean, p_domain text DEFAULT NULL::text) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  kid uuid;
  dom text := lower(nullif(btrim(p_domain), ''));
  sc text[] := case when p_scopes is null or cardinality(p_scopes) = 0 then null else array(select distinct unnest(p_scopes) order by 1) end;
begin
  if not is_member(p_workspace) then raise exception 'Workspace not found'; end if;
  if not is_owner(p_workspace) then raise exception 'Only an owner or admin can make API keys'; end if;
  if coalesce(btrim(p_name), '') = '' or length(btrim(p_name)) > 60 then raise exception 'Name the key (up to 60 characters)'; end if;
  if sc is not null and not sc <@ api_scopes() then raise exception 'Unknown scope'; end if;
  if dom is not null then
    if sc is distinct from array['emails:send'] then raise exception 'A key for one domain can only have the emails:send scope'; end if;
    if not exists (select 1 from sending_domains where workspace_id = p_workspace and (dom = domain or dom like '%.' || domain)) then raise exception 'Domain not found'; end if;
  end if;
  if p_expires is not null and p_expires <= now() then raise exception 'Pick an expiry date in the future'; end if;
  if (select count(*) from api_keys where workspace_id = p_workspace and revoked_at is null) >= 20 then
    raise exception 'A workspace can have 20 keys. Revoke one first.';
  end if;
  insert into api_keys (workspace_id, name, prefix, key_hash, scopes, expires_at, test, from_domain)
  values (p_workspace, btrim(p_name), p_prefix, p_hash, sc, p_expires, coalesce(p_test, false), dom)
  returning id into kid;
  return kid;
end;
$$;

create or replace function mail.revoke_api_key(p_key uuid) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
begin
  update api_keys set revoked_at = now() where id = p_key and revoked_at is null and is_owner(workspace_id);
  if not found then
    raise exception 'Key not found';
  end if;
end;
$$;

-- The copies that may still get it. Null when none are left.
create function mail.copies_open(p_ws uuid, p_list jsonb, p_marketing boolean) returns jsonb
language sql stable security definer set search_path = mail, public as $$
  select jsonb_agg(c.v order by c.n)
  from jsonb_array_elements_text(case when jsonb_typeof(p_list) = 'array' then p_list else '[]' end) with ordinality c(v, n)
  where not exists (select 1 from suppressions s where s.workspace_id = p_ws and s.email_clean = lower(btrim(c.v)) and (p_marketing or s.reason <> 'unsubscribed'));
$$;

-- Emails of this month to keep for the app: last week's pace until the month ends, and a tenth of the plan at most.
create function mail.tx_reserve(p_ws uuid) returns integer
language sql stable security definer set search_path = mail, public as $$
  select least(tx_month_cap(workspace_plan(p_ws)) / 10,
    ceil((select count(*) from email_messages where workspace_id = p_ws and tx and tx_counted and sent_at > now() - interval '7 days') / 7.0
      * ((date_trunc('month', now()) + interval '1 month')::date - now()::date)))::int;
$$;

create or replace function mail.transactional_send_v2(p_ws uuid, p_email uuid, p_to text, p_data jsonb, p_key text, p_build jsonb, p_opts jsonb, p_files jsonb) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $_$
declare
  e emails;
  o jsonb := coalesce(p_opts, '{}');
  -- A test from the app, or any call with a test key: marked test, never counted, and it changes no one.
  is_test boolean := coalesce((o->>'test')::boolean, false) or coalesce((o->>'test_key')::boolean, false);
  sink boolean;
  opt boolean := tx_optional(o);
  dd text := 'tx:' || left(coalesce(nullif(btrim(p_key), ''), gen_random_uuid()::text), 200);
  em text := lower(btrim(coalesce(p_to, '')));
  mid uuid;
  new_id uuid := gen_random_uuid();
  st text;
  blocked boolean;
  extra jsonb;
  at_t timestamptz := coalesce((o->>'send_at')::timestamptz, now());
  used int;
  capn int;
  dused int;
  dcap int;
  s send_settings;
  addr text;
  warn int;
  f jsonb;
  -- No From address anywhere: the test sender, for someone in the workspace.
  lent text;
  cc jsonb;
  bcc jsonb;
begin
  -- A call with this key still being made elsewhere: the API fails fast (409); older callers wait for it (wait).
  if coalesce((o->>'wait')::boolean, false) then
    perform pg_advisory_xact_lock(hashtextextended(p_ws::text || dd, 0));
  elsif not pg_try_advisory_xact_lock(hashtextextended(p_ws::text || dd, 0)) then
    raise exception 'idempotency_in_progress';
  end if;
  select id, status into mid, st from email_messages where workspace_id = p_ws and dedupe = dd;
  if mid is not null then return jsonb_build_object('id', mid, 'status', st, 'repeat', true); end if;
  select * into e from emails where id = p_email and workspace_id = p_ws and kind = 'transactional' and status <> 'archived';
  if e.id is null then raise exception 'Email not found'; end if;
  if em !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(em) > 254 then raise exception 'Check the to address'; end if;
  if p_data is not null and jsonb_typeof(p_data) <> 'object' then raise exception 'data must be an object'; end if;
  -- A test key's send reaches the provider only for a team member's address.
  sink := coalesce((o->>'test_key')::boolean, false) and not exists (
    select 1 from workspace_members wm join auth.users u on u.id = wm.user_id where wm.workspace_id = p_ws and lower(u.email) = em);
  -- The sender: a ready domain, or the test sender to the workspace's own people. A test key's pretend send needs none.
  if not sink then
    s := send_settings_of(p_ws);
    if (case when opt then s.paused else s.tx_paused end) then raise exception 'transactional_paused'; end if;
    addr := lower(coalesce(nullif(o->>'from', ''), e.from_email, s.from_email, ''));
    if addr = '' and o->>'key_domain' is null and not (o ? 'cc' or o ? 'bcc') and is_member_address(p_ws, em) then
      lent := test_sender();
      addr := coalesce(lent, '');
    end if;
    if addr = '' then raise exception 'no_sender'; end if;
    if o->>'key_domain' is not null and split_part(addr, '@', 2) <> (o->>'key_domain') and split_part(addr, '@', 2) not like '%.' || (o->>'key_domain') then
      raise exception 'key_domain:%', o->>'key_domain';
    end if;
    if addr = coalesce(test_sender(), '') then
      if not is_member_address(p_ws, em) or o ? 'cc' or o ? 'bcc' then raise exception 'test_domain_only'; end if;
    elsif (send_domain_for(p_ws, addr, not e.marketing)).id is null then
      raise exception 'domain_not_verified:%', split_part(addr, '@', 2);
    end if;
  end if;
  -- A test from the app isn't counted in the plan, so it only goes to the workspace's own people, and not without end.
  if is_test and not sink then
    if not is_member_address(p_ws, em) then raise exception 'test_members_only'; end if;
    -- A test key's pretend sends are marked delivered 2 seconds on as they're made, and don't count here.
    perform pg_advisory_xact_lock(hashtextextended('tx_test:' || p_ws::text, 0));
    if (select count(*) from email_messages where workspace_id = p_ws and tx and test and status <> 'skipped' and (delivered_at = sent_at + interval '2 seconds') is not true and created_at > now() - interval '1 day') >= 200 then
      raise exception 'test_limit_exceeded';
    end if;
  end if;
  if at_t > now() + interval '7 days 1 minute' then raise exception 'scheduled_at can be up to 7 days ahead'; end if;
  if p_build is not null and e.built_rev is distinct from (p_build->>'rev')::int then
    update emails set html = coalesce(p_build->>'html', html), text = coalesce(p_build->>'text', text),
      links = coalesce(array(select jsonb_array_elements_text(p_build->'links')), links), preheader = coalesce(p_build->>'preheader', preheader),
      built_rev = (p_build->>'rev')::int
    where id = e.id;
  end if;

  blocked := exists (select 1 from suppressions where workspace_id = p_ws and email_clean = em and (e.marketing or opt or reason <> 'unsubscribed'));
  cc := copies_open(p_ws, o->'cc', e.marketing or opt);
  bcc := copies_open(p_ws, o->'bcc', e.marketing or opt);
  extra := jsonb_strip_nulls(jsonb_build_object('subject', o->'subject', 'preheader', o->'preheader', 'cc', cc, 'bcc', bcc,
    'headers', o->'headers', 'tags', o->'tags', 'attachments', o->'attachments_meta', 'finished', case when o ? 'body' then true end, 'scheduled_at', case when o ? 'send_at' then o->'send_at' end,
    'from', coalesce(lower(nullif(o->>'from', '')), lent), 'retry_unclear', case when (o->>'retry_unclear')::boolean then true end, 'optional', case when opt then true end,
    -- Hide data in Logs: the values are kept only until the email has gone (tx_message_status).
    'hidden', case when e.hide_data then true end));
  if e.hide_data and (blocked or sink) then extra := extra - 'subject' - 'preheader'; end if;

  insert into email_messages (id, workspace_id, email_id, to_email, dedupe, vars, status, skip_reason, reply_to, from_name, send_after,
    tx, test, tx_extra, sent_at, delivered_at)
  values (new_id, p_ws, e.id, em, dd,
    case when e.hide_data and (blocked or sink) then tx_masked(p_data) else coalesce(p_data, '{}') end,
    case when blocked then 'skipped' when sink then 'delivered' else 'queued' end,
    case when blocked then 'suppressed' end, coalesce('r-' || new_id || '@' || nullif(o->>'reply_domain', ''), nullif(o->>'reply_to', '')), nullif(left(o->>'from_name', 100), ''), at_t,
    true, is_test, nullif(extra, '{}'),
    case when sink and not blocked then now() end, case when sink and not blocked then now() + interval '2 seconds' end)
  on conflict (workspace_id, dedupe) do nothing
  returning id, status into mid, st;
  if mid is null then
    select id, status into mid, st from email_messages where workspace_id = p_ws and dedupe = dd;
    return jsonb_build_object('id', mid, 'status', st, 'repeat', true);
  end if;

  -- The month's and the day's counts, in the same statement as the send, so a refusal keeps nothing. Every plan stops at
  -- its month (232): a runaway loop in someone's app can't run up a bill or hurt their domain.
  if not blocked and not is_test then
    if not plan_open(p_ws) then raise exception 'transactional_plan_ended'; end if;
    insert into tx_month (workspace_id, month, sends) values (p_ws, date_trunc('month', now())::date, 1)
    on conflict (workspace_id, month) do update set sends = tx_month.sends + 1
    returning sends, warned into used, warn;
    capn := tx_month_cap(workspace_plan(p_ws));
    if used > capn then raise exception 'transactional_quota_exceeded'; end if;
    insert into tx_day (workspace_id, day, sends) values (p_ws, now()::date, 1)
    on conflict (workspace_id, day) do update set sends = tx_day.sends + 1
    returning sends into dused;
    if s.tx_started_at is null then update send_settings set tx_started_at = now() where workspace_id = p_ws and tx_started_at is null; end if;
    dcap := tx_day_limit(coalesce(s.tx_started_at, now()), s.own_product);
    if dused > dcap then raise exception 'daily_limit_exceeded:%', dcap; end if;
    update email_messages set tx_counted = true where id = mid;
    if used >= capn and warn < 100 then
      update tx_month set warned = 100 where workspace_id = p_ws and month = date_trunc('month', now())::date;
      perform enqueue_job(p_ws, 'sending_note', 'tx_limit:' || to_char(now(), 'YYYY-MM') || ':100', jsonb_build_object('about', 'tx_limit', 'share', 100), 0, 3);
    elsif used >= ceil(capn * 0.8) and warn < 80 then
      update tx_month set warned = 80 where workspace_id = p_ws and month = date_trunc('month', now())::date;
      perform enqueue_job(p_ws, 'sending_note', 'tx_limit:' || to_char(now(), 'YYYY-MM') || ':80', jsonb_build_object('about', 'tx_limit', 'share', 80), 0, 3);
    end if;
  end if;

  if not blocked and not sink and jsonb_typeof(o->'body') = 'object' then
    insert into tx_bodies (message_id, html, text) values (mid, o->'body'->>'html', o->'body'->>'text');
  end if;
  if not blocked and not sink and jsonb_typeof(p_files) = 'array' then
    for f in select value from jsonb_array_elements(p_files) loop
      insert into tx_attachments (message_id, filename, content_type, content)
      values (mid, left(f->>'filename', 200), left(f->>'type', 100), decode(f->>'content', 'base64'));
    end loop;
  end if;
  if not blocked and not sink then perform enqueue_job(p_ws, 'send', p_ws::text, '{}', greatest(0, ceil(extract(epoch from at_t - now())))::int, 3); end if;
  return jsonb_build_object('id', mid, 'status', st, 'repeat', false, 'test', is_test);
end;
$_$;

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
        'inbox', s.inbox_on and m.reply_to is null and e.reply_to is null and e.kind in ('broadcast', 'journey'),
        'mail_from', d.mail_from, 'provider', case when d.provider = 'ses' and (d.ses_status = 'verified' or d.provider_id is null) then 'ses' else 'resend' end, 'per_second', s.per_second, 'attempts', tries, 'vars', m.vars, 'sender_user', null,
        'cc', copies_open(p_ws, m.tx_extra->'cc', m.marketing or tx_optional(m.tx_extra)), 'bcc', copies_open(p_ws, m.tx_extra->'bcc', m.marketing or tx_optional(m.tx_extra)), 'headers', m.tx_extra->'headers', 'tags', m.tx_extra->'tags',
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

create or replace function mail.campaign_start(p_ws uuid, p_id uuid) returns integer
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
  kept int := tx_reserve(p_ws);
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
  -- Receipts and sign-in codes stop when the month is used up, so a campaign leaves room for the ones still to come.
  if used > capn - kept then
    raise exception 'This goes to % people. Your plan has % emails left this month, and % of them are kept for the emails your app sends', to_char(n, 'FM999,999,999'), to_char(greatest(capn - (used - n), 0), 'FM999,999,999'), to_char(kept, 'FM999,999,999');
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

revoke all on function mail.copies_open(uuid, jsonb, boolean), mail.tx_reserve(uuid) from public;
grant execute on function mail.copies_open(uuid, jsonb, boolean), mail.tx_reserve(uuid) to service_role;
