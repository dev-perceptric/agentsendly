-- What an agent or a script can do over the API besides sending: design emails, add and check sending domains, see who
-- it can send as, and look through the webhooks' deliveries.
--
-- The API calls these with the service role, after it has checked the key and its scopes, so each one takes the
-- workspace and touches nothing outside it. Nobody else can run them.

-- Scopes --------------------------------------------------------------------------------------------------------------

-- New names, so a key that was made with a list of scopes can still do exactly what it could before.
create or replace function mail.api_scopes() returns text[]
language sql immutable set search_path to 'mail', 'public' as $$
  select array['emails:send', 'emails:read', 'emails:write', 'contacts:read', 'contacts:write', 'lists:write', 'domains:read', 'domains:write',
    'blocked:read', 'blocked:write', 'webhooks:read', 'webhooks:write'];
$$;

-- A connected app can be allowed to set things up too. The apps people connected before this keep the access they had.
alter table public.oauth_codes drop constraint oauth_codes_access_check;
alter table public.oauth_codes add constraint oauth_codes_access_check check (access in ('read', 'full', 'setup'));
alter table public.oauth_grants drop constraint oauth_grants_access_check;
alter table public.oauth_grants add constraint oauth_grants_access_check check (access in ('read', 'full', 'setup'));

-- Emails --------------------------------------------------------------------------------------------------------------

-- Makes an email (p_ref null) or changes one, named by its ID or its row's id. p_values holds only what to set: slug (when
-- making one), name, subject, preheader, doc, from_name, from_email, reply_to. The design was cleaned before it got here
-- (src/mail/lib/emails/designInput.ts). The one it replaces stays in the email's versions, so a person can go back.
create function mail.api_email_save(p_ws uuid, p_ref text, p_values jsonb) returns text
language plpgsql security definer set search_path = mail, public as $$
declare
  v jsonb := coalesce(p_values, '{}'::jsonb);
  e emails;
  n text := left(nullif(btrim(v->>'name'), ''), 200);
  sl text := nullif(lower(btrim(coalesce(v->>'slug', ''))), '');
  f text := nullif(lower(btrim(coalesce(v->>'from_email', ''))), '');
  r text := nullif(lower(btrim(coalesce(v->>'reply_to', ''))), '');
  base text;
  i int := 1;
  -- Words the API's own addresses use, like /api/v1/emails/sends.
  taken constant text[] := array['send', 'sends', 'send-batch', 'preview'];
begin
  if jsonb_typeof(v) <> 'object' then raise exception 'Send an object'; end if;
  if v ? 'doc' and jsonb_typeof(v->'doc') <> 'object' then raise exception 'The email is not valid'; end if;
  if v ? 'doc' and length((v->'doc')::text) > 400000 then raise exception 'This email is too big. Use fewer blocks or shorter text'; end if;
  if f is not null and f is distinct from test_sender() then
    if f !~ '^[^@\s"<>]+@[^@\s"<>]+\.[^@\s"<>]+$' then raise exception 'Check the From address'; end if;
    if not exists (select 1 from sending_domains d where d.workspace_id = p_ws and (split_part(f, '@', 2) = d.domain or split_part(f, '@', 2) like '%.' || d.domain)) then
      raise exception 'Add % in Domains first', split_part(f, '@', 2);
    end if;
  end if;
  if r is not null and r !~ '^[^@\s"<>]+@[^@\s"<>]+\.[^@\s"<>]+$' then raise exception 'Check the reply address'; end if;

  if p_ref is null then
    -- One at a time for each workspace, so two calls can't take the same ID or pass the limit together.
    perform pg_advisory_xact_lock(hashtextextended('tx_own:' || p_ws::text, 0));
    if (select count(*) from emails where workspace_id = p_ws and kind = 'transactional' and status <> 'archived') >= 200 then raise exception 'Up to 200 emails'; end if;
    n := coalesce(n, 'Untitled email');
    if sl is not null then
      if sl !~ '^[a-z0-9][a-z0-9-]{0,59}$' then raise exception 'Use lowercase letters, numbers and dashes for the ID'; end if;
      if sl = any (taken) then raise exception 'That ID is reserved. Pick another one'; end if;
      if exists (select 1 from emails where workspace_id = p_ws and kind = 'transactional' and status <> 'archived' and slug = sl) then raise exception 'Another email has that ID'; end if;
    else
      base := coalesce(nullif(left(trim(both '-' from regexp_replace(lower(n), '[^a-z0-9]+', '-', 'g')), 50), ''), 'email');
      sl := base;
      while sl = any (taken) or exists (select 1 from emails where workspace_id = p_ws and kind = 'transactional' and status <> 'archived' and slug = sl) loop
        i := i + 1;
        sl := base || '-' || i;
      end loop;
    end if;
    insert into emails (workspace_id, name, kind, subject, preheader, html, text, doc, status, marketing, slug)
    values (p_ws, n, 'transactional', left(coalesce(nullif(btrim(v->>'subject'), ''), n), 300), left(coalesce(v->>'preheader', ''), 300), '', '', v->'doc', 'draft', false, sl)
    returning * into e;
  else
    select * into e from emails
    where workspace_id = p_ws and kind = 'transactional' and status <> 'archived' and (slug = lower(p_ref) or id::text = lower(p_ref))
    order by (slug = lower(p_ref)) desc limit 1 for update;
    if e.id is null then raise exception 'Email not found'; end if;
    if v ? 'doc' and e.doc is not null and e.doc is distinct from v->'doc' then
      insert into email_versions (workspace_id, ref, doc, subject, note)
      values (p_ws, 'em:' || e.id, e.doc, left(e.subject, 200), 'Before a change over the API');
      delete from email_versions where id in (
        select id from email_versions where workspace_id = p_ws and ref = 'em:' || e.id order by created_at desc offset 50);
    end if;
  end if;

  update emails set
    name = coalesce(n, name),
    subject = case when nullif(btrim(v->>'subject'), '') is null then subject else left(btrim(v->>'subject'), 300) end,
    preheader = case when v ? 'preheader' then left(coalesce(v->>'preheader', ''), 300) else preheader end,
    -- The design holds the preheader that is sent, so the two change together.
    doc = case
      when v ? 'doc' then v->'doc'
      when v ? 'preheader' and doc is not null then jsonb_set(doc, '{settings}', coalesce(doc->'settings', '{}'::jsonb) || jsonb_build_object('preheader', coalesce(v->>'preheader', '')))
      else doc end,
    from_name = case when v ? 'from_name' then left(nullif(btrim(regexp_replace(v->>'from_name', '[\r\n\t]+', ' ', 'g')), ''), 80) else from_name end,
    from_email = case when v ? 'from_email' then f else from_email end,
    reply_to = case when v ? 'reply_to' then r else reply_to end,
    -- No person wrote this, so someone who has the email open is told it changed instead of saving over it.
    updated_at = now(), updated_by = null, draft_rev = draft_rev + 1
  where id = e.id;
  return e.slug;
end;
$$;

-- Domains -------------------------------------------------------------------------------------------------------------

-- The workspace's sending domains with their DNS records, oldest first. p_ref picks one, by its ID or its name.
create function mail.api_domains(p_ws uuid, p_ref text default null) returns jsonb
language sql stable security definer set search_path = mail, public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', d.id, 'domain', d.domain, 'ready', d.tx_ready, 'records', d.records, 'error', coalesce(d.error, case when d.provider_id is null then d.ses_error end),
    'checked_at', d.checked_at, 'created_at', d.created_at) order by d.created_at, d.id), '[]'::jsonb)
  from sending_domains d
  where d.workspace_id = p_ws and (p_ref is null or d.domain = lower(p_ref) or d.id::text = lower(p_ref));
$$;

-- Adds a domain and starts its first check. The same rules as sending_domain_add, which a signed-in owner or admin runs.
create function mail.api_domain_add(p_ws uuid, p_domain text) returns uuid
language plpgsql security definer set search_path = mail, public as $$
declare
  d text := lower(trim(both '.' from trim(coalesce(p_domain, ''))));
  did uuid;
begin
  if d !~ '^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$' or length(d) > 240 then raise exception 'Not a domain: %', left(p_domain, 100); end if;
  perform pg_advisory_xact_lock(hashtextextended('domain_add:' || p_ws::text, 0));
  if (select count(*) from sending_domains where workspace_id = p_ws) >= 20 then raise exception 'Up to 20 sending domains'; end if;
  if exists (select 1 from sending_domains where domain = d) then raise exception 'That domain is already added to a workspace'; end if;
  insert into sending_domains (workspace_id, domain, mail_from, tracking_host) values (p_ws, d, 'send.' || d, 't.' || d) returning id into did;
  perform send_settings_of(p_ws);
  perform enqueue_job(p_ws, 'domain_check', did::text, jsonb_build_object('domain_id', did), 0, 5);
  insert into audit_log (workspace_id, action, target, data) values (p_ws, 'sending.domain_add', d, '{"via": "api"}');
  return did;
end;
$$;

-- Looks a domain's records up again, in a few seconds. False when the workspace has no such domain.
create function mail.api_domain_check(p_ws uuid, p_ref text) returns boolean
language plpgsql security definer set search_path = mail, public as $$
declare
  did uuid;
begin
  select id into did from sending_domains where workspace_id = p_ws and (domain = lower(p_ref) or id::text = lower(p_ref));
  if did is null then return false; end if;
  perform enqueue_job(p_ws, 'domain_check', did::text, jsonb_build_object('domain_id', did), 0, 5);
  return true;
end;
$$;

-- Who the workspace can send as: any address on a domain that is ready, and the shared test address, which reaches only
-- the workspace's own people. `default_from` is what an email without a From address of its own uses.
create function mail.api_senders(p_ws uuid) returns jsonb
language sql stable security definer set search_path = mail, public as $$
  select jsonb_build_object(
    'domains', coalesce((select jsonb_agg(d.domain order by d.domain) from sending_domains d where d.workspace_id = p_ws and d.tx_ready), '[]'::jsonb),
    'default_from', (select s.from_email from send_settings s where s.workspace_id = p_ws),
    'default_name', (select s.from_name from send_settings s where s.workspace_id = p_ws),
    'test_sender', test_sender());
$$;

-- Webhooks ------------------------------------------------------------------------------------------------------------

-- A page of every endpoint's deliveries from the last 30 days, newest first: GET /api/v1/webhook-events. One thing that
-- happened is told to several endpoints at the same moment, so the page before ends at a time and an ID.
create function mail.webhook_events_page(p_ws uuid, p_endpoint uuid, p_status text, p_before timestamptz, p_before_id uuid, p_limit integer) returns jsonb
language sql stable security definer set search_path = mail, public as $$
  select coalesce(jsonb_agg(to_jsonb(x) order by x.created_at desc, x.id desc), '[]'::jsonb) from (
    select d.id, d.endpoint_id, d.event as type, d.status, d.attempts, d.code as answer_code, d.error, d.test, d.created_at, d.sent_at, d.next_at
    from webhook_deliveries d
    where d.workspace_id = p_ws
      and d.created_at > now() - interval '30 days'
      and (p_endpoint is null or d.endpoint_id = p_endpoint)
      and (p_status is null or d.status = p_status)
      and (p_before is null or (d.created_at, d.id) < (p_before, coalesce(p_before_id, '00000000-0000-0000-0000-000000000000'::uuid)))
    order by d.created_at desc, d.id desc
    limit least(greatest(coalesce(p_limit, 50), 1), 101)
  ) x;
$$;

-- Only the server runs these.
revoke all on function mail.api_email_save(uuid, text, jsonb), mail.api_domains(uuid, text), mail.api_domain_add(uuid, text),
  mail.api_domain_check(uuid, text), mail.api_senders(uuid), mail.webhook_events_page(uuid, uuid, text, timestamptz, uuid, integer)
  from public, anon, authenticated;
grant execute on function mail.api_email_save(uuid, text, jsonb), mail.api_domains(uuid, text), mail.api_domain_add(uuid, text),
  mail.api_domain_check(uuid, text), mail.api_senders(uuid), mail.webhook_events_page(uuid, uuid, text, timestamptz, uuid, integer)
  to service_role;
notify pgrst, 'reload schema';
