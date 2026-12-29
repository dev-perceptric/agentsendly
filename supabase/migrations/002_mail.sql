-- Email sending, from Claritia's transactional emails: its tables and functions with campaigns, contacts, forms and
-- workflows taken out. They have a schema of their own, mail, so nothing here shares a name with the app's tables.
--
--   the queue     email_messages, sent by worker/ through send_claim and send_done; jobs runs everything in the background
--   the guard     email_guard and transactional_send_v2: limits, blocked addresses, the sender's domain, one send per key
--   what happened email_event_apply, from Amazon SES; webhook_emit tells the customer's own endpoints
--
-- Signed-in people read their own workspace's rows from the browser (row rules below); every change goes through a function.
-- workspace_members is the app's members table.

set check_function_bodies = false;
CREATE SCHEMA mail;
-- The request log's months, one table each (mail.api_requests_roll).
create schema if not exists partitions;
revoke all on schema partitions from public;

CREATE FUNCTION mail.api_key_check(p_hash text) RETURNS TABLE(key_id uuid, workspace_id uuid, created_by uuid, name text, prefix text, scopes text[], expires_at timestamp with time zone, expired boolean, test boolean, legacy_422 boolean, plan text, from_domain text)
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  k api_keys;
begin
  select * into k from api_keys where key_hash = p_hash and revoked_at is null;
  if k.id is null then return; end if;
  if (k.expires_at is null or k.expires_at > now()) and (k.last_used_at is null or k.last_used_at < now() - interval '1 minute') then
    update api_keys set last_used_at = now() where id = k.id;
  end if;
  return query select k.id, k.workspace_id, k.created_by, k.name, k.prefix, k.scopes, k.expires_at,
    coalesce(k.expires_at <= now(), false), k.test, k.legacy_422, workspace_plan(k.workspace_id), k.from_domain;
end;
$$;

CREATE FUNCTION mail.api_keys_revoked() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
begin
  if new.revoked_at is not null and old.revoked_at is null then
    delete from webhook_endpoints where api_key_id = new.id;
  end if;
  return null;
end;
$$;

CREATE FUNCTION mail.api_rate_plan(p_plan text, OUT per_s integer, OUT burst integer) RETURNS record
    LANGUAGE sql IMMUTABLE
    SET search_path TO 'mail', 'public'
    AS $$
  select case plan_norm(p_plan) when 'growth' then 2 when 'pro' then 10 when 'scale' then 30 else 1 end,
         case plan_norm(p_plan) when 'pro' then 5 when 'scale' then 10 else 3 end;
$$;

CREATE FUNCTION mail.api_rate_take(p_ws uuid, p_key uuid, p_n integer DEFAULT 1) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  r record := api_rate_plan(workspace_plan(p_ws));
  cap double precision := r.per_s * 60;
  t timestamptz := clock_timestamp();
  wk text := 'ws:' || p_ws::text;
  kk text := 'key:' || coalesce(p_key::text, '');
  w double precision;
  kt double precision;
  n int := greatest(coalesce(p_n, 1), 1);
  wait double precision := 0;
begin
  insert into api_rate (k, tokens, at) values (wk, cap, t) on conflict (k) do nothing;
  select least(cap, tokens + greatest(extract(epoch from t - at), 0) * r.per_s) into w from api_rate where k = wk for update;
  if p_key is not null then
    insert into api_rate (k, tokens, at) values (kk, r.burst, t) on conflict (k) do nothing;
    select least(r.burst, tokens + greatest(extract(epoch from t - at), 0) * r.burst) into kt from api_rate where k = kk for update;
  end if;
  if w < n then wait := (n - w) / r.per_s; end if;
  if kt is not null and kt < 1 then wait := greatest(wait, (1 - kt) / r.burst); end if;
  if wait > 0 then
    return jsonb_build_object('ok', false, 'limit', cap::int, 'remaining', floor(w)::int, 'reset', ceil((cap - w) / r.per_s)::int,
      'retry_after', greatest(1, ceil(wait))::int, 'too_big', n > cap);
  end if;
  update api_rate set tokens = w - n, at = t where k = wk;
  if p_key is not null then update api_rate set tokens = kt - 1, at = t where k = kk; end if;
  return jsonb_build_object('ok', true, 'limit', cap::int, 'remaining', floor(w - n)::int, 'reset', ceil((cap - (w - n)) / r.per_s)::int, 'retry_after', 0);
end;
$$;

CREATE FUNCTION mail.api_request_log(p_hash text, p_method text, p_route text, p_status integer, p_ms integer, p_request_id text, p_code text, p_message text) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  k api_keys%rowtype;
begin
  select * into k from api_keys where key_hash = p_hash;
  if k.id is null then return false; end if;
  if to_regclass('partitions.api_requests_' || to_char(now(), 'YYYY_MM')) is null then perform api_requests_roll(); end if;
  insert into api_requests (workspace_id, key_id, method, route, status, ms, request_id, error_code, error_message)
  values (k.workspace_id, k.id, left(upper(p_method), 10), left(p_route, 200), p_status, greatest(coalesce(p_ms, 0), 0), left(p_request_id, 100),
          left(p_code, 60), left(p_message, 300));
  if k.last_used_at is null or k.last_used_at < now() - interval '1 minute' then
    update api_keys set last_used_at = now() where id = k.id;
  end if;
  return true;
end;
$$;

CREATE FUNCTION mail.api_requests_page(p_ws uuid, p_class text, p_key uuid, p_before timestamp with time zone, p_limit integer) RETURNS jsonb
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
begin
  if auth.uid() is not null and not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  return (
    select coalesce(jsonb_agg(x order by x.created_at desc), '[]') from (
      select r.id, r.method, r.route, r.status, r.ms, r.request_id, r.error_code, r.error_message, r.created_at, r.key_id,
             k.name as key_name, k.prefix as key_prefix
      from api_requests r left join api_keys k on k.id = r.key_id
      where r.workspace_id = p_ws and r.created_at > now() - interval '30 days'
        and (p_key is null or r.key_id = p_key)
        and (p_class is null or (p_class = '2xx' and r.status between 200 and 299) or (p_class = '4xx' and r.status between 400 and 499)
             or (p_class = '5xx' and r.status >= 500))
        and (p_before is null or r.created_at < p_before)
      order by r.created_at desc
      limit least(greatest(coalesce(p_limit, 100), 1), 100)
    ) x
  );
end;
$$;

CREATE FUNCTION mail.api_requests_roll() RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $_$
declare
  m date;
  name text;
  r record;
begin
  for i in 0..2 loop
    m := (date_trunc('month', now()) + make_interval(months => i))::date;
    name := 'api_requests_' || to_char(m, 'YYYY_MM');
    if to_regclass('partitions.' || name) is null then
      execute format('create table partitions.%I partition of mail.api_requests for values from (%L) to (%L)', name, m, (m + interval '1 month')::date);
      execute format('alter table partitions.%I enable row level security', name);
      execute format('revoke all on partitions.%I from public, anon, authenticated', name);
    end if;
  end loop;
  for r in
    select c.relname from pg_inherits i join pg_class c on c.oid = i.inhrelid join pg_namespace n on n.oid = c.relnamespace
    where i.inhparent = 'mail.api_requests'::regclass and n.nspname = 'partitions' and c.relname ~ '^api_requests_[0-9]{4}_[0-9]{2}$'
  loop
    if to_date(right(r.relname, 7), 'YYYY_MM') < (date_trunc('month', now()) - interval '2 months')::date then
      execute format('drop table partitions.%I', r.relname);
    end if;
  end loop;
end;
$_$;

CREATE FUNCTION mail.api_scopes() RETURNS text[]
    LANGUAGE sql IMMUTABLE
    SET search_path TO 'mail', 'public'
    AS $$
  select array['emails:send', 'emails:read', 'blocked:read', 'blocked:write', 'webhooks:read', 'webhooks:write'];
$$;

CREATE FUNCTION mail.bounces_check(p_ws uuid) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  a boolean := send_health_check(p_ws, false, 'bounced');
  b boolean := send_health_check(p_ws, true, 'bounced');
begin
  return a or b;
end;
$$;

CREATE FUNCTION mail.brand_kit_design_publish(p_id uuid) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  k brand_kits%rowtype;
begin
  select * into k from brand_kits where id = p_id for update;
  if k.id is null or not is_member(k.workspace_id) then
    raise exception 'Design system not found';
  end if;
  update brand_kits set design_live = design, design_published_at = now() where id = p_id;
end;
$$;

CREATE FUNCTION mail.workspace_domains_remove(p_ws uuid) RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  d record;
  n int := 0;
begin
  -- Before a workspace is deleted: its rows go with it, so the jobs that take its domains off SES belong to nobody.
  for d in delete from sending_domains where workspace_id = p_ws returning domain, provider_id loop
    perform enqueue_job(null, 'domain_remove', d.domain, jsonb_strip_nulls(jsonb_build_object('domain', d.domain, 'provider_id', d.provider_id)), 0, 5);
    n := n + 1;
  end loop;
  return n;
end;
$$;

CREATE TABLE mail.jobs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    workspace_id uuid,
    kind text NOT NULL,
    key text DEFAULT ''::text NOT NULL,
    payload jsonb DEFAULT '{}'::jsonb NOT NULL,
    status text DEFAULT 'queued'::text NOT NULL,
    run_after timestamp with time zone DEFAULT now() NOT NULL,
    attempts integer DEFAULT 0 NOT NULL,
    max_attempts integer DEFAULT 5 NOT NULL,
    locked_by text,
    locked_until timestamp with time zone,
    error text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    finished_at timestamp with time zone,
    priority smallint DEFAULT 1 NOT NULL,
    CONSTRAINT jobs_key_check CHECK ((length(key) <= 200)),
    CONSTRAINT jobs_kind_check CHECK ((kind ~ '^[a-z][a-z0-9_]{1,40}$'::text)),
    CONSTRAINT jobs_max_attempts_check CHECK (((max_attempts >= 1) AND (max_attempts <= 20))),
    CONSTRAINT jobs_priority_check CHECK (((priority >= 0) AND (priority <= 3))),
    CONSTRAINT jobs_status_check CHECK ((status = ANY (ARRAY['queued'::text, 'running'::text, 'done'::text, 'failed'::text])))
);

CREATE FUNCTION mail.claim_job(p_kinds text[], p_worker text, p_lease_s integer DEFAULT 300, p_limit integer DEFAULT 1) RETURNS SETOF mail.jobs
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
begin
  if coalesce(p_worker, '') = '' then
    raise exception 'A worker name is needed';
  end if;

  update jobs j set
    status = case when j.attempts >= j.max_attempts then 'failed' else 'done' end,
    error = case when j.attempts >= j.max_attempts then 'The worker stopped answering' else 'Replaced by a newer job for the same key' end,
    finished_at = now(), locked_by = null, locked_until = null
  where j.id in (
    select x.id from jobs x
    where x.kind = any(p_kinds) and x.status = 'running' and x.locked_until < now()
      and (x.attempts >= x.max_attempts or (x.key <> '' and job_key_waiting(x.workspace_id, x.kind, x.key)))
    for update skip locked
  );
  update jobs j set status = 'queued', run_after = now(), locked_by = null, locked_until = null,
    error = 'The worker stopped answering; trying again'
  where j.id in (
    select x.id from jobs x
    where x.kind = any(p_kinds) and x.status = 'running' and x.locked_until < now()
      and (x.key = '' or not job_key_waiting(x.workspace_id, x.kind, x.key))
    for update skip locked
  );

  return query
  update jobs j set status = 'running', locked_by = p_worker, attempts = j.attempts + 1,
    locked_until = now() + make_interval(secs => greatest(coalesce(p_lease_s, 300), 10))
  where j.id in (
    select x.id from jobs x
    where x.kind = any(p_kinds) and x.status = 'queued' and x.run_after <= now()
      and (x.key = '' or not job_key_running(x.workspace_id, x.kind, x.key))
    order by x.run_after
    limit greatest(least(coalesce(p_limit, 1), 100), 1)
    for update skip locked
  )
  returning j.*;
end;
$$;

CREATE FUNCTION mail.claim_job_lane(p_kinds text[], p_worker text, p_lease_s integer DEFAULT 300, p_limit integer DEFAULT 1, p_max_priority integer DEFAULT 2) RETURNS SETOF mail.jobs
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  want int := greatest(least(coalesce(p_limit, 1), 100), 1);
  got int := 0;
  k int;
  lane int;
begin
  if coalesce(p_worker, '') = '' then
    raise exception 'A worker name is needed';
  end if;
  for lane in 0 .. least(greatest(coalesce(p_max_priority, 2), 0), 2) loop
    return query
    update jobs j set status = 'running', locked_by = p_worker, attempts = j.attempts + 1,
      locked_until = now() + make_interval(secs => greatest(coalesce(p_lease_s, 300), 10))
    where j.id in (
      select x.id from jobs x
      where x.status = 'queued' and x.priority = lane and x.run_after <= now() and x.kind = any(p_kinds)
        and (x.key = '' or not job_key_running(x.workspace_id, x.kind, x.key))
      order by x.run_after
      limit want - got
      for update skip locked
    )
    returning j.*;
    get diagnostics k = row_count;
    got := got + k;
    exit when got >= want;
  end loop;
end;
$$;

CREATE FUNCTION mail.complaints_check(p_ws uuid) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  a boolean := send_health_check(p_ws, false, 'complained');
  b boolean := send_health_check(p_ws, true, 'complained');
begin
  return a or b;
end;
$$;

CREATE FUNCTION mail.create_api_key_v2(p_workspace uuid, p_name text, p_prefix text, p_hash text, p_scopes text[], p_expires timestamp with time zone, p_test boolean, p_domain text DEFAULT NULL::text) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  kid uuid;
  dom text := lower(nullif(btrim(p_domain), ''));
  sc text[] := case when p_scopes is null or cardinality(p_scopes) = 0 then null else array(select distinct unnest(p_scopes) order by 1) end;
begin
  if not is_member(p_workspace) then raise exception 'Workspace not found'; end if;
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

CREATE FUNCTION mail.design_asset_add(p_ws uuid, p_user uuid, p_path text, p_url text, p_name text, p_type text, p_width integer, p_height integer, p_bytes integer) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  aid uuid;
begin
  if not exists (select 1 from workspace_members where workspace_id = p_ws and user_id = p_user) then raise exception 'Workspace not found'; end if;
  if (select count(*) from design_assets where workspace_id = p_ws) >= 2000 then raise exception 'Up to 2,000 images'; end if;
  insert into design_assets (workspace_id, path, url, name, type, width, height, bytes, created_by)
  values (p_ws, p_path, p_url, left(coalesce(p_name, ''), 200), p_type, p_width, p_height, p_bytes, p_user) returning id into aid;
  return aid;
end;
$$;

CREATE FUNCTION mail.design_asset_delete(p_id uuid) RETURNS text
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  a design_assets%rowtype;
begin
  select * into a from design_assets where id = p_id;
  if a.id is null or not is_member(a.workspace_id) then raise exception 'Image not found'; end if;
  delete from design_assets where id = p_id;
  return a.path;
end;
$$;

CREATE FUNCTION mail.domain_grace() RETURNS interval
    LANGUAGE sql IMMUTABLE
    SET search_path TO 'mail', 'public'
    AS $$ select interval '72 hours' $$;

CREATE FUNCTION mail.domain_waits(p_ws uuid, p_email text, p_tx boolean, p_due timestamp with time zone) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  select exists (
    select 1 from sending_domains d
    where d.workspace_id = p_ws and d.lost_at > now() - domain_grace()
      and (lower(split_part(p_email, '@', 2)) = d.domain or lower(split_part(p_email, '@', 2)) like '%.' || d.domain)
      and (not p_tx or p_due > now() - interval '1 hour'));
$$;

CREATE FUNCTION mail.email_block_clean(p_email text) RETURNS text
    LANGUAGE sql IMMUTABLE
    SET search_path TO 'mail', 'public'
    AS $$
  select case when l.local = '' then e.v else l.local || '@' || d.domain end
  from (select lower(btrim(coalesce(p_email, ''))) v) e,
  lateral (select case split_part(e.v, '@', 2) when 'googlemail.com' then 'gmail.com' when 'me.com' then 'icloud.com' when 'mac.com' then 'icloud.com'
                       when 'protonmail.com' then 'proton.me' else split_part(e.v, '@', 2) end domain) d,
  lateral (select case when d.domain in ('yahoo.com', 'yahoo.co.uk', 'yahoo.co.jp', 'ymail.com', 'rocketmail.com') then split_part(e.v, '@', 1)
                       else split_part(split_part(e.v, '@', 1), '+', 1) end part) p,
  lateral (select case when d.domain = 'gmail.com' then replace(p.part, '.', '') else p.part end local) l
$$;

CREATE FUNCTION mail.email_comment_add(p_ws uuid, p_email uuid, p_element text, p_thread uuid, p_body text) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  cid uuid;
  el text := nullif(p_element, '');
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  if not exists (select 1 from emails where id = p_email and workspace_id = p_ws) then raise exception 'Email not found'; end if;
  if length(btrim(coalesce(p_body, ''))) not between 1 and 2000 then raise exception 'Write a comment of up to 2,000 characters'; end if;
  if p_thread is not null then
    select element_id into el from email_comments where id = p_thread and workspace_id = p_ws and email_id = p_email and thread_id = id;
    if not found then raise exception 'Thread not found'; end if;
  end if;
  insert into email_comments (workspace_id, email_id, element_id, thread_id, author, body)
  values (p_ws, p_email, el, p_thread, auth.uid(), btrim(p_body))
  returning id into cid;
  if p_thread is null then update email_comments set thread_id = cid where id = cid; end if;
  return cid;
end;
$$;

CREATE FUNCTION mail.email_comment_delete(p_ws uuid, p_id uuid) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  c record;
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  select id, author, thread_id into c from email_comments where id = p_id and workspace_id = p_ws;
  if not found then return false; end if;
  if c.author is distinct from auth.uid() and not exists (select 1 from workspace_members where workspace_id = p_ws and user_id = auth.uid() and role in ('owner', 'admin')) then
    raise exception 'Only the author, or an owner or admin, can delete a comment';
  end if;
  if c.thread_id = c.id then delete from email_comments where workspace_id = p_ws and thread_id = c.id;
  else delete from email_comments where id = c.id; end if;
  return true;
end;
$$;

CREATE FUNCTION mail.email_comment_resolve(p_ws uuid, p_thread uuid, p_resolved boolean) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  update email_comments set resolved_at = case when p_resolved then now() else null end, resolved_by = case when p_resolved then auth.uid() else null end
  where workspace_id = p_ws and thread_id = p_thread;
  return found;
end;
$$;

CREATE FUNCTION mail.email_draft_save(p_ws uuid, p_id uuid, p_name text, p_subject text, p_preheader text, p_doc jsonb, p_rev integer DEFAULT NULL::integer) RETURNS uuid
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
    where id = p_id and workspace_id = p_ws and status = 'draft' and kind = 'transactional'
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

CREATE FUNCTION mail.email_event_apply(p_event jsonb) RETURNS text
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $_$
declare
  m email_messages;
  k text := p_event->>'kind';
  at_ timestamptz := coalesce((p_event->>'at')::timestamptz, now());
  soft int;
  hit text[] := array(select lower(x) from jsonb_array_elements_text(case when jsonb_typeof(p_event->'recipients') = 'array' then p_event->'recipients' else '[]' end) x);
  copies text[];
  -- Only cc or bcc addresses are meant: the person it was sent to is fine.
  copy_only boolean;
begin
  if k not in ('delivered', 'bounced', 'complained', 'rejected', 'delayed') then return 'ignored'; end if;
  if coalesce(p_event->>'provider_id', '') = '' then return 'unknown_message'; end if;
  select * into m from email_messages where provider_id = p_event->>'provider_id' for update;
  if m.id is null and coalesce(p_event->>'message_id', '') ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then
    -- The answer beat the worker's own note of the send (send_done): the message's id, on the email as a tag, finds it.
    -- An event is proof that it went, so it's recorded as sent first.
    select * into m from email_messages where id = (p_event->>'message_id')::uuid for update;
    if m.status = 'sending' then
      perform send_done(m.id, 'ok', p_event->>'provider_id');
      select * into m from email_messages where id = m.id;
    end if;
    if m.provider_id is distinct from p_event->>'provider_id' then return 'unknown_message'; end if;
  end if;
  if m.id is null then return 'unknown_message'; end if;
  copies := array(select lower(x) from jsonb_array_elements_text(coalesce(m.tx_extra->'cc', '[]') || coalesce(m.tx_extra->'bcc', '[]')) x
                  where lower(x) = any(hit) and lower(x) <> lower(m.to_email));
  copy_only := cardinality(hit) > 0 and hit <@ copies;
  begin
    insert into email_events (workspace_id, message_id, kind, data, event_id, at)
    values (m.workspace_id, m.id, k, coalesce(p_event->'detail', '{}') || jsonb_strip_nulls(jsonb_build_object('bounce', p_event->>'bounce', 'copy', case when copy_only then true end)), p_event->>'event_id', at_);
  exception when unique_violation then
    return 'duplicate';
  end;

  -- A copy that hard bounced is blocked by its own address, never the person's the email was sent to. When several people
  -- share a mail host SES can't say which one complained, so a copy is blocked for that only when no one else is named.
  if cardinality(copies) > 0 and ((k = 'bounced' and coalesce(p_event->>'bounce', 'hard') = 'hard') or (k = 'complained' and copy_only)) then
    perform suppress(m.workspace_id, 'email', (select jsonb_agg(jsonb_build_object('email_clean', x, 'reason',
      case when k = 'bounced' then 'bounced' when m.tx and tx_optional(m.tx_extra) then 'unsubscribed' else 'complained' end)) from unnest(copies) x));
  end if;
  if copy_only then
    if k = 'complained' then perform complaints_check(m.workspace_id); end if;
    return 'ok';
  end if;

  if k = 'delivered' then
    -- A late "delivered" never undoes a bounce or a complaint.
    update email_messages set status = case when status = 'sent' then 'delivered' else status end, delivered_at = coalesce(delivered_at, at_) where id = m.id;
  elsif k = 'rejected' then
    update email_messages set status = case when status in ('sent', 'delivered') then 'rejected' else status end where id = m.id;
  elsif k = 'bounced' then
    update email_messages set status = case when status = 'complained' then status else 'bounced' end, bounced = coalesce(p_event->>'bounce', 'hard') where id = m.id;
    if coalesce(p_event->>'bounce', 'hard') = 'hard' then
      perform suppress(m.workspace_id, 'email', jsonb_build_array(jsonb_build_object('email_clean', lower(m.to_email), 'reason', 'bounced')));
    else
      select count(*) into soft from email_events v join email_messages vm on vm.id = v.message_id
      where v.workspace_id = m.workspace_id and v.kind = 'bounced' and v.data->>'bounce' = 'soft' and not v.data ? 'copy'
        and lower(vm.to_email) = lower(m.to_email) and v.at > now() - interval '30 days';
      if soft >= 3 then
        perform suppress(m.workspace_id, 'email', jsonb_build_array(jsonb_build_object('email_clean', lower(m.to_email), 'reason', 'bounced')));
      end if;
    end if;
  elsif k = 'complained' then
    update email_messages set status = 'complained', complained_at = coalesce(complained_at, at_) where id = m.id;
    perform suppress(m.workspace_id, 'email', jsonb_build_array(jsonb_build_object('email_clean', lower(m.to_email), 'reason', case when m.tx and tx_optional(m.tx_extra) then 'unsubscribed' else 'complained' end)));
    perform complaints_check(m.workspace_id);
  end if;

  return 'ok';
end;
$_$;

CREATE FUNCTION mail.email_event_bounce_check() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
begin
  perform bounces_check(new.workspace_id);
  return null;
end;
$$;

CREATE FUNCTION mail.email_guard(p_message uuid, p_now timestamp with time zone DEFAULT now()) RETURNS jsonb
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
  -- Campaigns and workflows pause apart from transactional emails (232); a paused message waits.
  if (case when m.tx and not opt then s.tx_paused else s.paused end) then return jsonb_build_object('reason', 'paused', 'retry_at', p_now + interval '10 minutes'); end if;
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

CREATE FUNCTION mail.email_messages_webhooks() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  evs text[] := '{}';
  ev text;
  e emails%rowtype;
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    ev := case new.status
      when 'sent' then 'email.sent'
      when 'delivered' then 'email.delivered'
      when 'bounced' then 'email.bounced'
      when 'complained' then 'email.complained'
      when 'failed' then 'email.failed'
      when 'rejected' then 'email.failed'
      when 'suppressed' then 'email.suppressed'
      when 'skipped' then case when new.skip_reason in ('suppressed', 'bounced', 'complained', 'blocked') then 'email.suppressed' end
    end;
    if ev is not null then evs := evs || ev; end if;
  end if;
  if tg_op = 'UPDATE' then
    if new.first_open_at is not null and old.first_open_at is null and not new.bot_open then evs := evs || 'email.opened'::text; end if;
    if new.first_click_at is not null and old.first_click_at is null then evs := evs || 'email.clicked'::text; end if;
  end if;
  if cardinality(evs) = 0 then return null; end if;
  if not exists (select 1 from webhook_endpoints x where x.workspace_id = new.workspace_id and x.active and x.events && evs) then return null; end if;
  select * into e from emails where id = new.email_id;
  foreach ev in array evs loop
    perform webhook_emit(new.workspace_id, ev, 'em:' || new.id || ':' || ev, webhook_message_data(new, e), e.kind = 'transactional');
  end loop;
  return null;
end;
$$;

CREATE FUNCTION mail.email_slug_free(p_ws uuid, p_name text) RETURNS text
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  base text := coalesce(nullif(left(btrim(regexp_replace(lower(coalesce(p_name, '')), '[^a-z0-9]+', '-', 'g'), '-'), 40), ''), 'email');
  s text;
  i int := 1;
begin
  base := btrim(base, '-');
  s := base;
  while exists (select 1 from emails where workspace_id = p_ws and kind = 'transactional' and status <> 'archived' and slug = s) loop
    i := i + 1;
    s := base || '-' || i;
  end loop;
  return s;
end;
$$;

CREATE FUNCTION mail.email_soft_bounces() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  last3 text[];
begin
  select array_agg(b) into last3 from (
    select coalesce(x.bounced, '') as b from email_messages x
    where x.workspace_id = new.workspace_id and lower(x.to_email) = lower(new.to_email)
      and x.sent_at is not null and x.created_at > now() - interval '7 days'
    order by x.created_at desc limit 3
  ) z;
  if cardinality(last3) = 3 and last3 = array['soft', 'soft', 'soft'] then
    insert into suppressions (workspace_id, email_clean, reason, source)
    values (new.workspace_id, lower(new.to_email), 'bounced', 'soft_bounces')
    on conflict (workspace_id, email_clean) do nothing;
  end if;
  return null;
end;
$$;

CREATE FUNCTION mail.email_version_add(p_ws uuid, p_user uuid, p_ref text, p_doc jsonb, p_subject text, p_note text, p_ai boolean) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  vid uuid;
begin
  if not exists (select 1 from workspace_members where workspace_id = p_ws and user_id = p_user) then raise exception 'Workspace not found'; end if;
  insert into email_versions (workspace_id, ref, doc, subject, note, by_ai, created_by)
  values (p_ws, p_ref, p_doc, left(coalesce(p_subject, ''), 200), left(coalesce(p_note, ''), 300), p_ai, p_user) returning id into vid;
  delete from email_versions where id in (
    select id from email_versions where workspace_id = p_ws and ref = p_ref order by created_at desc offset 50);
  return vid;
end;
$$;

CREATE FUNCTION mail.email_version_save(p_ws uuid, p_email uuid, p_note text) RETURNS uuid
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
  select doc, subject into e from emails where id = p_email and workspace_id = p_ws and kind = 'transactional';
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

CREATE FUNCTION mail.emails_vars_needed() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'mail', 'public'
    AS $$
begin
  new.vars_needed := position('<!--clr-vars-->' in coalesce(new.html, '')) > 0;
  return new;
end;
$$;

CREATE FUNCTION mail.enqueue_job(p_workspace uuid, p_kind text, p_key text DEFAULT ''::text, p_payload jsonb DEFAULT '{}'::jsonb, p_delay_s integer DEFAULT 0, p_max_attempts integer DEFAULT 5) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  jid uuid;
  delay int := greatest(coalesce(p_delay_s, 0), 0);
  pri smallint := job_priority(p_kind, coalesce(p_payload, '{}'));
begin
  insert into jobs (workspace_id, kind, key, payload, run_after, max_attempts, priority)
  values (p_workspace, p_kind, coalesce(p_key, ''), coalesce(p_payload, '{}'), now() + make_interval(secs => delay), p_max_attempts, pri)
  on conflict (workspace_id, kind, key) where status = 'queued' and key <> ''
  do update set payload = excluded.payload, run_after = least(jobs.run_after, excluded.run_after), priority = least(jobs.priority, excluded.priority)
  returning id into jid;
  -- Ready now: wake an idle worker (delivered at commit; the same lane twice in one transaction is one message).
  if delay <= 1 then
    perform pg_notify('agentsendly_jobs', pri::text);
  end if;
  return jid;
end;
$$;

CREATE FUNCTION mail.enqueue_jobs(p_jobs jsonb) RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  n int := 0;
  k int;
  lanes smallint[];
begin
  if jsonb_typeof(p_jobs) <> 'array' then return 0; end if;
  with raw as (
    select (j->>'workspace_id')::uuid as ws, j->>'kind' as kind, coalesce(j->>'key', '') as key, coalesce(j->'payload', '{}') as payload,
           greatest(coalesce((j->>'delay_s')::int, 0), 0) as delay_s, coalesce((j->>'max_attempts')::int, 5) as max_attempts, o
    from jsonb_array_elements(p_jobs) with ordinality as t(j, o)
  ),
  keyed as (
    select distinct on (ws, kind, key) ws, kind, key,
           payload, max_attempts,
           min(delay_s) over (partition by ws, kind, key) as delay_s
    from raw where key <> ''
    order by ws, kind, key, o desc
  ),
  ins as (
    insert into jobs (workspace_id, kind, key, payload, run_after, max_attempts, priority)
    select ws, kind, key, payload, now() + make_interval(secs => delay_s), max_attempts, job_priority(kind, payload) from keyed
    on conflict (workspace_id, kind, key) where status = 'queued' and key <> ''
    do update set payload = excluded.payload, run_after = least(jobs.run_after, excluded.run_after), priority = least(jobs.priority, excluded.priority)
    returning priority, run_after
  )
  select count(*), array_agg(distinct priority) filter (where run_after <= now() + interval '1 second') into n, lanes from ins;
  with raw as (
    select (j->>'workspace_id')::uuid as ws, j->>'kind' as kind, coalesce(j->'payload', '{}') as payload,
           greatest(coalesce((j->>'delay_s')::int, 0), 0) as delay_s, coalesce((j->>'max_attempts')::int, 5) as max_attempts
    from jsonb_array_elements(p_jobs) j
    where coalesce(j->>'key', '') = ''
  ),
  ins as (
    insert into jobs (workspace_id, kind, key, payload, run_after, max_attempts, priority)
    select ws, kind, '', payload, now() + make_interval(secs => delay_s), max_attempts, job_priority(kind, payload) from raw
    returning priority, run_after
  )
  select count(*), coalesce(lanes, '{}') || coalesce(array_agg(distinct priority) filter (where run_after <= now() + interval '1 second'), '{}') into k, lanes from ins;
  n := n + k;
  perform pg_notify('agentsendly_jobs', l::text) from (select distinct unnest(lanes) l) x;
  return n;
end;
$$;

CREATE FUNCTION mail.enqueue_jobs(p_workspace uuid, p_kind text, p_jobs jsonb, p_max_attempts integer DEFAULT 5) RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  j jsonb;
  n int := 0;
begin
  if jsonb_typeof(p_jobs) is distinct from 'array' then raise exception 'p_jobs must be an array'; end if;
  if jsonb_array_length(p_jobs) > 5000 then raise exception 'Queue up to 5,000 jobs at a time'; end if;
  for j in select value from jsonb_array_elements(p_jobs) loop
    perform enqueue_job(p_workspace, p_kind, coalesce(j->>'key', ''), coalesce(j->'payload', '{}'), coalesce((j->>'delay_s')::int, 0), coalesce(p_max_attempts, 5));
    n := n + 1;
  end loop;
  return n;
end;
$$;

CREATE FUNCTION mail.extend_job(p_id uuid, p_worker text, p_lease_s integer DEFAULT 300) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
begin
  update jobs set locked_until = now() + make_interval(secs => greatest(coalesce(p_lease_s, 300), 10))
  where id = p_id and status = 'running' and locked_by = p_worker;
  return found;
end;
$$;

CREATE FUNCTION mail.finish_job(p_id uuid, p_worker text, p_ok boolean, p_error text DEFAULT NULL::text, p_retry_s integer DEFAULT NULL::integer) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  j jobs;
  wait int;
begin
  select * into j from jobs where id = p_id and status = 'running' and locked_by = p_worker for update;
  if not found then
    return false;
  end if;
  if p_ok then
    update jobs set status = 'done', error = null, finished_at = now(), locked_by = null, locked_until = null where id = p_id;
    return true;
  end if;
  if p_retry_s = -1 or j.attempts >= j.max_attempts or (j.key <> '' and job_key_waiting(j.workspace_id, j.kind, j.key)) then
    update jobs set status = 'failed', error = left(coalesce(p_error, 'Failed'), 2000), finished_at = now(),
      locked_by = null, locked_until = null where id = p_id;
    if j.attempts >= j.max_attempts then
      perform ops_fail('job', j.kind, 'gave up');
    end if;
    return true;
  end if;
  wait := greatest(coalesce(p_retry_s, (array[60, 300, 1800, 7200, 21600])[least(j.attempts, 5)]), 0);
  update jobs set status = 'queued', error = left(coalesce(p_error, 'Failed'), 2000), run_after = now() + make_interval(secs => wait),
    locked_by = null, locked_until = null where id = p_id;
  return true;
end;
$$;

-- The browser reads and writes email directly, so two-step sign-in is checked here too, like getCtx does for pages:
-- a session that hasn't passed a code counts for nothing when the person has an authenticator app or the workspace
-- asks for one.
CREATE FUNCTION mail.mfa_ok(ws uuid) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  select coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'aal', '') = 'aal2'
    or (not exists (select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified')
      and not exists (select 1 from public.workspaces w where w.id = ws and w.require_mfa));
$$;

CREATE FUNCTION mail.is_member(ws uuid) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  select mfa_ok(ws) and exists (select 1 from workspace_members where workspace_id = ws and user_id = auth.uid());
$$;

CREATE FUNCTION mail.is_member_address(p_ws uuid, p_email text) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  select exists (select 1 from workspace_members wm join auth.users u on u.id = wm.user_id where wm.workspace_id = p_ws and lower(u.email) = lower(p_email));
$$;

CREATE FUNCTION mail.is_owner(ws uuid) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  select mfa_ok(ws) and exists (select 1 from workspace_members where workspace_id = ws and user_id = auth.uid() and role in ('owner', 'admin'));
$$;

CREATE FUNCTION mail.job_key_running(p_ws uuid, p_kind text, p_key text) RETURNS boolean
    LANGUAGE sql STABLE
    SET search_path TO 'mail', 'public'
    AS $$
  select case when p_ws is null
              then exists (select 1 from mail.jobs r where r.status = 'running' and r.kind = p_kind and r.key = p_key and r.workspace_id is null)
              else exists (select 1 from mail.jobs r where r.status = 'running' and r.kind = p_kind and r.key = p_key and r.workspace_id = p_ws) end;
$$;

CREATE FUNCTION mail.job_key_waiting(p_ws uuid, p_kind text, p_key text) RETURNS boolean
    LANGUAGE sql STABLE
    SET search_path TO 'mail', 'public'
    AS $$
  select case when p_ws is null
              then exists (select 1 from mail.jobs w where w.status = 'queued' and w.workspace_id is null and w.kind = p_kind and w.key = p_key)
              else exists (select 1 from mail.jobs w where w.status = 'queued' and w.workspace_id = p_ws and w.kind = p_kind and w.key = p_key) end;
$$;

CREATE FUNCTION mail.job_priority(p_kind text, p_payload jsonb DEFAULT '{}'::jsonb) RETURNS smallint
    LANGUAGE sql IMMUTABLE
    SET search_path TO 'mail', 'public'
    AS $$
  select (case
    when p_payload->>'lane' = 'urgent' then 0
    when p_payload->>'lane' = 'bulk' then 2
    when p_kind in ('webhook_deliver', 'deliver') then 0
    else 1 end)::smallint;
$$;

CREATE FUNCTION mail.local_hour(p_at timestamp with time zone, p_tz text) RETURNS integer
    LANGUAGE plpgsql STABLE
    SET search_path TO 'mail', 'public'
    AS $$
begin
  return extract(hour from p_at at time zone p_tz)::int;
exception when others then
  return null;
end;
$$;

CREATE FUNCTION mail.my_workspaces() RETURNS uuid[]
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  select coalesce(array_agg(workspace_id), '{}') from workspace_members where user_id = auth.uid() and mfa_ok(workspace_id);
$$;

CREATE FUNCTION mail.ops_due() RETURNS TABLE(kind text, name text, code text, fresh bigint, n bigint, last_at timestamp with time zone)
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  update ops_failures f set tried_at = now()
  where f.n > f.told and (f.tried_at is null or f.tried_at < now() - interval '1 hour')
  returning f.kind, f.name, f.code, f.n - f.told, f.n, f.last_at;
$$;

CREATE FUNCTION mail.ops_fail(p_kind text, p_name text, p_code text DEFAULT ''::text, p_n integer DEFAULT 1) RETURNS void
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  insert into ops_failures (kind, name, code, n) values (left(p_kind, 40), left(p_name, 80), left(coalesce(p_code, ''), 40), greatest(p_n, 1))
  on conflict (kind, name) do update set n = ops_failures.n + excluded.n, code = excluded.code, last_at = now();
$$;

CREATE FUNCTION mail.ops_told(p_rows jsonb) RETURNS void
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  update ops_failures f set told = greatest(f.told, (r->>'n')::bigint)
  from jsonb_array_elements(p_rows) r where f.kind = r->>'kind' and f.name = r->>'name';
$$;

CREATE FUNCTION mail.person_said() RETURNS boolean
    LANGUAGE plpgsql STABLE
    AS $$
declare
  stack text;
begin
  get diagnostics stack = pg_context;
  return stack ~ 'function (mail\.)?suppressions_remove\(';
end;
$$;

CREATE FUNCTION mail.plan_norm(p_plan text) RETURNS text
    LANGUAGE sql IMMUTABLE
    SET search_path TO 'mail', 'public'
    AS $$
  select case when p_plan in ('growth', 'pro', 'scale') then p_plan else 'free' end;
$$;

CREATE FUNCTION mail.plan_open(p_ws uuid) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  select true;
$$;

CREATE FUNCTION mail.prune_jobs() RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  k int;
  total int := 0;
begin
  loop
    delete from jobs where id in (
      select id from jobs
      where status in ('done', 'failed') and finished_at < now() - interval '1 day'
        and ((status = 'done' and (finished_at < now() - interval '7 days'
                                   or kind in ('calendar_refresh', 'send',
                                               'route', 'enrich_contact', 'qualify', 'workflow_run', 'score_refresh', 'calendar_watch')))
             or finished_at < now() - interval '30 days')
      limit 10000);
    get diagnostics k = row_count;
    total := total + k;
    exit when k < 10000 or total >= 200000;
  end loop;
end;
$$;

CREATE FUNCTION mail.recover_jobs() RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  a int;
  b int;
begin
  if not pg_try_advisory_xact_lock(hashtextextended('agentsendly:recover_jobs', 0)) then
    return 0;
  end if;
  update jobs j set
    status = case when j.attempts >= j.max_attempts then 'failed' else 'done' end,
    error = case when j.attempts >= j.max_attempts then 'The worker stopped answering' else 'Replaced by a newer job for the same key' end,
    finished_at = now(), locked_by = null, locked_until = null
  where j.id in (
    select x.id from jobs x
    where x.status = 'running' and x.locked_until < now()
      and (x.attempts >= x.max_attempts or (x.key <> '' and job_key_waiting(x.workspace_id, x.kind, x.key)))
    limit 5000
    for update skip locked
  );
  get diagnostics a = row_count;
  perform ops_fail('job', x.kind, 'worker stopped', count(*)::int) from jobs x
  where x.status = 'failed' and x.finished_at = now() and x.error = 'The worker stopped answering' group by x.kind;
  update jobs j set status = 'queued', run_after = now(), locked_by = null, locked_until = null,
    error = 'The worker stopped answering; trying again'
  where j.id in (
    select x.id from jobs x
    where x.status = 'running' and x.locked_until < now()
      and (x.key = '' or not job_key_waiting(x.workspace_id, x.kind, x.key))
    limit 5000
    for update skip locked
  );
  get diagnostics b = row_count;
  if b > 0 then
    perform pg_notify('agentsendly_jobs', '0');
  end if;
  return a + b;
end;
$$;

CREATE FUNCTION mail.release_job(p_id uuid, p_worker text, p_error text DEFAULT NULL::text) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  j jobs;
begin
  select * into j from jobs where id = p_id and status = 'running' and locked_by = p_worker for update;
  if not found then
    return false;
  end if;
  if j.key <> '' and job_key_waiting(j.workspace_id, j.kind, j.key) then
    update jobs set status = 'done', error = 'Replaced by a newer job for the same key', finished_at = now(),
      locked_by = null, locked_until = null where id = p_id;
  else
    update jobs set status = 'queued', run_after = now(), attempts = greatest(attempts - 1, 0),
      error = left(coalesce(p_error, 'Stopped with the worker; trying again'), 2000), locked_by = null, locked_until = null where id = p_id;
    perform pg_notify('agentsendly_jobs', j.priority::text);
  end if;
  return true;
end;
$$;

CREATE FUNCTION mail.revoke_api_key(p_key uuid) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
begin
  update api_keys set revoked_at = now() where id = p_key and revoked_at is null and is_member(workspace_id);
  if not found then
    raise exception 'Key not found';
  end if;
end;
$$;

CREATE FUNCTION mail.send_claim(p_ws uuid, p_limit integer DEFAULT 14) RETURNS jsonb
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
  room := s.per_day - (select count(*) from email_messages where workspace_id = p_ws and sent_at > now() - interval '1 day');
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

CREATE TABLE mail.sending_domains (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    workspace_id uuid NOT NULL,
    domain text NOT NULL,
    mail_from text NOT NULL,
    tracking_host text NOT NULL,
    dkim_tokens text[] DEFAULT '{}'::text[] NOT NULL,
    records jsonb DEFAULT '[]'::jsonb NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    error text,
    checked_at timestamp with time zone,
    verified_at timestamp with time zone,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    provider_id text,
    provider text DEFAULT 'resend'::text NOT NULL,
    ses_status text,
    ses_records jsonb DEFAULT '[]'::jsonb NOT NULL,
    ses_mail_from text,
    ses_error text,
    move_emailed_at timestamp with time zone,
    move_reminders integer DEFAULT 0 NOT NULL,
    move_reminded_at timestamp with time zone,
    tx_ready boolean DEFAULT false NOT NULL,
    failing_since timestamp with time zone,
    fail_emailed_at timestamp with time zone,
    lost_at timestamp with time zone,
    CONSTRAINT sending_domains_domain_check CHECK (((domain ~ '^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$'::text) AND (length(domain) <= 253))),
    CONSTRAINT sending_domains_error_check CHECK ((length(error) <= 500)),
    CONSTRAINT sending_domains_move_reminders_check CHECK (((move_reminders >= 0) AND (move_reminders <= 2))),
    CONSTRAINT sending_domains_provider_check CHECK ((provider = ANY (ARRAY['resend'::text, 'ses'::text]))),
    CONSTRAINT sending_domains_provider_id_check CHECK ((length(provider_id) <= 100)),
    CONSTRAINT sending_domains_records_check CHECK ((jsonb_typeof(records) = 'array'::text)),
    CONSTRAINT sending_domains_ses_error_check CHECK ((length(ses_error) <= 500)),
    CONSTRAINT sending_domains_ses_mail_from_check CHECK ((length(ses_mail_from) <= 260)),
    CONSTRAINT sending_domains_ses_records_check CHECK ((jsonb_typeof(ses_records) = 'array'::text)),
    CONSTRAINT sending_domains_ses_status_check CHECK ((ses_status = ANY (ARRAY['pending'::text, 'verified'::text, 'failed'::text]))),
    CONSTRAINT sending_domains_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'verified'::text, 'failed'::text])))
);

CREATE FUNCTION mail.send_domain_for(p_ws uuid, p_email text, p_tx boolean) RETURNS mail.sending_domains
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  select d.* from sending_domains d
  where d.workspace_id = p_ws and (d.status = 'verified' or (p_tx and d.tx_ready))
    and (lower(split_part(p_email, '@', 2)) = d.domain or lower(split_part(p_email, '@', 2)) like '%.' || d.domain)
  order by length(d.domain) desc
  limit 1;
$$;

CREATE FUNCTION mail.send_done(p_id uuid, p_outcome text, p_provider_id text DEFAULT NULL::text, p_error text DEFAULT NULL::text, p_delay_s integer DEFAULT 60) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  m email_messages;
  delay int := least(greatest(coalesce(p_delay_s, 60), 1), 3600);
begin
  select * into m from email_messages where id = p_id for update;
  if m.id is null or m.status <> 'sending' then return; end if;
  if p_outcome = 'ok' then
    update email_messages set status = 'sent', sent_at = now(), provider_id = nullif(p_provider_id, ''), error = null where id = p_id;
  elsif p_outcome = 'later' then
    update email_messages set status = 'queued', claimed_at = null, attempts = greatest(attempts - 1, 0), error = left(p_error, 500), send_after = now() + make_interval(secs => delay) where id = p_id;
  elsif p_outcome = 'wait' then
    update email_messages set status = 'queued', claimed_at = null, attempts = greatest(attempts - 1, 0), error = left(p_error, 500),
      send_after = now() + make_interval(secs => least(greatest(coalesce(p_delay_s, 3600), 60), 86400)) where id = p_id;
  elsif p_outcome = 'retry' and m.attempts < 3 then
    update email_messages set status = 'queued', claimed_at = null, error = left(p_error, 500), send_after = now() + make_interval(secs => greatest(60 * m.attempts, delay)) where id = p_id;
  elsif p_outcome = 'unknown' then
    update email_messages set status = 'unknown', error = left(coalesce(p_error, 'No clear answer from Resend'), 500) where id = p_id;
  else
    update email_messages set status = 'failed', error = left(coalesce(p_error, 'Failed'), 500) where id = p_id;
  end if;
end;
$$;

CREATE FUNCTION mail.send_done_many(p_rows jsonb) RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  r jsonb;
  n int := 0;
begin
  if jsonb_typeof(p_rows) <> 'array' then return 0; end if;
  for r in select * from jsonb_array_elements(p_rows) loop
    perform send_done((r->>'id')::uuid, r->>'outcome', nullif(r->>'provider_id', ''), r->>'error', coalesce((r->>'delay_s')::int, 60));
    n := n + 1;
  end loop;
  return n;
end;
$$;

CREATE FUNCTION mail.send_health_check(p_ws uuid, p_tx boolean, p_kind text) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  s send_settings;
  week timestamptz := now() - interval '7 days';
  sent int;
  bad int;
  day_sent int;
  day_bad int;
  over boolean;
  why text;
begin
  select * into s from send_settings where workspace_id = p_ws;
  if s.workspace_id is null then return false; end if;
  -- Started again by hand: only what came after counts.
  if p_tx and s.tx_resumed_at > week then week := s.tx_resumed_at; end if;
  select count(*), count(*) filter (where sent_at > now() - interval '1 day') into sent, day_sent
  from email_messages where workspace_id = p_ws and sent_at > week and (tx and not tx_optional(tx_extra)) = p_tx;
  select count(*), count(*) filter (where v.at > now() - interval '1 day') into bad, day_bad
  from email_events v join email_messages m on m.id = v.message_id
  where v.workspace_id = p_ws and v.kind = p_kind and v.at > week and (m.tx and not tx_optional(m.tx_extra)) = p_tx and (p_kind <> 'bounced' or v.data->>'bounce' = 'hard');
  if p_kind = 'bounced' then
    over := (sent >= 200 and bad * 100 >= sent * 4) or (day_bad >= 50 and (not p_tx or day_bad * 100 >= day_sent * 4));
    why := format('Hard bounces reached %s of %s sent in 7 days', bad, sent);
  else
    over := (sent >= 500 and bad * 1000 >= sent * 2) or (day_bad >= 10 and (not p_tx or day_bad * 1000 >= day_sent * 2));
    why := format('Spam complaints reached %s of %s sent in 7 days', bad, sent);
  end if;
  if not over then return false; end if;
  if p_tx then
    update send_settings set tx_paused = true, tx_paused_at = now(), tx_paused_reason = why where workspace_id = p_ws and not tx_paused;
    if found then perform enqueue_job(p_ws, 'sending_note', 'tx_paused', '{"about": "tx_paused"}', 0, 5); end if;
  else
    update send_settings set paused = true, paused_at = now(), paused_reason = why where workspace_id = p_ws and not paused;
  end if;
  if found then
    insert into audit_log (workspace_id, action, target, data)
    values (p_ws, case when p_tx then 'sending.tx_paused' else 'sending.paused' end, p_ws::text, jsonb_build_object(case when p_kind = 'bounced' then 'bounces' else 'complaints' end, bad, 'sent', sent));
  end if;
  return true;
end;
$$;

CREATE TABLE mail.send_settings (
    workspace_id uuid NOT NULL,
    from_name text,
    from_email text,
    reply_to text,
    address text,
    timezone text DEFAULT 'UTC'::text NOT NULL,
    per_second integer DEFAULT 14 NOT NULL,
    per_day integer DEFAULT 50000 NOT NULL,
    paused boolean DEFAULT false NOT NULL,
    paused_reason text,
    paused_at timestamp with time zone,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    utm_on boolean DEFAULT true NOT NULL,
    utm_source text DEFAULT 'agentsendly'::text NOT NULL,
    utm_medium text DEFAULT 'email'::text NOT NULL,
    utm_scope text DEFAULT 'all'::text NOT NULL,
    tx_paused boolean DEFAULT false NOT NULL,
    tx_paused_reason text,
    tx_paused_at timestamp with time zone,
    tx_resumed_at timestamp with time zone,
    tx_started_at timestamp with time zone,
    own_product boolean DEFAULT false NOT NULL,
    CONSTRAINT send_settings_address_check CHECK ((length(address) <= 300)),
    CONSTRAINT send_settings_from_email_check CHECK (((length(from_email) <= 254) AND ((from_email IS NULL) OR (from_email ~ '^[^\s@]+@[^\s@]+$'::text)))),
    CONSTRAINT send_settings_from_name_check CHECK ((length(from_name) <= 80)),
    CONSTRAINT send_settings_paused_reason_check CHECK ((length(paused_reason) <= 300)),
    CONSTRAINT send_settings_per_day_check CHECK (((per_day >= 1) AND (per_day <= 10000000))),
    CONSTRAINT send_settings_per_second_check CHECK (((per_second >= 1) AND (per_second <= 200))),
    CONSTRAINT send_settings_reply_to_check CHECK (((length(reply_to) <= 254) AND ((reply_to IS NULL) OR (reply_to ~ '^[^\s@]+@[^\s@]+$'::text)))),
    CONSTRAINT send_settings_timezone_check CHECK ((length(timezone) <= 60)),
    CONSTRAINT send_settings_tx_paused_reason_check CHECK ((length(tx_paused_reason) <= 300)),
    CONSTRAINT send_settings_utm_medium_check CHECK (((length(utm_medium) >= 1) AND (length(utm_medium) <= 80))),
    CONSTRAINT send_settings_utm_scope_check CHECK ((utm_scope = ANY (ARRAY['all'::text, 'own'::text]))),
    CONSTRAINT send_settings_utm_source_check CHECK (((length(utm_source) >= 1) AND (length(utm_source) <= 80)))
);

CREATE FUNCTION mail.send_settings_of(p_ws uuid) RETURNS mail.send_settings
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  s send_settings;
begin
  select * into s from send_settings where workspace_id = p_ws;
  if not found then
    insert into send_settings (workspace_id) values (p_ws) on conflict do nothing;
    select * into s from send_settings where workspace_id = p_ws;
  end if;
  return s;
end;
$$;

CREATE FUNCTION mail.send_settings_save(p_ws uuid, p_values jsonb) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  tz text := coalesce(nullif(trim(p_values->>'timezone'), ''), 'UTC');
  tag_source text := nullif(left(trim(regexp_replace(coalesce(p_values->>'utm_source', ''), '[\r\n\t]+', ' ', 'g')), 80), '');
  tag_medium text := nullif(left(trim(regexp_replace(coalesce(p_values->>'utm_medium', ''), '[\r\n\t]+', ' ', 'g')), 80), '');
begin
  if not is_owner(p_ws) then raise exception 'Only the workspace owner can change sending'; end if;
  if jsonb_typeof(p_values) <> 'object' then raise exception 'Send an object'; end if;
  if local_hour(now(), tz) is null then raise exception 'Unknown time zone: %', tz; end if;
  if p_values ? 'utm_scope' and p_values->>'utm_scope' not in ('all', 'own') then raise exception 'Pick which links get tags'; end if;
  perform send_settings_of(p_ws);
  update send_settings set
    from_name = nullif(trim(p_values->>'from_name'), ''),
    from_email = nullif(lower(trim(p_values->>'from_email')), ''),
    reply_to = nullif(lower(trim(p_values->>'reply_to')), ''),
    address = nullif(trim(p_values->>'address'), ''),
    timezone = tz,
    utm_on = coalesce((p_values->>'utm_on')::boolean, utm_on),
    utm_source = case when p_values ? 'utm_source' then coalesce(tag_source, 'agentsendly') else utm_source end,
    utm_medium = case when p_values ? 'utm_medium' then coalesce(tag_medium, 'email') else utm_medium end,
    utm_scope = coalesce(p_values->>'utm_scope', utm_scope),
    updated_at = now()
  where workspace_id = p_ws;
  insert into audit_log (workspace_id, actor, action, target, data) values (p_ws, auth.uid(), 'sending.settings', p_ws::text, p_values);
end;
$$;

CREATE FUNCTION mail.sending_domain_add(p_ws uuid, p_domain text) RETURNS mail.sending_domains
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $_$
declare
  d text := lower(trim(both '.' from trim(coalesce(p_domain, ''))));
  made sending_domains;
begin
  if not is_owner(p_ws) then raise exception 'Only the workspace owner can add a sending domain'; end if;
  if d !~ '^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$' or length(d) > 240 then raise exception 'Not a domain: %', p_domain; end if;
  if (select count(*) from sending_domains where workspace_id = p_ws) >= 20 then raise exception 'Up to 20 sending domains'; end if;
  if exists (select 1 from sending_domains where domain = d) then raise exception 'That domain is already added to a workspace'; end if;
  insert into sending_domains (workspace_id, domain, mail_from, tracking_host, created_by)
  values (p_ws, d, 'send.' || d, 't.' || d, auth.uid())
  returning * into made;
  perform send_settings_of(p_ws);
  perform enqueue_job(p_ws, 'domain_check', made.id::text, jsonb_build_object('domain_id', made.id), 0, 5);
  insert into audit_log (workspace_id, actor, action, target) values (p_ws, auth.uid(), 'sending.domain_add', d);
  return made;
end;
$_$;

CREATE FUNCTION mail.sending_domain_check_now(p_id uuid) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  ws uuid;
begin
  select workspace_id into ws from sending_domains where id = p_id;
  if ws is null or not is_member(ws) then raise exception 'Domain not found'; end if;
  perform enqueue_job(ws, 'domain_check', p_id::text, jsonb_build_object('domain_id', p_id), 0, 5);
end;
$$;

CREATE FUNCTION mail.sending_domain_load(p_id uuid) RETURNS jsonb
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  select to_jsonb(d) from sending_domains d where d.id = p_id;
$$;

CREATE FUNCTION mail.sending_domain_remove(p_id uuid) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  d sending_domains;
begin
  select * into d from sending_domains where id = p_id;
  if d.id is null or not is_owner(d.workspace_id) then raise exception 'Domain not found'; end if;
  delete from sending_domains where id = p_id;
  perform enqueue_job(d.workspace_id, 'domain_remove', d.domain, jsonb_strip_nulls(jsonb_build_object('domain', d.domain, 'provider_id', d.provider_id)), 0, 5);
  insert into audit_log (workspace_id, actor, action, target) values (d.workspace_id, auth.uid(), 'sending.domain_remove', d.domain);
end;
$$;

CREATE FUNCTION mail.sending_domain_ses_update(p_id uuid, p_records jsonb, p_status text, p_mail_from text, p_error text DEFAULT NULL::text, p_tx boolean DEFAULT NULL::boolean) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  d sending_domains;
  kept sending_domains;
  -- A domain that also has Resend moves to SES once everything checks out there.
  sends boolean := p_status = 'verified';
begin
  if p_status not in ('pending', 'verified', 'failed') then raise exception 'Bad status'; end if;
  select * into d from sending_domains where id = p_id for update;
  if d.id is null then return; end if;
  update sending_domains set
    ses_records = coalesce(p_records, ses_records),
    ses_mail_from = coalesce(p_mail_from, ses_mail_from),
    ses_error = left(p_error, 500),
    checked_at = now(),
    records = case when d.provider_id is null then coalesce(p_records, records) else records end
  where id = p_id;
  if d.provider_id is null then
    -- Only on SES: the domain's own state, with its grace. SES sends for it as soon as DKIM and the return path check
    -- out; the DMARC record is ours to ask for.
    perform sending_domain_settle(p_id, p_status, p_tx);
    select * into kept from sending_domains where id = p_id;
    sends := kept.tx_ready or kept.status = 'verified';
  end if;
  update sending_domains set
    ses_status = case when d.provider_id is null then kept.status else p_status end,
    provider = case when sends then 'ses' else provider end
  where id = p_id;
  if sends and d.provider is distinct from 'ses' then
    insert into audit_log (workspace_id, action, target) values (d.workspace_id, 'sending.domain_on_ses', d.domain);
  end if;
end;
$$;

CREATE FUNCTION mail.sending_domain_settle(p_id uuid, p_status text, p_tx boolean) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  d sending_domains;
  tx boolean;
  lost boolean;
  since timestamptz;
begin
  select * into d from sending_domains where id = p_id for update;
  if d.id is null then return; end if;
  tx := case when p_status = 'failed' then false when p_status = 'verified' then true else coalesce(p_tx, d.tx_ready) end;
  lost := (d.status = 'verified' and p_status <> 'verified') or (d.tx_ready and not tx);

  if not lost then
    update sending_domains set status = p_status, tx_ready = tx, failing_since = null, fail_emailed_at = null,
      lost_at = case when p_status = 'verified' then null else lost_at end,
      verified_at = case when p_status = 'verified' then coalesce(verified_at, now()) when tx then verified_at else null end
    where id = p_id;
    -- Ready again: what was held for it goes now.
    if (p_status = 'verified' and d.status <> 'verified') or (tx and not d.tx_ready) then
      update email_messages set send_after = now(), error = null
      where workspace_id = d.workspace_id and status = 'queued' and error = 'Waiting for the sending domain';
      if found then perform enqueue_job(d.workspace_id, 'send', d.workspace_id::text, '{}', 0, 3); end if;
    end if;
    return;
  end if;

  since := coalesce(d.failing_since, now());
  if p_status <> 'failed' and now() < since + domain_grace() then
    update sending_domains set failing_since = since, fail_emailed_at = coalesce(fail_emailed_at, now()) where id = p_id;
    if d.fail_emailed_at is null then
      perform enqueue_job(d.workspace_id, 'sending_note', 'domain_failing:' || p_id::text, jsonb_build_object('about', 'domain_failing', 'domain_id', p_id), 0, 5);
    end if;
    return;
  end if;
  update sending_domains set status = p_status, tx_ready = tx, failing_since = null, fail_emailed_at = null, lost_at = now(),
    verified_at = case when tx then verified_at else null end
  where id = p_id;
  perform enqueue_job(d.workspace_id, 'sending_note', 'domain_off:' || p_id::text, jsonb_build_object('about', 'domain_off', 'domain_id', p_id), 0, 5);
  insert into audit_log (workspace_id, action, target) values (d.workspace_id, 'sending.domain_off', d.domain);
end;
$$;

CREATE FUNCTION mail.sending_domain_update(p_id uuid, p_provider_id text, p_records jsonb, p_status text, p_error text DEFAULT NULL::text, p_tx boolean DEFAULT NULL::boolean) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
begin
  if p_status not in ('pending', 'verified', 'failed') then raise exception 'Bad status'; end if;
  update sending_domains set
    provider_id = coalesce(p_provider_id, provider_id),
    records = coalesce(p_records, records),
    error = left(p_error, 500),
    checked_at = now()
  where id = p_id;
  perform sending_domain_settle(p_id, p_status, p_tx);
end;
$$;

CREATE FUNCTION mail.sending_domains_overview(p_ws uuid) RETURNS jsonb
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  s send_settings;
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  select * into s from send_settings where workspace_id = p_ws;
  return jsonb_build_object(
    'from_email', s.from_email, 'test_sender', test_sender(),
    'domains', coalesce((select jsonb_agg(jsonb_build_object(
      'id', d.id, 'domain', d.domain, 'status', d.status, 'tx_ready', d.tx_ready, 'records', d.records, 'error', d.error,
      'checked_at', d.checked_at, 'created_at', d.created_at, 'verified_at', d.verified_at,
      'until', d.failing_since + domain_grace(), 'lost_at', d.lost_at,
      'provider', d.provider, 'provider_id', d.provider_id, 'ses_status', d.ses_status, 'ses_records', d.ses_records, 'ses_error', d.ses_error,
      'emails', coalesce((select jsonb_agg(jsonb_build_object('id', e.id, 'name', e.name) order by e.name) from emails e
        where e.workspace_id = p_ws and e.kind = 'transactional' and e.slug is not null and e.status <> 'archived'
          and (select x.id from sending_domains x where x.workspace_id = p_ws
                and (lower(split_part(coalesce(e.from_email, s.from_email), '@', 2)) = x.domain or lower(split_part(coalesce(e.from_email, s.from_email), '@', 2)) like '%.' || x.domain)
              order by length(x.domain) desc limit 1) = d.id), '[]')
    ) order by d.created_at) from sending_domains d where d.workspace_id = p_ws), '[]'));
end;
$$;

CREATE FUNCTION mail.sending_note_info(p_ws uuid, p_payload jsonb) RETURNS jsonb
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
  elsif about = 'tx_limit' then
    return base || jsonb_build_object('cap', tx_month_cap(workspace_plan(p_ws)),
      'sends', coalesce((select sends from tx_month where workspace_id = p_ws and month = date_trunc('month', now())::date), 0));
  end if;
  return null;
end;
$$;

CREATE FUNCTION mail.snippets_for(p_ws uuid, p_ids uuid[]) RETURNS jsonb
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'name', name, 'kind', kind, 'doc', doc, 'text', text)), '[]'::jsonb)
  from snippets where workspace_id = p_ws and id = any (coalesce(p_ids, '{}')) and archived_at is null;
$$;

CREATE FUNCTION mail.suppress(p_ws uuid, p_source text, p_rows jsonb, p_import uuid DEFAULT NULL::uuid) RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  n int;
begin
  if jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) > 10000 then
    raise exception 'Send up to 10,000 at a time';
  end if;
  insert into suppressions (workspace_id, email_clean, reason, source, import_id)
  select distinct on (lower(r.email_clean)) p_ws, lower(r.email_clean), r.reason, p_source, p_import
  from jsonb_to_recordset(p_rows) as r(email_clean text, reason text)
  where coalesce(r.email_clean, '') <> '' and r.reason in ('unsubscribed', 'bounced', 'complained', 'cleaned', 'manual')
  order by lower(r.email_clean), array_position(array['complained', 'unsubscribed', 'manual', 'bounced', 'cleaned'], r.reason)
  on conflict (workspace_id, email_clean) do update set
    reason = case when array_position(array['complained', 'unsubscribed', 'manual', 'bounced', 'cleaned'], excluded.reason)
                       < array_position(array['complained', 'unsubscribed', 'manual', 'bounced', 'cleaned'], suppressions.reason)
                  then excluded.reason else suppressions.reason end,
    at = least(suppressions.at, excluded.at);
  get diagnostics n = row_count;
  return n;
end;
$$;

CREATE FUNCTION mail.suppressions_add(p_ws uuid, p_emails text[]) RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $_$
declare
  n int;
begin
  if not (is_member(p_ws) or auth.uid() is null) then raise exception 'Workspace not found'; end if;
  if cardinality(p_emails) > 5000 then raise exception 'Add up to 5,000 addresses at a time'; end if;
  with given as (
    select distinct x from (select regexp_replace(lower(btrim(v)), '^[<"'']+|[>"'']+$', '', 'g') x from unnest(p_emails) v) z
    where x ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(x) <= 254
  ), added as (
    insert into suppressions (workspace_id, email_clean, reason, source)
    select p_ws, e, 'manual', 'block_list' from (select x e from given union select email_block_clean(x) from given) a
    on conflict (workspace_id, email_clean) do nothing
    returning email_clean
  )
  select count(*) into n from given g where exists (select 1 from added a where a.email_clean in (g.x, email_block_clean(g.x)));
  return n;
end;
$_$;

CREATE FUNCTION mail.suppressions_keep_reason() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'mail', 'public'
    AS $$
begin
  if not person_said() and old.reason in ('complained', 'bounced', 'cleaned') and new.reason in ('unsubscribed', 'manual') then
    new.reason := old.reason;
  end if;
  return new;
end;
$$;

CREATE FUNCTION mail.suppressions_remove(p_ws uuid, p_email text) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  e text := lower(btrim(coalesce(p_email, '')));
  gone boolean;
begin
  if not (is_member(p_ws) or auth.uid() is null) then raise exception 'Workspace not found'; end if;
  delete from suppressions where workspace_id = p_ws and email_clean = e and reason <> 'unsubscribed';
  gone := found;
  if gone and email_block_clean(e) <> e then
    delete from suppressions s where s.workspace_id = p_ws and s.email_clean = email_block_clean(e) and s.reason = 'manual' and s.source = 'block_list'
      and not exists (select 1 from suppressions o where o.workspace_id = p_ws and o.source = 'block_list' and o.email_clean <> s.email_clean
                      and email_block_clean(o.email_clean) = s.email_clean);
  end if;
  return gone;
end;
$$;

CREATE FUNCTION mail.suppressions_sticky() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'mail', 'public'
    AS $$
begin
  -- A workspace going away takes its rows with it.
  if not exists (select 1 from workspaces w where w.id = old.workspace_id) then
    return old;
  end if;
  if not person_said() then
    return null;
  end if;
  return old;
end;
$$;

CREATE FUNCTION mail.test_sender() RETURNS text
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  select lower(nullif(btrim((select value from app_config where key = 'test_sender')), ''));
$$;

CREATE FUNCTION mail.transactional_cancel(p_ws uuid, p_id uuid) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
begin
  update email_messages set status = 'skipped', skip_reason = 'canceled'
  where id = p_id and workspace_id = p_ws and tx and status = 'queued';
  return found;
end;
$$;

CREATE FUNCTION mail.transactional_daily() RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
begin
  delete from api_keys where expires_at < now() - interval '30 days';
  update email_messages set vars = '{}', tx_extra = '{}'
  where id in (select id from email_messages where tx and created_at < now() - interval '30 days' and (vars <> '{}'::jsonb or tx_extra <> '{}'::jsonb) limit 50000);
  delete from tx_attachments a using email_messages m where m.id = a.message_id and a.created_at < now() - interval '8 days';
  delete from tx_bodies where created_at < now() - interval '8 days';
  delete from tx_month where month < (date_trunc('month', now()) - interval '13 months')::date;
  delete from tx_day where day < now()::date - 40;
  delete from api_rate where at < now() - interval '1 hour';
end;
$$;

CREATE FUNCTION mail.transactional_overview(p_ws uuid) RETURNS jsonb
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  return (
    select coalesce(jsonb_agg(to_jsonb(x) order by x.created_at), '[]')
    from (
      select e.id, e.name, e.slug, e.subject, e.created_at, e.updated_at, e.marketing, e.hide_data, null::uuid as group_id,
        null::uuid as folder_id, e.from_name, e.from_email, e.reply_to, tx_sender_state(p_ws, coalesce(e.from_email, s.from_email), e.marketing) as sender_state,
        count(m.id) as sends,
        count(m.id) filter (where m.status in ('delivered', 'complained')) as delivered,
        count(m.id) filter (where m.first_open_at is not null and not coalesce(m.bot_open, false)) as opened,
        count(m.id) filter (where m.first_click_at is not null) as clicked,
        count(m.id) filter (where m.status in ('bounced', 'rejected', 'failed', 'skipped')) as failed
      from emails e
      left join send_settings s on s.workspace_id = e.workspace_id
      left join email_messages m on m.email_id = e.id and m.created_at > now() - interval '30 days' and not m.test
      where e.workspace_id = p_ws and e.kind = 'transactional' and e.slug is not null and e.status <> 'archived'
      group by e.id, s.from_email
    ) x
  );
end;
$$;

CREATE FUNCTION mail.transactional_own(p_ws uuid, p_ref text) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $_$
declare
  ref text := lower(btrim(coalesce(p_ref, '')));
  eid uuid;
begin
  select id into eid from emails where workspace_id = p_ws and kind = 'transactional' and status <> 'archived' and slug is not null and (slug = ref or id::text = ref);
  if eid is not null then return eid; end if;
  -- Something shaped like an id that isn't one of ours is a mistake, not a name.
  if ref !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(ref) > 50 or ref ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then raise exception 'email_id_invalid'; end if;
  -- Two first sends at once make one email.
  perform pg_advisory_xact_lock(hashtextextended('tx_own:' || p_ws::text, 0));
  select id into eid from emails where workspace_id = p_ws and kind = 'transactional' and status <> 'archived' and slug = ref;
  if eid is not null then return eid; end if;
  if (select count(*) from emails where workspace_id = p_ws and kind = 'transactional' and slug is not null and status <> 'archived') >= 200 then raise exception 'Up to 200 transactional emails'; end if;
  insert into emails (workspace_id, name, kind, subject, preheader, html, text, status, marketing, slug)
  values (p_ws, initcap(replace(ref, '-', ' ')), 'transactional', initcap(replace(ref, '-', ' ')), '', '', '', 'draft', false, ref)
  returning id into eid;
  return eid;
end;
$_$;

CREATE FUNCTION mail.transactional_resume(p_ws uuid) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
begin
  if not is_owner(p_ws) then raise exception 'Only the workspace owner can resume sending'; end if;
  update send_settings set tx_paused = false, tx_paused_reason = null, tx_paused_at = null, tx_resumed_at = now(), updated_at = now() where workspace_id = p_ws and tx_paused;
  if found then
    insert into audit_log (workspace_id, actor, action, target) values (p_ws, auth.uid(), 'sending.tx_resume', p_ws::text);
    perform enqueue_job(p_ws, 'send', p_ws::text, '{}', 0, 3);
  end if;
end;
$$;

CREATE FUNCTION mail.transactional_sample_save(p_ws uuid, p_id uuid, p_sample jsonb) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  if p_sample is not null and (jsonb_typeof(p_sample) <> 'object' or length(p_sample::text) > 10000) then raise exception 'The sample must be a JSON object'; end if;
  update emails set sample_data = p_sample, updated_at = now(), updated_by = auth.uid() where id = p_id and workspace_id = p_ws and kind = 'transactional';
  if not found then raise exception 'Email not found'; end if;
end;
$$;

CREATE FUNCTION mail.transactional_send_v2(p_ws uuid, p_email uuid, p_to text, p_data jsonb, p_key text, p_build jsonb, p_opts jsonb, p_files jsonb) RETURNS jsonb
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
  if at_t > now() + interval '7 days 1 minute' then raise exception 'scheduled_at can be up to 7 days ahead'; end if;
  if p_build is not null and e.built_rev is distinct from (p_build->>'rev')::int then
    update emails set html = coalesce(p_build->>'html', html), text = coalesce(p_build->>'text', text),
      links = coalesce(array(select jsonb_array_elements_text(p_build->'links')), links), preheader = coalesce(p_build->>'preheader', preheader),
      built_rev = (p_build->>'rev')::int
    where id = e.id;
  end if;

  blocked := exists (select 1 from suppressions where workspace_id = p_ws and email_clean = em and (e.marketing or opt or reason <> 'unsubscribed'));
  extra := jsonb_strip_nulls(jsonb_build_object('subject', o->'subject', 'preheader', o->'preheader', 'cc', o->'cc', 'bcc', o->'bcc',
    'headers', o->'headers', 'tags', o->'tags', 'attachments', o->'attachments_meta', 'finished', case when o ? 'body' then true end, 'scheduled_at', case when o ? 'send_at' then o->'send_at' end,
    'from', lower(nullif(o->>'from', '')), 'retry_unclear', case when (o->>'retry_unclear')::boolean then true end, 'optional', case when opt then true end,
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

CREATE FUNCTION mail.transactional_settings(p_ws uuid, p_id uuid, p_values jsonb) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $_$
declare
  f text := nullif(lower(btrim(coalesce(p_values->>'from_email', ''))), '');
  r text := nullif(lower(btrim(coalesce(p_values->>'reply_to', ''))), '');
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  if jsonb_typeof(p_values) <> 'object' then raise exception 'Send an object'; end if;
  if f is not null and f is distinct from test_sender() then
    if f !~ '^[^@\s"<>]+@[^@\s"<>]+\.[^@\s"<>]+$' then raise exception 'Check the From address'; end if;
    if not exists (select 1 from sending_domains d where d.workspace_id = p_ws and (split_part(f, '@', 2) = d.domain or split_part(f, '@', 2) like '%.' || d.domain)) then
      raise exception 'Add % in Domains first', split_part(f, '@', 2);
    end if;
  end if;
  if r is not null and r !~ '^[^@\s"<>]+@[^@\s"<>]+\.[^@\s"<>]+$' then raise exception 'Check the reply address'; end if;
  update emails set
    from_name = case when p_values ? 'from_name' then left(nullif(btrim(regexp_replace(p_values->>'from_name', '[\r\n\t]+', ' ', 'g')), ''), 80) else from_name end,
    from_email = case when p_values ? 'from_email' then f else from_email end,
    reply_to = case when p_values ? 'reply_to' then r else reply_to end,
    hide_data = coalesce((p_values->>'hide_data')::boolean, hide_data),
    marketing = coalesce((p_values->>'marketing')::boolean, marketing),
    tx_marketing_on = case when p_values ? 'marketing' then case when (p_values->>'marketing')::boolean then coalesce(tx_marketing_on, now()) end else tx_marketing_on end,
    updated_at = now(), updated_by = auth.uid()
  where id = p_id and workspace_id = p_ws and kind = 'transactional' and status <> 'archived';
  if not found then raise exception 'Email not found'; end if;
end;
$_$;

CREATE FUNCTION mail.transactional_update(p_ws uuid, p_id uuid, p_name text, p_slug text, p_archive boolean) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $_$
declare
  sl text := nullif(lower(btrim(coalesce(p_slug, ''))), '');
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  if not exists (select 1 from emails where id = p_id and workspace_id = p_ws and kind = 'transactional') then raise exception 'Email not found'; end if;
  if coalesce(p_archive, false) then
    update emails set status = 'archived', updated_at = now(), updated_by = auth.uid() where id = p_id;
    return;
  end if;
  if sl is not null and sl !~ '^[a-z0-9][a-z0-9-]{0,59}$' then raise exception 'Use lowercase letters, numbers and dashes for the ID'; end if;
  if sl is not null and exists (select 1 from emails where workspace_id = p_ws and kind = 'transactional' and status <> 'archived' and slug = sl and id <> p_id) then
    raise exception 'Another email has that ID';
  end if;
  update emails set name = coalesce(left(nullif(btrim(p_name), ''), 200), name), slug = coalesce(sl, slug), updated_at = now(), updated_by = auth.uid() where id = p_id;
end;
$_$;

CREATE FUNCTION mail.transactional_usage(p_ws uuid) RETURNS jsonb
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  p text;
  s send_settings;
begin
  if not (is_member(p_ws) or auth.uid() is null) then raise exception 'Workspace not found'; end if;
  p := workspace_plan(p_ws);
  select * into s from send_settings where workspace_id = p_ws;
  return jsonb_build_object('plan', p, 'open', plan_open(p_ws), 'month', date_trunc('month', now())::date,
    'sends', coalesce((select sends from tx_month where workspace_id = p_ws and month = date_trunc('month', now())::date), 0),
    'cap', tx_month_cap(p), 'per_second', (api_rate_plan(p)).per_s,
    'today', coalesce((select sends from tx_day where workspace_id = p_ws and day = now()::date), 0),
    'day_cap', tx_day_limit(s.tx_started_at, s.own_product), 'next_day_cap', tx_day_limit(coalesce(s.tx_started_at, now()) - interval '7 days', s.own_product),
    'paused', coalesce(s.tx_paused, false), 'paused_reason', s.tx_paused_reason,
    'from_name', s.from_name, 'from_email', s.from_email, 'reply_to', s.reply_to, 'test_sender', test_sender());
end;
$$;

CREATE FUNCTION mail.tx_day_cap(p_started timestamp with time zone, p_now timestamp with time zone DEFAULT now()) RETURNS integer
    LANGUAGE sql IMMUTABLE
    SET search_path TO 'mail', 'public'
    AS $$
  select case when w >= 6 then null else (1000 * power(2, w))::int end
  from (select greatest(floor(extract(epoch from (p_now - coalesce(p_started, p_now))) / 604800), 0) w) x;
$$;

CREATE FUNCTION mail.tx_day_limit(p_started timestamp with time zone, p_own boolean) RETURNS integer
    LANGUAGE sql STABLE
    SET search_path TO 'mail', 'public'
    AS $$
  select case when p_own and tx_day_cap(p_started) < 10000 then 10000 else tx_day_cap(p_started) end;
$$;

CREATE FUNCTION mail.tx_masked(p_data jsonb) RETURNS jsonb
    LANGUAGE sql IMMUTABLE
    SET search_path TO 'mail', 'public'
    AS $$
  select coalesce((select jsonb_object_agg(k, '••••••') from jsonb_object_keys(case when jsonb_typeof(p_data) = 'object' then p_data else '{}' end) k), '{}');
$$;

CREATE FUNCTION mail.tx_message_status() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
begin
  if new.tx_counted and new.status in ('failed', 'rejected', 'skipped') then
    update tx_month set sends = greatest(sends - 1, 0) where workspace_id = new.workspace_id and month = date_trunc('month', new.created_at)::date;
    update tx_day set sends = greatest(sends - 1, 0) where workspace_id = new.workspace_id and day = new.created_at::date;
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

CREATE FUNCTION mail.tx_month_cap(p_plan text) RETURNS integer
    LANGUAGE sql IMMUTABLE
    SET search_path TO 'mail', 'public'
    AS $$
  select case plan_norm(p_plan) when 'growth' then 10000 when 'pro' then 50000 when 'scale' then 250000 else 100 end;
$$;

CREATE FUNCTION mail.tx_optional(p_extra jsonb) RETURNS boolean
    LANGUAGE sql IMMUTABLE
    SET search_path TO 'mail', 'public'
    AS $$
  select coalesce((p_extra->>'optional')::boolean, false);
$$;

CREATE FUNCTION mail.tx_reply(p_message uuid, p_ref text, p_reply jsonb) RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  m email_messages;
  e emails;
  pre text := 're:' || p_message || ':';
begin
  select * into m from email_messages where id = p_message and tx;
  if m.id is null then return 0; end if;
  if (select count(distinct d.ref) from webhook_endpoints x join webhook_deliveries d on d.endpoint_id = x.id
      where x.workspace_id = m.workspace_id and starts_with(d.ref, pre)) >= 50 then return 0; end if;
  select * into e from emails where id = m.email_id;
  return webhook_emit(m.workspace_id, 'email.replied', pre || p_ref, webhook_message_data(m, e) || jsonb_build_object('reply', p_reply), true);
end;
$$;

CREATE FUNCTION mail.tx_sender_state(p_ws uuid, p_from text, p_marketing boolean) RETURNS text
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  select case when coalesce(p_from, '') = '' then 'no_sender'
    when lower(p_from) = test_sender() then 'test'
    when (send_domain_for(p_ws, lower(p_from), not p_marketing)).id is null then 'no_domain' end;
$$;

CREATE FUNCTION mail.webhook_delete(p_ws uuid, p_id uuid) RETURNS void
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  delete from webhook_endpoints where id = p_id and workspace_id = p_ws;
$$;

CREATE FUNCTION mail.webhook_deliveries_list(p_ws uuid, p_endpoint uuid, p_limit integer DEFAULT 50) RETURNS jsonb
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  select coalesce(jsonb_agg(x order by x.created_at desc), '[]') from (
    select d.id, d.event, d.status, d.attempts, d.code, d.error, d.test, d.created_at, d.sent_at, d.body, d.answer_head, d.next_at
    from webhook_deliveries d
    where d.endpoint_id = p_endpoint and d.workspace_id = p_ws
    order by d.created_at desc
    limit least(greatest(coalesce(p_limit, 50), 1), 100)
  ) x;
$$;

CREATE FUNCTION mail.webhook_done(p_id uuid, p_status text, p_code integer, p_error text) RETURNS void
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  select mail.webhook_done(p_id, p_status, p_code, p_error, null, null);
$$;

CREATE FUNCTION mail.webhook_done(p_id uuid, p_status text, p_code integer, p_error text, p_head text, p_next_s integer) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  d webhook_deliveries%rowtype;
  e webhook_endpoints%rowtype;
  off text;
begin
  update webhook_deliveries set status = p_status, code = p_code, error = left(p_error, 500), sent_at = now(),
    answer_head = left(p_head, 2048),
    next_at = case when p_status = 'retrying' and p_next_s is not null then now() + make_interval(secs => p_next_s) end
  where id = p_id returning * into d;
  if d.id is null then return false; end if;
  select * into e from webhook_endpoints where id = d.endpoint_id for update;
  if e.id is null then return false; end if;
  if p_status = 'done' then
    update webhook_endpoints set last_ok_at = now(), failing_since = null, failures_in_row = 0 where id = e.id;
    return false;
  end if;
  if d.test then
    update webhook_endpoints set last_fail_at = now(), last_error = left(p_error, 500) where id = e.id;
    return false;
  end if;
  if p_code = 410 and e.via = 'app' and e.active then off := 'gone';
  elsif p_status = 'failed' and e.via = 'app' and e.active and e.failures_in_row + 1 >= 20 then off := 'failing';
  end if;
  update webhook_endpoints set
    last_fail_at = now(),
    failing_since = coalesce(failing_since, now()),
    failures_in_row = failures_in_row + case when p_status = 'failed' then 1 else 0 end,
    active = case when off is not null then false
                  when via <> 'app' and failing_since < now() - interval '3 days' then false
                  else active end,
    off_reason = coalesce(off, off_reason),
    off_at = case when off is not null then now() else off_at end,
    last_error = left(case when via <> 'app' and active and failing_since < now() - interval '3 days' then 'Paused after 3 days of failed sends. ' || coalesce(p_error, '') else p_error end, 500)
  where id = e.id;
  if off is not null then
    perform enqueue_job(e.workspace_id, 'webhook_off_email', e.id::text || ':' || floor(extract(epoch from now()))::bigint,
                        jsonb_build_object('endpoint_id', e.id, 'reason', off), 0, 5);
    return true;
  end if;
  return false;
end;
$$;

CREATE FUNCTION mail.webhook_emit(p_ws uuid, p_event text, p_ref text, p_data jsonb, p_tx boolean DEFAULT false) RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  ep record;
  did uuid;
  n int := 0;
  body jsonb;
begin
  for ep in
    select e.id from webhook_endpoints e
    where e.workspace_id = p_ws and e.active and p_event = any(e.events)
      and (p_event not like 'email.%' or not e.tx_only or p_tx)
    order by e.created_at
  loop
    if body is null then
      body := jsonb_build_object('id', 'evt_' || replace(gen_random_uuid()::text, '-', ''), 'type', p_event, 'event', p_event,
                                 'created_at', now(), 'workspace_id', p_ws, 'test', false, 'data', coalesce(p_data, '{}'::jsonb));
    end if;
    did := null;
    insert into webhook_deliveries (workspace_id, endpoint_id, event, ref, body, frozen)
    values (p_ws, ep.id, p_event, left(p_ref, 80), body, true)
    on conflict (endpoint_id, ref) where ref is not null do nothing
    returning id into did;
    if did is not null then
      perform enqueue_job(p_ws, 'webhook_deliver', did::text, jsonb_build_object('delivery_id', did, 'lane', 'bulk'), 0, 9);
      n := n + 1;
    end if;
  end loop;
  return n;
end;
$$;

CREATE FUNCTION mail.webhook_endpoints_on() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
begin
  if new.active and not old.active then
    new.failures_in_row := 0;
    new.off_reason := null;
    new.off_at := null;
  end if;
  return new;
end;
$$;

CREATE FUNCTION mail.webhook_freeze(p_id uuid, p_body jsonb) RETURNS void
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  update webhook_deliveries set body = p_body, frozen = true where id = p_id and not frozen;
$$;

CREATE TABLE mail.email_messages (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    workspace_id uuid NOT NULL,
    email_id uuid NOT NULL,
    to_email text NOT NULL,
    dedupe text NOT NULL,
    status text DEFAULT 'queued'::text NOT NULL,
    skip_reason text,
    error text,
    attempts integer DEFAULT 0 NOT NULL,
    send_after timestamp with time zone DEFAULT now() NOT NULL,
    claimed_at timestamp with time zone,
    provider_id text,
    sent_at timestamp with time zone,
    delivered_at timestamp with time zone,
    bounced text,
    complained_at timestamp with time zone,
    first_click_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    vars jsonb,
    from_name text,
    reply_to text,
    first_open_at timestamp with time zone,
    bot_open boolean DEFAULT false NOT NULL,
    tx boolean DEFAULT false NOT NULL,
    test boolean DEFAULT false NOT NULL,
    tx_counted boolean DEFAULT false NOT NULL,
    tx_extra jsonb,
    link_set uuid,
    CONSTRAINT email_messages_bounced_check CHECK ((bounced = ANY (ARRAY['hard'::text, 'soft'::text]))),
    CONSTRAINT email_messages_dedupe_check CHECK ((length(dedupe) <= 300)),
    CONSTRAINT email_messages_error_check CHECK ((length(error) <= 500)),
    CONSTRAINT email_messages_reply_to_check CHECK ((length(reply_to) <= 254)),
    CONSTRAINT email_messages_skip_reason_check CHECK ((length(skip_reason) <= 40)),
    CONSTRAINT email_messages_status_check CHECK ((status = ANY (ARRAY['queued'::text, 'sending'::text, 'sent'::text, 'delivered'::text, 'bounced'::text, 'complained'::text, 'rejected'::text, 'skipped'::text, 'failed'::text, 'unknown'::text]))),
    CONSTRAINT email_messages_to_email_check CHECK ((length(to_email) <= 254)),
    CONSTRAINT email_messages_tx_extra_check CHECK (((tx_extra IS NULL) OR (jsonb_typeof(tx_extra) = 'object'::text)))
);

CREATE TABLE mail.emails (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    workspace_id uuid NOT NULL,
    name text NOT NULL,
    kind text NOT NULL,
    subject text NOT NULL,
    preheader text,
    html text NOT NULL,
    text text NOT NULL,
    links text[] DEFAULT '{}'::text[] NOT NULL,
    from_name text,
    from_email text,
    marketing boolean DEFAULT true NOT NULL,
    status text DEFAULT 'draft'::text NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    doc jsonb,
    reply_to text,
    updated_by uuid,
    draft_rev integer DEFAULT 0 NOT NULL,
    slug text,
    built_rev integer,
    tx_marketing_on timestamp with time zone,
    vars_needed boolean DEFAULT false NOT NULL,
    sample_data jsonb,
    hide_data boolean DEFAULT false NOT NULL,
    CONSTRAINT emails_doc_check CHECK (((doc IS NULL) OR ((jsonb_typeof(doc) = 'object'::text) AND (length((doc)::text) <= 400000)))),
    CONSTRAINT emails_from_email_check CHECK ((length(from_email) <= 254)),
    CONSTRAINT emails_from_name_check CHECK ((length(from_name) <= 80)),
    CONSTRAINT emails_html_check CHECK ((length(html) <= 500000)),
    CONSTRAINT emails_kind_check CHECK ((kind = ANY (ARRAY['broadcast'::text, 'journey'::text, 'one_to_one'::text, 'test'::text, 'system'::text, 'transactional'::text, 'template'::text]))),
    CONSTRAINT emails_links_check CHECK ((cardinality(links) <= 500)),
    CONSTRAINT emails_name_check CHECK (((length(name) >= 1) AND (length(name) <= 200))),
    CONSTRAINT emails_preheader_check CHECK ((length(preheader) <= 300)),
    CONSTRAINT emails_reply_to_check CHECK (((reply_to IS NULL) OR ((length(reply_to) <= 254) AND (reply_to ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'::text)))),
    CONSTRAINT emails_sample_data_check CHECK (((sample_data IS NULL) OR ((jsonb_typeof(sample_data) = 'object'::text) AND (length((sample_data)::text) <= 10000)))),
    CONSTRAINT emails_slug_check CHECK (((slug IS NULL) OR (slug ~ '^[a-z0-9][a-z0-9-]{0,59}$'::text))),
    CONSTRAINT emails_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'scheduled'::text, 'sending'::text, 'sent'::text, 'archived'::text]))),
    CONSTRAINT emails_subject_check CHECK (((length(subject) <= 300) AND ((status = 'draft'::text) OR (length(subject) >= 1)))),
    CONSTRAINT emails_text_check CHECK ((length(text) <= 200000))
);

CREATE FUNCTION mail.webhook_message_data(m mail.email_messages, e mail.emails) RETURNS jsonb
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  select jsonb_build_object(
    'id', m.id, 'email', e.slug, 'email_id', m.email_id, 'email_name', e.name, 'transactional', e.kind = 'transactional',
    'to', m.to_email, 'status', m.status, 'skip_reason', m.skip_reason, 'error', m.error,
    'provider_message_id', m.provider_id, 'bounce', m.bounced, 'created_at', m.created_at, 'sent_at', m.sent_at,
    'delivered_at', m.delivered_at, 'opened_at', m.first_open_at, 'clicked_at', m.first_click_at, 'complained_at', m.complained_at,
    'tags', coalesce(m.tx_extra->'tags', '[]'::jsonb)
  );
$$;

CREATE FUNCTION mail.webhook_off_info(p_endpoint uuid) RETURNS jsonb
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  select jsonb_build_object('id', e.id, 'workspace_id', e.workspace_id, 'host', e.host, 'description', e.description, 'active', e.active,
    'off_reason', e.off_reason, 'last_error', e.last_error, 'workspace', w.name,
    'to', coalesce((select jsonb_agg(u.email) from workspace_members m join auth.users u on u.id = m.user_id
                    where m.workspace_id = e.workspace_id and m.role in ('owner', 'admin') and u.email is not null), '[]'::jsonb))
  from webhook_endpoints e join workspaces w on w.id = e.workspace_id where e.id = p_endpoint;
$$;

CREATE FUNCTION mail.webhook_resend(p_ws uuid, p_id uuid) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
begin
  update webhook_deliveries set status = 'pending', error = null, next_at = null where id = p_id and workspace_id = p_ws;
  if not found then raise exception 'not_found'; end if;
  perform enqueue_job(p_ws, 'webhook_deliver', p_id::text, jsonb_build_object('delivery_id', p_id, 'lane', 'bulk'), 0, 9);
end;
$$;

CREATE FUNCTION mail.webhook_save(p_ws uuid, p_id uuid, p_host text, p_sealed text, p_hint text, p_events text[], p_description text, p_active boolean, p_by uuid) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  rid uuid;
begin
  if p_id is null then
    perform pg_advisory_xact_lock(hashtextextended('webhooks:' || p_ws::text, 0));
    if (select count(*) from webhook_endpoints where workspace_id = p_ws and via = 'app') >= 10 then raise exception 'too_many'; end if;
    if p_sealed is null then raise exception 'no_address'; end if;
    insert into webhook_endpoints (workspace_id, host, sealed, secret_hint, events, description, active, created_by)
    values (p_ws, p_host, p_sealed, p_hint, p_events, nullif(p_description, ''), coalesce(p_active, true), p_by)
    returning id into rid;
    return rid;
  end if;
  update webhook_endpoints set
    host = case when p_sealed is null then host else p_host end,
    sealed = coalesce(p_sealed, sealed),
    secret_hint = case when p_sealed is null then secret_hint else p_hint end,
    events = coalesce(p_events, events),
    description = case when p_description is null then description else nullif(p_description, '') end,
    active = coalesce(p_active, active),
    updated_at = now()
  where id = p_id and workspace_id = p_ws and via = 'app'
  returning id into rid;
  if rid is null then raise exception 'not_found'; end if;
  return rid;
end;
$$;

CREATE FUNCTION mail.webhook_sealed(p_ws uuid, p_id uuid) RETURNS text
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  select sealed from webhook_endpoints where id = p_id and workspace_id = p_ws;
$$;

CREATE FUNCTION mail.webhook_take(p_id uuid) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  d webhook_deliveries%rowtype;
  e webhook_endpoints%rowtype;
begin
  select * into d from webhook_deliveries where id = p_id for update;
  if d.id is null or d.status = 'done' then return null; end if;
  select * into e from webhook_endpoints where id = d.endpoint_id;
  if e.id is null then return null; end if;
  update webhook_deliveries set attempts = attempts + 1 where id = p_id;
  return jsonb_build_object(
    'id', d.id, 'event', d.event, 'body', d.body, 'frozen', d.frozen, 'attempts', d.attempts + 1, 'active', e.active, 'sealed', e.sealed,
    'endpoint_id', e.id, 'via', e.via
  );
end;
$$;

CREATE FUNCTION mail.webhook_test_add(p_ws uuid, p_endpoint uuid, p_event text, p_body jsonb) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
declare
  rid uuid;
begin
  if not exists (select 1 from webhook_endpoints where id = p_endpoint and workspace_id = p_ws) then raise exception 'not_found'; end if;
  insert into webhook_deliveries (workspace_id, endpoint_id, event, body, frozen, test)
  values (p_ws, p_endpoint, p_event, p_body, true, true)
  returning id into rid;
  return rid;
end;
$$;

CREATE FUNCTION mail.webhook_wanted(p_ws uuid, p_event text) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  select exists (select 1 from webhook_endpoints e where e.workspace_id = p_ws and e.active and p_event = any(e.events));
$$;

CREATE FUNCTION mail.webhooks_list(p_ws uuid) RETURNS jsonb
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', e.id, 'host', e.host, 'secret_hint', e.secret_hint, 'events', e.events, 'description', e.description, 'active', e.active,
    'last_ok_at', e.last_ok_at, 'last_fail_at', e.last_fail_at, 'last_error', e.last_error, 'created_at', e.created_at,
    'tx_only', e.tx_only, 'failures_in_row', e.failures_in_row, 'off_reason', e.off_reason, 'off_at', e.off_at,
    'sent', (select count(*) from webhook_deliveries d where d.endpoint_id = e.id and d.status = 'done' and d.created_at > now() - interval '30 days'),
    'failed', (select count(*) from webhook_deliveries d where d.endpoint_id = e.id and d.status = 'failed' and d.created_at > now() - interval '30 days')
  ) order by e.created_at), '[]')
  from webhook_endpoints e where e.workspace_id = p_ws and e.via = 'app';
$$;

CREATE FUNCTION mail.workspace_plan(p_ws uuid) RETURNS text
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  select plan_norm((select plan from workspaces where id = p_ws));
$$;

CREATE TABLE mail.api_keys (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    workspace_id uuid NOT NULL,
    name text NOT NULL,
    prefix text NOT NULL,
    key_hash text NOT NULL,
    created_by uuid DEFAULT auth.uid(),
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    last_used_at timestamp with time zone,
    revoked_at timestamp with time zone,
    scopes text[],
    expires_at timestamp with time zone,
    test boolean DEFAULT false NOT NULL,
    legacy_422 boolean DEFAULT false NOT NULL,
    from_domain text,
    CONSTRAINT api_keys_from_domain_check CHECK (((length(from_domain) >= 3) AND (length(from_domain) <= 253))),
    CONSTRAINT api_keys_key_hash_check CHECK ((key_hash ~ '^[0-9a-f]{64}$'::text)),
    CONSTRAINT api_keys_name_check CHECK (((length(name) >= 1) AND (length(name) <= 60))),
    CONSTRAINT api_keys_prefix_check CHECK (((length(prefix) >= 4) AND (length(prefix) <= 20))),
    CONSTRAINT api_keys_scopes_check CHECK (((scopes IS NULL) OR (((cardinality(scopes) >= 1) AND (cardinality(scopes) <= 14)) AND (scopes <@ mail.api_scopes()))))
);

CREATE UNLOGGED TABLE mail.api_rate (
    k text NOT NULL,
    tokens double precision NOT NULL,
    at timestamp with time zone NOT NULL
);

CREATE TABLE mail.api_requests (
    id bigint NOT NULL,
    workspace_id uuid NOT NULL,
    key_id uuid,
    method text NOT NULL,
    route text NOT NULL,
    status smallint NOT NULL,
    ms integer DEFAULT 0 NOT NULL,
    request_id text,
    error_code text,
    error_message text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT api_requests_error_code_check CHECK ((length(error_code) <= 60)),
    CONSTRAINT api_requests_error_message_check CHECK ((length(error_message) <= 300)),
    CONSTRAINT api_requests_method_check CHECK ((length(method) <= 10)),
    CONSTRAINT api_requests_request_id_check CHECK ((length(request_id) <= 100)),
    CONSTRAINT api_requests_route_check CHECK ((length(route) <= 200))
)
PARTITION BY RANGE (created_at);

ALTER TABLE mail.api_requests ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME mail.api_requests_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);

CREATE TABLE mail.app_config (
    key text NOT NULL,
    value text DEFAULT ''::text NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE mail.audit_log (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    workspace_id uuid NOT NULL,
    actor uuid,
    action text NOT NULL,
    target text,
    data jsonb DEFAULT '{}'::jsonb NOT NULL,
    at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT audit_log_action_check CHECK (((length(action) >= 1) AND (length(action) <= 80))),
    CONSTRAINT audit_log_target_check CHECK ((length(target) <= 200))
);

CREATE TABLE mail.brand_kits (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    workspace_id uuid NOT NULL,
    name text NOT NULL,
    tokens jsonb DEFAULT '{}'::jsonb NOT NULL,
    logo_url text,
    source_url text,
    notes text[] DEFAULT '{}'::text[] NOT NULL,
    scanned_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    scan_status text,
    scan_error text,
    design jsonb DEFAULT '{}'::jsonb NOT NULL,
    design_live jsonb DEFAULT '{}'::jsonb NOT NULL,
    design_rev integer DEFAULT 0 NOT NULL,
    design_published_at timestamp with time zone,
    social jsonb DEFAULT '[]'::jsonb NOT NULL,
    address text,
    brief text,
    quick_at timestamp with time zone,
    book jsonb,
    faces jsonb DEFAULT '[]'::jsonb NOT NULL,
    logo_svg text,
    book_status text,
    book_at timestamp with time zone,
    skin jsonb,
    studio_css text,
    studio_profile jsonb,
    design_guide text,
    image_guide text,
    voice_line text,
    read_steps jsonb DEFAULT '{}'::jsonb NOT NULL,
    read_facts jsonb DEFAULT '{}'::jsonb NOT NULL,
    read_photos jsonb DEFAULT '[]'::jsonb NOT NULL,
    guides_edited text[] DEFAULT '{}'::text[] NOT NULL,
    guides_at timestamp with time zone,
    card_ok_at timestamp with time zone,
    CONSTRAINT brand_kits_address_check CHECK ((length(address) <= 300)),
    CONSTRAINT brand_kits_book_check CHECK (((book IS NULL) OR ((jsonb_typeof(book) = 'object'::text) AND (length((book)::text) <= 20000)))),
    CONSTRAINT brand_kits_book_status_check CHECK ((book_status = ANY (ARRAY['reading'::text, 'done'::text, 'failed'::text]))),
    CONSTRAINT brand_kits_brief_check CHECK ((length(brief) <= 2000)),
    CONSTRAINT brand_kits_design_check CHECK (((jsonb_typeof(design) = 'object'::text) AND (length((design)::text) <= 400000))),
    CONSTRAINT brand_kits_design_guide_check CHECK ((length(design_guide) <= 18000)),
    CONSTRAINT brand_kits_design_live_check CHECK (((jsonb_typeof(design_live) = 'object'::text) AND (length((design_live)::text) <= 400000))),
    CONSTRAINT brand_kits_faces_check CHECK (((jsonb_typeof(faces) = 'array'::text) AND (length((faces)::text) <= 20000))),
    CONSTRAINT brand_kits_guides_edited_check CHECK ((guides_edited <@ ARRAY['design'::text, 'image'::text, 'voice'::text])),
    CONSTRAINT brand_kits_image_guide_check CHECK ((length(image_guide) <= 4000)),
    CONSTRAINT brand_kits_logo_svg_check CHECK ((length(logo_svg) <= 60000)),
    CONSTRAINT brand_kits_logo_url_check CHECK ((length(logo_url) <= 1000)),
    CONSTRAINT brand_kits_name_check CHECK (((length(name) >= 1) AND (length(name) <= 120))),
    CONSTRAINT brand_kits_notes_check CHECK ((cardinality(notes) <= 20)),
    CONSTRAINT brand_kits_read_facts_check CHECK (((jsonb_typeof(read_facts) = 'object'::text) AND (length((read_facts)::text) <= 200000))),
    CONSTRAINT brand_kits_read_photos_check CHECK (((jsonb_typeof(read_photos) = 'array'::text) AND (jsonb_array_length(read_photos) <= 12))),
    CONSTRAINT brand_kits_read_steps_check CHECK (((jsonb_typeof(read_steps) = 'object'::text) AND (length((read_steps)::text) <= 4000))),
    CONSTRAINT brand_kits_scan_error_check CHECK ((length(scan_error) <= 500)),
    CONSTRAINT brand_kits_scan_status_check CHECK ((scan_status = ANY (ARRAY['scanning'::text, 'done'::text, 'failed'::text]))),
    CONSTRAINT brand_kits_skin_check CHECK (((skin IS NULL) OR ((jsonb_typeof(skin) = 'object'::text) AND (length((skin)::text) <= 60000)))),
    CONSTRAINT brand_kits_social_check CHECK (((jsonb_typeof(social) = 'array'::text) AND (length((social)::text) <= 4000))),
    CONSTRAINT brand_kits_source_url_check CHECK ((length(source_url) <= 1000)),
    CONSTRAINT brand_kits_studio_css_check CHECK (((studio_css IS NULL) OR (length(studio_css) <= 200000))),
    CONSTRAINT brand_kits_studio_profile_check CHECK (((studio_profile IS NULL) OR ((jsonb_typeof(studio_profile) = 'object'::text) AND (length((studio_profile)::text) <= 2000)))),
    CONSTRAINT brand_kits_tokens_check CHECK (((jsonb_typeof(tokens) = 'object'::text) AND (length((tokens)::text) <= 8000))),
    CONSTRAINT brand_kits_voice_line_check CHECK ((length(voice_line) <= 200))
);

CREATE TABLE mail.design_assets (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    workspace_id uuid NOT NULL,
    path text NOT NULL,
    url text NOT NULL,
    name text DEFAULT ''::text NOT NULL,
    kind text DEFAULT 'image'::text NOT NULL,
    type text NOT NULL,
    width integer NOT NULL,
    height integer NOT NULL,
    bytes integer NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    sizes integer[] DEFAULT '{}'::integer[] NOT NULL,
    CONSTRAINT design_assets_bytes_check CHECK (((bytes > 0) AND (bytes <= 5242880))),
    CONSTRAINT design_assets_height_check CHECK ((height > 0)),
    CONSTRAINT design_assets_kind_check CHECK ((kind = ANY (ARRAY['image'::text, 'logo'::text]))),
    CONSTRAINT design_assets_name_check CHECK ((length(name) <= 200)),
    CONSTRAINT design_assets_path_check CHECK ((length(path) <= 200)),
    CONSTRAINT design_assets_sizes_ok CHECK ((sizes <@ ARRAY[640, 1280, 1920])),
    CONSTRAINT design_assets_type_check CHECK ((type = ANY (ARRAY['image/png'::text, 'image/jpeg'::text, 'image/gif'::text, 'image/webp'::text]))),
    CONSTRAINT design_assets_url_check CHECK ((length(url) <= 1000)),
    CONSTRAINT design_assets_width_check CHECK ((width > 0))
);

CREATE TABLE mail.email_comments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    workspace_id uuid NOT NULL,
    email_id uuid NOT NULL,
    element_id text,
    thread_id uuid,
    author uuid NOT NULL,
    body text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    resolved_at timestamp with time zone,
    resolved_by uuid,
    CONSTRAINT email_comments_body_check CHECK (((length(btrim(body)) >= 1) AND (length(btrim(body)) <= 2000))),
    CONSTRAINT email_comments_element_id_check CHECK (((element_id IS NULL) OR (element_id ~ '^[a-z0-9]{1,24}$'::text)))
);

CREATE TABLE mail.email_events (
    id bigint NOT NULL,
    workspace_id uuid NOT NULL,
    message_id uuid,
    kind text NOT NULL,
    data jsonb DEFAULT '{}'::jsonb NOT NULL,
    event_id text,
    at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT email_events_event_id_check CHECK ((length(event_id) <= 100)),
    CONSTRAINT email_events_kind_check CHECK ((kind = ANY (ARRAY['delivered'::text, 'bounced'::text, 'complained'::text, 'rejected'::text, 'delayed'::text, 'clicked'::text, 'unsubscribed'::text, 'opened'::text])))
);

ALTER TABLE mail.email_events ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME mail.email_events_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);

CREATE TABLE mail.email_link_sets (
    email_id uuid NOT NULL,
    id uuid NOT NULL,
    links text[] NOT NULL
);

CREATE TABLE mail.email_versions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    workspace_id uuid NOT NULL,
    ref text NOT NULL,
    doc jsonb NOT NULL,
    subject text DEFAULT ''::text NOT NULL,
    note text DEFAULT ''::text NOT NULL,
    by_ai boolean DEFAULT false NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT email_versions_doc_check CHECK (((jsonb_typeof(doc) = 'object'::text) AND (length((doc)::text) <= 400000))),
    CONSTRAINT email_versions_note_check CHECK ((length(note) <= 300)),
    CONSTRAINT email_versions_ref_check CHECK (((length(ref) >= 1) AND (length(ref) <= 120))),
    CONSTRAINT email_versions_subject_check CHECK ((length(subject) <= 200))
);

CREATE TABLE mail.ops_failures (
    kind text NOT NULL,
    name text NOT NULL,
    code text DEFAULT ''::text NOT NULL,
    n bigint DEFAULT 0 NOT NULL,
    told bigint DEFAULT 0 NOT NULL,
    tried_at timestamp with time zone,
    first_at timestamp with time zone DEFAULT now() NOT NULL,
    last_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE mail.snippets (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    workspace_id uuid NOT NULL,
    name text NOT NULL,
    kind text NOT NULL,
    doc jsonb,
    text text,
    archived_at timestamp with time zone,
    created_by uuid,
    updated_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT snippets_check CHECK ((((kind = 'block'::text) AND (doc IS NOT NULL)) OR ((kind = 'inline'::text) AND (text IS NOT NULL)))),
    CONSTRAINT snippets_doc_check CHECK (((doc IS NULL) OR ((jsonb_typeof(doc) = 'object'::text) AND (length((doc)::text) <= 100000)))),
    CONSTRAINT snippets_kind_check CHECK ((kind = ANY (ARRAY['block'::text, 'inline'::text]))),
    CONSTRAINT snippets_name_check CHECK (((length(name) >= 1) AND (length(name) <= 80))),
    CONSTRAINT snippets_text_check CHECK (((text IS NULL) OR (length(text) <= 5000)))
);

CREATE TABLE mail.suppressions (
    workspace_id uuid NOT NULL,
    email_clean text NOT NULL,
    reason text NOT NULL,
    source text NOT NULL,
    import_id uuid,
    at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT suppressions_email_clean_check CHECK ((length(email_clean) <= 254)),
    CONSTRAINT suppressions_reason_check CHECK ((reason = ANY (ARRAY['unsubscribed'::text, 'bounced'::text, 'complained'::text, 'cleaned'::text, 'manual'::text]))),
    CONSTRAINT suppressions_source_check CHECK ((length(source) <= 40))
);

CREATE TABLE mail.tx_attachments (
    id bigint NOT NULL,
    message_id uuid NOT NULL,
    filename text NOT NULL,
    content_type text,
    content bytea NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT tx_attachments_content_type_check CHECK ((length(content_type) <= 100)),
    CONSTRAINT tx_attachments_filename_check CHECK (((length(filename) >= 1) AND (length(filename) <= 200)))
);

ALTER TABLE mail.tx_attachments ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME mail.tx_attachments_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);

CREATE TABLE mail.tx_bodies (
    message_id uuid NOT NULL,
    html text NOT NULL,
    text text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT tx_bodies_html_check CHECK (((length(html) >= 1) AND (length(html) <= 500000))),
    CONSTRAINT tx_bodies_text_check CHECK ((length(text) <= 500000))
);

CREATE TABLE mail.tx_day (
    workspace_id uuid NOT NULL,
    day date NOT NULL,
    sends integer DEFAULT 0 NOT NULL
);

CREATE TABLE mail.tx_month (
    workspace_id uuid NOT NULL,
    month date NOT NULL,
    sends integer DEFAULT 0 NOT NULL,
    warned integer DEFAULT 0 NOT NULL,
    CONSTRAINT tx_month_sends_check CHECK ((sends >= 0))
);

CREATE TABLE mail.webhook_deliveries (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    workspace_id uuid NOT NULL,
    endpoint_id uuid NOT NULL,
    event text NOT NULL,
    body jsonb NOT NULL,
    frozen boolean DEFAULT false NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    attempts integer DEFAULT 0 NOT NULL,
    code integer,
    error text,
    test boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    sent_at timestamp with time zone,
    ref text,
    answer_head text,
    next_at timestamp with time zone,
    CONSTRAINT webhook_deliveries_answer_head_check CHECK ((length(answer_head) <= 2048)),
    CONSTRAINT webhook_deliveries_error_check CHECK ((length(error) <= 500)),
    CONSTRAINT webhook_deliveries_event_check CHECK ((length(event) <= 40)),
    CONSTRAINT webhook_deliveries_ref_check CHECK ((length(ref) <= 80)),
    CONSTRAINT webhook_deliveries_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'retrying'::text, 'done'::text, 'failed'::text])))
);

CREATE TABLE mail.webhook_endpoints (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    workspace_id uuid NOT NULL,
    host text NOT NULL,
    sealed text NOT NULL,
    secret_hint text NOT NULL,
    events text[] NOT NULL,
    description text,
    active boolean DEFAULT true NOT NULL,
    last_ok_at timestamp with time zone,
    last_fail_at timestamp with time zone,
    last_error text,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    via text DEFAULT 'app'::text NOT NULL,
    api_key_id uuid,
    failing_since timestamp with time zone,
    tx_only boolean DEFAULT true NOT NULL,
    failures_in_row integer DEFAULT 0 NOT NULL,
    off_reason text,
    off_at timestamp with time zone,
    CONSTRAINT webhook_endpoints_description_check CHECK ((length(description) <= 120)),
    CONSTRAINT webhook_endpoints_events_check CHECK (((cardinality(events) >= 1) AND (events <@ ARRAY['email.sent'::text, 'email.delivered'::text, 'email.opened'::text, 'email.clicked'::text, 'email.bounced'::text, 'email.complained'::text, 'email.suppressed'::text, 'email.failed'::text, 'email.replied'::text]))),
    CONSTRAINT webhook_endpoints_host_check CHECK (((length(host) >= 1) AND (length(host) <= 255))),
    CONSTRAINT webhook_endpoints_last_error_check CHECK ((length(last_error) <= 500)),
    CONSTRAINT webhook_endpoints_off_reason_check CHECK ((off_reason = ANY (ARRAY['gone'::text, 'failing'::text]))),
    CONSTRAINT webhook_endpoints_sealed_check CHECK ((length(sealed) <= 4000)),
    CONSTRAINT webhook_endpoints_secret_hint_check CHECK ((length(secret_hint) <= 8)),
    CONSTRAINT webhook_endpoints_via_check CHECK ((via = ANY (ARRAY['app'::text, 'zapier'::text, 'make'::text, 'activepieces'::text, 'api'::text])))
);

CREATE VIEW mail.workspace_members AS
 SELECT workspace_id,
    user_id,
    role,
    created_at
   FROM public.members;

ALTER TABLE ONLY mail.api_keys
    ADD CONSTRAINT api_keys_key_hash_key UNIQUE (key_hash);

ALTER TABLE ONLY mail.api_keys
    ADD CONSTRAINT api_keys_pkey PRIMARY KEY (id);

ALTER TABLE ONLY mail.api_rate
    ADD CONSTRAINT api_rate_pkey PRIMARY KEY (k);

ALTER TABLE ONLY mail.api_requests
    ADD CONSTRAINT api_requests_pkey PRIMARY KEY (id, created_at);

ALTER TABLE ONLY mail.app_config
    ADD CONSTRAINT app_config_pkey PRIMARY KEY (key);

ALTER TABLE ONLY mail.audit_log
    ADD CONSTRAINT audit_log_pkey PRIMARY KEY (id);

ALTER TABLE ONLY mail.brand_kits
    ADD CONSTRAINT brand_kits_pkey PRIMARY KEY (id);

ALTER TABLE ONLY mail.design_assets
    ADD CONSTRAINT design_assets_pkey PRIMARY KEY (id);

ALTER TABLE ONLY mail.email_comments
    ADD CONSTRAINT email_comments_pkey PRIMARY KEY (id);

ALTER TABLE ONLY mail.email_events
    ADD CONSTRAINT email_events_event_id_key UNIQUE (event_id);

ALTER TABLE ONLY mail.email_events
    ADD CONSTRAINT email_events_pkey PRIMARY KEY (id);

ALTER TABLE ONLY mail.email_link_sets
    ADD CONSTRAINT email_link_sets_pkey PRIMARY KEY (email_id, id);

ALTER TABLE mail.email_messages
    ADD CONSTRAINT email_messages_from_name_check CHECK ((length(from_name) <= 100)) NOT VALID;

ALTER TABLE ONLY mail.email_messages
    ADD CONSTRAINT email_messages_pkey PRIMARY KEY (id);

ALTER TABLE ONLY mail.email_messages
    ADD CONSTRAINT email_messages_provider_id_key UNIQUE (provider_id);

ALTER TABLE ONLY mail.email_messages
    ADD CONSTRAINT email_messages_workspace_id_dedupe_key UNIQUE (workspace_id, dedupe);

ALTER TABLE ONLY mail.email_versions
    ADD CONSTRAINT email_versions_pkey PRIMARY KEY (id);

ALTER TABLE ONLY mail.emails
    ADD CONSTRAINT emails_pkey PRIMARY KEY (id);

ALTER TABLE ONLY mail.jobs
    ADD CONSTRAINT jobs_pkey PRIMARY KEY (id);

ALTER TABLE ONLY mail.ops_failures
    ADD CONSTRAINT ops_failures_pkey PRIMARY KEY (kind, name);

ALTER TABLE ONLY mail.send_settings
    ADD CONSTRAINT send_settings_pkey PRIMARY KEY (workspace_id);

ALTER TABLE ONLY mail.sending_domains
    ADD CONSTRAINT sending_domains_pkey PRIMARY KEY (id);

ALTER TABLE ONLY mail.sending_domains
    ADD CONSTRAINT sending_domains_provider_id_key UNIQUE (provider_id);

ALTER TABLE ONLY mail.snippets
    ADD CONSTRAINT snippets_pkey PRIMARY KEY (id);

ALTER TABLE ONLY mail.suppressions
    ADD CONSTRAINT suppressions_pkey PRIMARY KEY (workspace_id, email_clean);

ALTER TABLE ONLY mail.tx_attachments
    ADD CONSTRAINT tx_attachments_pkey PRIMARY KEY (id);

ALTER TABLE ONLY mail.tx_bodies
    ADD CONSTRAINT tx_bodies_pkey PRIMARY KEY (message_id);

ALTER TABLE ONLY mail.tx_day
    ADD CONSTRAINT tx_day_pkey PRIMARY KEY (workspace_id, day);

ALTER TABLE ONLY mail.tx_month
    ADD CONSTRAINT tx_month_pkey PRIMARY KEY (workspace_id, month);

ALTER TABLE ONLY mail.webhook_deliveries
    ADD CONSTRAINT webhook_deliveries_pkey PRIMARY KEY (id);

ALTER TABLE ONLY mail.webhook_endpoints
    ADD CONSTRAINT webhook_endpoints_pkey PRIMARY KEY (id);

CREATE INDEX api_keys_ws ON mail.api_keys USING btree (workspace_id, created_at);

CREATE INDEX api_requests_ws ON ONLY mail.api_requests USING btree (workspace_id, created_at DESC);

CREATE INDEX audit_log_ws ON mail.audit_log USING btree (workspace_id, at DESC);

CREATE INDEX brand_kits_ws ON mail.brand_kits USING btree (workspace_id);

CREATE INDEX design_assets_ws ON mail.design_assets USING btree (workspace_id, created_at DESC);

CREATE INDEX email_comments_email ON mail.email_comments USING btree (workspace_id, email_id, created_at);

CREATE INDEX email_comments_thread ON mail.email_comments USING btree (thread_id);

CREATE INDEX email_events_message ON mail.email_events USING btree (message_id, at);

CREATE INDEX email_events_ws ON mail.email_events USING btree (workspace_id, kind, at DESC);

CREATE INDEX email_messages_due ON mail.email_messages USING btree (send_after) WHERE (status = 'queued'::text);

CREATE INDEX email_messages_email ON mail.email_messages USING btree (email_id);

CREATE INDEX email_messages_ready ON mail.email_messages USING btree (workspace_id, send_after) WHERE (status = 'queued'::text);

CREATE INDEX email_messages_sending ON mail.email_messages USING btree (claimed_at) WHERE (status = 'sending'::text);

CREATE INDEX email_messages_sent ON mail.email_messages USING btree (workspace_id, sent_at DESC) WHERE (sent_at IS NOT NULL);

CREATE INDEX email_messages_tx ON mail.email_messages USING btree (workspace_id, created_at DESC, id DESC) WHERE tx;

CREATE INDEX email_messages_tx_data ON mail.email_messages USING btree (created_at) WHERE (tx AND ((vars <> '{}'::jsonb) OR (tx_extra <> '{}'::jsonb)));

CREATE INDEX email_messages_ws_created ON mail.email_messages USING btree (workspace_id, created_at);

CREATE INDEX email_versions_ref ON mail.email_versions USING btree (workspace_id, ref, created_at DESC);

CREATE INDEX emails_templates ON mail.emails USING btree (workspace_id, updated_at DESC) WHERE ((kind = 'template'::text) AND (status <> 'archived'::text));

CREATE INDEX emails_tx ON mail.emails USING btree (workspace_id, created_at) WHERE (kind = 'transactional'::text);

CREATE UNIQUE INDEX emails_tx_slug ON mail.emails USING btree (workspace_id, slug) WHERE ((kind = 'transactional'::text) AND (status <> 'archived'::text));

CREATE INDEX emails_ws ON mail.emails USING btree (workspace_id, created_at DESC);

CREATE INDEX jobs_finished ON mail.jobs USING btree (finished_at) WHERE (status = ANY (ARRAY['done'::text, 'failed'::text]));

CREATE INDEX jobs_lane ON mail.jobs USING btree (priority, run_after) WHERE (status = 'queued'::text);

CREATE UNIQUE INDEX jobs_one_waiting ON mail.jobs USING btree (workspace_id, kind, key) NULLS NOT DISTINCT WHERE ((status = 'queued'::text) AND (key <> ''::text));

CREATE INDEX jobs_open_key ON mail.jobs USING btree (kind, workspace_id, key) WHERE (status = ANY (ARRAY['queued'::text, 'running'::text]));

CREATE INDEX jobs_ready ON mail.jobs USING btree (kind, run_after) WHERE (status = 'queued'::text);

CREATE INDEX jobs_running ON mail.jobs USING btree (kind, locked_until) WHERE (status = 'running'::text);

CREATE UNIQUE INDEX sending_domains_domain ON mail.sending_domains USING btree (domain);

CREATE INDEX sending_domains_ws ON mail.sending_domains USING btree (workspace_id);

CREATE UNIQUE INDEX snippets_name ON mail.snippets USING btree (workspace_id, lower(name)) WHERE (archived_at IS NULL);

CREATE INDEX snippets_ws ON mail.snippets USING btree (workspace_id, updated_at DESC);

CREATE INDEX tx_attachments_message ON mail.tx_attachments USING btree (message_id);

CREATE INDEX tx_bodies_at ON mail.tx_bodies USING btree (created_at);

CREATE INDEX webhook_deliveries_created_brin ON mail.webhook_deliveries USING brin (created_at);

CREATE INDEX webhook_deliveries_endpoint ON mail.webhook_deliveries USING btree (endpoint_id, created_at DESC);

CREATE UNIQUE INDEX webhook_deliveries_ref ON mail.webhook_deliveries USING btree (endpoint_id, ref) WHERE (ref IS NOT NULL);

CREATE INDEX webhook_deliveries_ws ON mail.webhook_deliveries USING btree (workspace_id, created_at DESC);

CREATE INDEX webhook_endpoints_key ON mail.webhook_endpoints USING btree (api_key_id) WHERE (api_key_id IS NOT NULL);

CREATE INDEX webhook_endpoints_ws ON mail.webhook_endpoints USING btree (workspace_id, created_at);

CREATE TRIGGER api_keys_revoked AFTER UPDATE OF revoked_at ON mail.api_keys FOR EACH ROW EXECUTE FUNCTION mail.api_keys_revoked();

CREATE TRIGGER email_events_bounce_check AFTER INSERT ON mail.email_events FOR EACH ROW WHEN (((new.kind = 'bounced'::text) AND ((new.data ->> 'bounce'::text) = 'hard'::text))) EXECUTE FUNCTION mail.email_event_bounce_check();

CREATE TRIGGER email_messages_soft_bounces AFTER UPDATE OF bounced ON mail.email_messages FOR EACH ROW WHEN (((new.bounced = 'soft'::text) AND (old.bounced IS DISTINCT FROM 'soft'::text))) EXECUTE FUNCTION mail.email_soft_bounces();

CREATE TRIGGER email_messages_tx_status BEFORE UPDATE OF status ON mail.email_messages FOR EACH ROW WHEN ((new.tx AND (new.status IS DISTINCT FROM old.status))) EXECUTE FUNCTION mail.tx_message_status();

CREATE TRIGGER email_messages_webhooks AFTER UPDATE OF status, first_open_at, first_click_at ON mail.email_messages FOR EACH ROW EXECUTE FUNCTION mail.email_messages_webhooks();

CREATE TRIGGER email_messages_webhooks_new AFTER INSERT ON mail.email_messages FOR EACH ROW WHEN ((new.status = ANY (ARRAY['skipped'::text, 'suppressed'::text, 'failed'::text, 'rejected'::text]))) EXECUTE FUNCTION mail.email_messages_webhooks();

CREATE TRIGGER emails_vars_needed BEFORE INSERT OR UPDATE OF html ON mail.emails FOR EACH ROW EXECUTE FUNCTION mail.emails_vars_needed();

CREATE TRIGGER suppressions_keep_reason BEFORE UPDATE OF reason ON mail.suppressions FOR EACH ROW EXECUTE FUNCTION mail.suppressions_keep_reason();

CREATE TRIGGER suppressions_sticky BEFORE DELETE ON mail.suppressions FOR EACH ROW EXECUTE FUNCTION mail.suppressions_sticky();

CREATE TRIGGER webhook_endpoints_on BEFORE UPDATE OF active ON mail.webhook_endpoints FOR EACH ROW EXECUTE FUNCTION mail.webhook_endpoints_on();

ALTER TABLE ONLY mail.api_keys
    ADD CONSTRAINT api_keys_workspace_id_fkey FOREIGN KEY (workspace_id) REFERENCES public.workspaces(id) ON DELETE CASCADE;

ALTER TABLE ONLY mail.audit_log
    ADD CONSTRAINT audit_log_workspace_id_fkey FOREIGN KEY (workspace_id) REFERENCES public.workspaces(id) ON DELETE CASCADE;

ALTER TABLE ONLY mail.brand_kits
    ADD CONSTRAINT brand_kits_workspace_id_fkey FOREIGN KEY (workspace_id) REFERENCES public.workspaces(id) ON DELETE CASCADE;

ALTER TABLE ONLY mail.design_assets
    ADD CONSTRAINT design_assets_workspace_id_fkey FOREIGN KEY (workspace_id) REFERENCES public.workspaces(id) ON DELETE CASCADE;

ALTER TABLE ONLY mail.email_comments
    ADD CONSTRAINT email_comments_email_id_fkey FOREIGN KEY (email_id) REFERENCES mail.emails(id) ON DELETE CASCADE;

ALTER TABLE ONLY mail.email_comments
    ADD CONSTRAINT email_comments_workspace_id_fkey FOREIGN KEY (workspace_id) REFERENCES public.workspaces(id) ON DELETE CASCADE;

ALTER TABLE ONLY mail.email_events
    ADD CONSTRAINT email_events_message_id_fkey FOREIGN KEY (message_id) REFERENCES mail.email_messages(id) ON DELETE CASCADE;

ALTER TABLE ONLY mail.email_events
    ADD CONSTRAINT email_events_workspace_id_fkey FOREIGN KEY (workspace_id) REFERENCES public.workspaces(id) ON DELETE CASCADE;

ALTER TABLE ONLY mail.email_link_sets
    ADD CONSTRAINT email_link_sets_email_id_fkey FOREIGN KEY (email_id) REFERENCES mail.emails(id) ON DELETE CASCADE;

ALTER TABLE ONLY mail.email_messages
    ADD CONSTRAINT email_messages_email_id_fkey FOREIGN KEY (email_id) REFERENCES mail.emails(id) ON DELETE CASCADE;

ALTER TABLE ONLY mail.email_messages
    ADD CONSTRAINT email_messages_workspace_id_fkey FOREIGN KEY (workspace_id) REFERENCES public.workspaces(id) ON DELETE CASCADE;

ALTER TABLE ONLY mail.email_versions
    ADD CONSTRAINT email_versions_workspace_id_fkey FOREIGN KEY (workspace_id) REFERENCES public.workspaces(id) ON DELETE CASCADE;

ALTER TABLE ONLY mail.emails
    ADD CONSTRAINT emails_workspace_id_fkey FOREIGN KEY (workspace_id) REFERENCES public.workspaces(id) ON DELETE CASCADE;

ALTER TABLE ONLY mail.jobs
    ADD CONSTRAINT jobs_workspace_id_fkey FOREIGN KEY (workspace_id) REFERENCES public.workspaces(id) ON DELETE CASCADE;

ALTER TABLE ONLY mail.send_settings
    ADD CONSTRAINT send_settings_workspace_id_fkey FOREIGN KEY (workspace_id) REFERENCES public.workspaces(id) ON DELETE CASCADE;

ALTER TABLE ONLY mail.sending_domains
    ADD CONSTRAINT sending_domains_workspace_id_fkey FOREIGN KEY (workspace_id) REFERENCES public.workspaces(id) ON DELETE CASCADE;

ALTER TABLE ONLY mail.snippets
    ADD CONSTRAINT snippets_workspace_id_fkey FOREIGN KEY (workspace_id) REFERENCES public.workspaces(id) ON DELETE CASCADE;

ALTER TABLE ONLY mail.suppressions
    ADD CONSTRAINT suppressions_workspace_id_fkey FOREIGN KEY (workspace_id) REFERENCES public.workspaces(id) ON DELETE CASCADE;

ALTER TABLE ONLY mail.tx_attachments
    ADD CONSTRAINT tx_attachments_message_id_fkey FOREIGN KEY (message_id) REFERENCES mail.email_messages(id) ON DELETE CASCADE;

ALTER TABLE ONLY mail.tx_bodies
    ADD CONSTRAINT tx_bodies_message_id_fkey FOREIGN KEY (message_id) REFERENCES mail.email_messages(id) ON DELETE CASCADE;

ALTER TABLE ONLY mail.tx_day
    ADD CONSTRAINT tx_day_workspace_id_fkey FOREIGN KEY (workspace_id) REFERENCES public.workspaces(id) ON DELETE CASCADE;

ALTER TABLE ONLY mail.tx_month
    ADD CONSTRAINT tx_month_workspace_id_fkey FOREIGN KEY (workspace_id) REFERENCES public.workspaces(id) ON DELETE CASCADE;

ALTER TABLE ONLY mail.webhook_deliveries
    ADD CONSTRAINT webhook_deliveries_endpoint_id_fkey FOREIGN KEY (endpoint_id) REFERENCES mail.webhook_endpoints(id) ON DELETE CASCADE;

ALTER TABLE ONLY mail.webhook_deliveries
    ADD CONSTRAINT webhook_deliveries_workspace_id_fkey FOREIGN KEY (workspace_id) REFERENCES public.workspaces(id) ON DELETE CASCADE;

ALTER TABLE ONLY mail.webhook_endpoints
    ADD CONSTRAINT webhook_endpoints_api_key_id_fkey FOREIGN KEY (api_key_id) REFERENCES mail.api_keys(id) ON DELETE CASCADE;

ALTER TABLE ONLY mail.webhook_endpoints
    ADD CONSTRAINT webhook_endpoints_workspace_id_fkey FOREIGN KEY (workspace_id) REFERENCES public.workspaces(id) ON DELETE CASCADE;

ALTER TABLE mail.api_keys ENABLE ROW LEVEL SECURITY;

ALTER TABLE mail.api_rate ENABLE ROW LEVEL SECURITY;

ALTER TABLE mail.api_requests ENABLE ROW LEVEL SECURITY;

ALTER TABLE mail.app_config ENABLE ROW LEVEL SECURITY;

ALTER TABLE mail.audit_log ENABLE ROW LEVEL SECURITY;

ALTER TABLE mail.brand_kits ENABLE ROW LEVEL SECURITY;

ALTER TABLE mail.design_assets ENABLE ROW LEVEL SECURITY;

ALTER TABLE mail.email_comments ENABLE ROW LEVEL SECURITY;

ALTER TABLE mail.email_events ENABLE ROW LEVEL SECURITY;

ALTER TABLE mail.email_link_sets ENABLE ROW LEVEL SECURITY;

ALTER TABLE mail.email_messages ENABLE ROW LEVEL SECURITY;

ALTER TABLE mail.email_versions ENABLE ROW LEVEL SECURITY;

ALTER TABLE mail.emails ENABLE ROW LEVEL SECURITY;

ALTER TABLE mail.jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "members read" ON mail.api_keys FOR SELECT USING ((workspace_id = ANY (( SELECT mail.my_workspaces() AS my_workspaces)::uuid[])));

CREATE POLICY "members read" ON mail.api_requests FOR SELECT USING (mail.is_member(workspace_id));

CREATE POLICY "members read" ON mail.brand_kits FOR SELECT USING ((workspace_id = ANY (( SELECT mail.my_workspaces() AS my_workspaces)::uuid[])));

CREATE POLICY "members read" ON mail.email_events FOR SELECT USING ((workspace_id = ANY (( SELECT mail.my_workspaces() AS my_workspaces)::uuid[])));

CREATE POLICY "members read" ON mail.email_messages FOR SELECT USING ((workspace_id = ANY (( SELECT mail.my_workspaces() AS my_workspaces)::uuid[])));

CREATE POLICY "members read" ON mail.emails FOR SELECT USING ((workspace_id = ANY (( SELECT mail.my_workspaces() AS my_workspaces)::uuid[])));

CREATE POLICY "members read" ON mail.send_settings FOR SELECT USING ((workspace_id = ANY (( SELECT mail.my_workspaces() AS my_workspaces)::uuid[])));

CREATE POLICY "members read" ON mail.sending_domains FOR SELECT USING ((workspace_id = ANY (( SELECT mail.my_workspaces() AS my_workspaces)::uuid[])));

CREATE POLICY "members read" ON mail.snippets FOR SELECT USING (mail.is_member(workspace_id));

CREATE POLICY "members read" ON mail.suppressions FOR SELECT USING ((workspace_id = ANY (( SELECT mail.my_workspaces() AS my_workspaces)::uuid[])));

CREATE POLICY "members read" ON mail.tx_month FOR SELECT USING (mail.is_member(workspace_id));

CREATE POLICY "members read assets" ON mail.design_assets FOR SELECT TO authenticated USING ((workspace_id = ANY (( SELECT mail.my_workspaces() AS my_workspaces)::uuid[])));

CREATE POLICY "members read email comments" ON mail.email_comments FOR SELECT TO authenticated USING (mail.is_member(workspace_id));

CREATE POLICY "members read email versions" ON mail.email_versions FOR SELECT TO authenticated USING ((workspace_id = ANY (( SELECT mail.my_workspaces() AS my_workspaces)::uuid[])));

ALTER TABLE mail.ops_failures ENABLE ROW LEVEL SECURITY;

ALTER TABLE mail.send_settings ENABLE ROW LEVEL SECURITY;

ALTER TABLE mail.sending_domains ENABLE ROW LEVEL SECURITY;

ALTER TABLE mail.snippets ENABLE ROW LEVEL SECURITY;

ALTER TABLE mail.suppressions ENABLE ROW LEVEL SECURITY;

ALTER TABLE mail.tx_attachments ENABLE ROW LEVEL SECURITY;

ALTER TABLE mail.tx_bodies ENABLE ROW LEVEL SECURITY;

ALTER TABLE mail.tx_day ENABLE ROW LEVEL SECURITY;

ALTER TABLE mail.tx_month ENABLE ROW LEVEL SECURITY;

ALTER TABLE mail.webhook_deliveries ENABLE ROW LEVEL SECURITY;

ALTER TABLE mail.webhook_endpoints ENABLE ROW LEVEL SECURITY;

GRANT USAGE ON SCHEMA mail TO authenticated;
GRANT USAGE ON SCHEMA mail TO service_role;

REVOKE ALL ON FUNCTION mail.workspace_domains_remove(p_ws uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.workspace_domains_remove(p_ws uuid) TO service_role;

REVOKE ALL ON FUNCTION mail.api_key_check(p_hash text) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.api_key_check(p_hash text) TO service_role;

REVOKE ALL ON FUNCTION mail.api_keys_revoked() FROM PUBLIC;
GRANT ALL ON FUNCTION mail.api_keys_revoked() TO service_role;

GRANT ALL ON FUNCTION mail.api_rate_plan(p_plan text, OUT per_s integer, OUT burst integer) TO anon;
GRANT ALL ON FUNCTION mail.api_rate_plan(p_plan text, OUT per_s integer, OUT burst integer) TO authenticated;

REVOKE ALL ON FUNCTION mail.api_rate_take(p_ws uuid, p_key uuid, p_n integer) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.api_rate_take(p_ws uuid, p_key uuid, p_n integer) TO service_role;

REVOKE ALL ON FUNCTION mail.api_request_log(p_hash text, p_method text, p_route text, p_status integer, p_ms integer, p_request_id text, p_code text, p_message text) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.api_request_log(p_hash text, p_method text, p_route text, p_status integer, p_ms integer, p_request_id text, p_code text, p_message text) TO service_role;

REVOKE ALL ON FUNCTION mail.api_requests_page(p_ws uuid, p_class text, p_key uuid, p_before timestamp with time zone, p_limit integer) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.api_requests_page(p_ws uuid, p_class text, p_key uuid, p_before timestamp with time zone, p_limit integer) TO authenticated;
GRANT ALL ON FUNCTION mail.api_requests_page(p_ws uuid, p_class text, p_key uuid, p_before timestamp with time zone, p_limit integer) TO service_role;

REVOKE ALL ON FUNCTION mail.api_requests_roll() FROM PUBLIC;
GRANT ALL ON FUNCTION mail.api_requests_roll() TO service_role;

GRANT ALL ON FUNCTION mail.api_scopes() TO anon;
GRANT ALL ON FUNCTION mail.api_scopes() TO authenticated;

REVOKE ALL ON FUNCTION mail.bounces_check(p_ws uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.bounces_check(p_ws uuid) TO service_role;

REVOKE ALL ON FUNCTION mail.brand_kit_design_publish(p_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.brand_kit_design_publish(p_id uuid) TO authenticated;

REVOKE ALL ON FUNCTION mail.claim_job(p_kinds text[], p_worker text, p_lease_s integer, p_limit integer) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.claim_job(p_kinds text[], p_worker text, p_lease_s integer, p_limit integer) TO service_role;

REVOKE ALL ON FUNCTION mail.claim_job_lane(p_kinds text[], p_worker text, p_lease_s integer, p_limit integer, p_max_priority integer) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.claim_job_lane(p_kinds text[], p_worker text, p_lease_s integer, p_limit integer, p_max_priority integer) TO service_role;

REVOKE ALL ON FUNCTION mail.complaints_check(p_ws uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.complaints_check(p_ws uuid) TO service_role;

REVOKE ALL ON FUNCTION mail.create_api_key_v2(p_workspace uuid, p_name text, p_prefix text, p_hash text, p_scopes text[], p_expires timestamp with time zone, p_test boolean, p_domain text) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.create_api_key_v2(p_workspace uuid, p_name text, p_prefix text, p_hash text, p_scopes text[], p_expires timestamp with time zone, p_test boolean, p_domain text) TO authenticated;
GRANT ALL ON FUNCTION mail.create_api_key_v2(p_workspace uuid, p_name text, p_prefix text, p_hash text, p_scopes text[], p_expires timestamp with time zone, p_test boolean, p_domain text) TO service_role;

REVOKE ALL ON FUNCTION mail.design_asset_add(p_ws uuid, p_user uuid, p_path text, p_url text, p_name text, p_type text, p_width integer, p_height integer, p_bytes integer) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.design_asset_add(p_ws uuid, p_user uuid, p_path text, p_url text, p_name text, p_type text, p_width integer, p_height integer, p_bytes integer) TO service_role;

REVOKE ALL ON FUNCTION mail.design_asset_delete(p_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.design_asset_delete(p_id uuid) TO authenticated;

REVOKE ALL ON FUNCTION mail.domain_grace() FROM PUBLIC;
GRANT ALL ON FUNCTION mail.domain_grace() TO service_role;

REVOKE ALL ON FUNCTION mail.domain_waits(p_ws uuid, p_email text, p_tx boolean, p_due timestamp with time zone) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.domain_waits(p_ws uuid, p_email text, p_tx boolean, p_due timestamp with time zone) TO service_role;

REVOKE ALL ON FUNCTION mail.email_block_clean(p_email text) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.email_block_clean(p_email text) TO service_role;

REVOKE ALL ON FUNCTION mail.email_comment_add(p_ws uuid, p_email uuid, p_element text, p_thread uuid, p_body text) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.email_comment_add(p_ws uuid, p_email uuid, p_element text, p_thread uuid, p_body text) TO authenticated;
GRANT ALL ON FUNCTION mail.email_comment_add(p_ws uuid, p_email uuid, p_element text, p_thread uuid, p_body text) TO service_role;

REVOKE ALL ON FUNCTION mail.email_comment_delete(p_ws uuid, p_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.email_comment_delete(p_ws uuid, p_id uuid) TO authenticated;
GRANT ALL ON FUNCTION mail.email_comment_delete(p_ws uuid, p_id uuid) TO service_role;

REVOKE ALL ON FUNCTION mail.email_comment_resolve(p_ws uuid, p_thread uuid, p_resolved boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.email_comment_resolve(p_ws uuid, p_thread uuid, p_resolved boolean) TO authenticated;
GRANT ALL ON FUNCTION mail.email_comment_resolve(p_ws uuid, p_thread uuid, p_resolved boolean) TO service_role;

REVOKE ALL ON FUNCTION mail.email_draft_save(p_ws uuid, p_id uuid, p_name text, p_subject text, p_preheader text, p_doc jsonb, p_rev integer) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.email_draft_save(p_ws uuid, p_id uuid, p_name text, p_subject text, p_preheader text, p_doc jsonb, p_rev integer) TO authenticated;
GRANT ALL ON FUNCTION mail.email_draft_save(p_ws uuid, p_id uuid, p_name text, p_subject text, p_preheader text, p_doc jsonb, p_rev integer) TO service_role;

REVOKE ALL ON FUNCTION mail.email_event_apply(p_event jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.email_event_apply(p_event jsonb) TO service_role;

REVOKE ALL ON FUNCTION mail.email_event_bounce_check() FROM PUBLIC;

REVOKE ALL ON FUNCTION mail.email_guard(p_message uuid, p_now timestamp with time zone) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.email_guard(p_message uuid, p_now timestamp with time zone) TO service_role;

REVOKE ALL ON FUNCTION mail.email_messages_webhooks() FROM PUBLIC;
GRANT ALL ON FUNCTION mail.email_messages_webhooks() TO service_role;

REVOKE ALL ON FUNCTION mail.email_slug_free(p_ws uuid, p_name text) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.email_slug_free(p_ws uuid, p_name text) TO anon;
GRANT ALL ON FUNCTION mail.email_slug_free(p_ws uuid, p_name text) TO authenticated;

GRANT ALL ON FUNCTION mail.email_soft_bounces() TO anon;
GRANT ALL ON FUNCTION mail.email_soft_bounces() TO authenticated;

REVOKE ALL ON FUNCTION mail.email_version_add(p_ws uuid, p_user uuid, p_ref text, p_doc jsonb, p_subject text, p_note text, p_ai boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.email_version_add(p_ws uuid, p_user uuid, p_ref text, p_doc jsonb, p_subject text, p_note text, p_ai boolean) TO service_role;

REVOKE ALL ON FUNCTION mail.email_version_save(p_ws uuid, p_email uuid, p_note text) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.email_version_save(p_ws uuid, p_email uuid, p_note text) TO authenticated;
GRANT ALL ON FUNCTION mail.email_version_save(p_ws uuid, p_email uuid, p_note text) TO service_role;

REVOKE ALL ON FUNCTION mail.emails_vars_needed() FROM PUBLIC;

REVOKE ALL ON FUNCTION mail.enqueue_job(p_workspace uuid, p_kind text, p_key text, p_payload jsonb, p_delay_s integer, p_max_attempts integer) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.enqueue_job(p_workspace uuid, p_kind text, p_key text, p_payload jsonb, p_delay_s integer, p_max_attempts integer) TO service_role;

REVOKE ALL ON FUNCTION mail.enqueue_jobs(p_jobs jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.enqueue_jobs(p_jobs jsonb) TO service_role;

REVOKE ALL ON FUNCTION mail.enqueue_jobs(p_workspace uuid, p_kind text, p_jobs jsonb, p_max_attempts integer) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.enqueue_jobs(p_workspace uuid, p_kind text, p_jobs jsonb, p_max_attempts integer) TO service_role;

REVOKE ALL ON FUNCTION mail.extend_job(p_id uuid, p_worker text, p_lease_s integer) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.extend_job(p_id uuid, p_worker text, p_lease_s integer) TO service_role;

REVOKE ALL ON FUNCTION mail.finish_job(p_id uuid, p_worker text, p_ok boolean, p_error text, p_retry_s integer) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.finish_job(p_id uuid, p_worker text, p_ok boolean, p_error text, p_retry_s integer) TO service_role;

REVOKE ALL ON FUNCTION mail.mfa_ok(ws uuid) FROM PUBLIC;

REVOKE ALL ON FUNCTION mail.is_member(ws uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.is_member(ws uuid) TO authenticated;

REVOKE ALL ON FUNCTION mail.is_member_address(p_ws uuid, p_email text) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.is_member_address(p_ws uuid, p_email text) TO service_role;

REVOKE ALL ON FUNCTION mail.is_owner(ws uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.is_owner(ws uuid) TO authenticated;

REVOKE ALL ON FUNCTION mail.job_key_running(p_ws uuid, p_kind text, p_key text) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.job_key_running(p_ws uuid, p_kind text, p_key text) TO service_role;

REVOKE ALL ON FUNCTION mail.job_key_waiting(p_ws uuid, p_kind text, p_key text) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.job_key_waiting(p_ws uuid, p_kind text, p_key text) TO service_role;

REVOKE ALL ON FUNCTION mail.job_priority(p_kind text, p_payload jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.job_priority(p_kind text, p_payload jsonb) TO service_role;

REVOKE ALL ON FUNCTION mail.local_hour(p_at timestamp with time zone, p_tz text) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.local_hour(p_at timestamp with time zone, p_tz text) TO authenticated;

REVOKE ALL ON FUNCTION mail.my_workspaces() FROM PUBLIC;
GRANT ALL ON FUNCTION mail.my_workspaces() TO authenticated;
GRANT ALL ON FUNCTION mail.my_workspaces() TO service_role;

REVOKE ALL ON FUNCTION mail.ops_due() FROM PUBLIC;
GRANT ALL ON FUNCTION mail.ops_due() TO service_role;

REVOKE ALL ON FUNCTION mail.ops_fail(p_kind text, p_name text, p_code text, p_n integer) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.ops_fail(p_kind text, p_name text, p_code text, p_n integer) TO service_role;

REVOKE ALL ON FUNCTION mail.ops_told(p_rows jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.ops_told(p_rows jsonb) TO service_role;

GRANT ALL ON FUNCTION mail.person_said() TO anon;
GRANT ALL ON FUNCTION mail.person_said() TO authenticated;

REVOKE ALL ON FUNCTION mail.plan_norm(p_plan text) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.plan_norm(p_plan text) TO authenticated;
GRANT ALL ON FUNCTION mail.plan_norm(p_plan text) TO service_role;

REVOKE ALL ON FUNCTION mail.plan_open(p_ws uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.plan_open(p_ws uuid) TO service_role;

REVOKE ALL ON FUNCTION mail.prune_jobs() FROM PUBLIC;
GRANT ALL ON FUNCTION mail.prune_jobs() TO service_role;

REVOKE ALL ON FUNCTION mail.recover_jobs() FROM PUBLIC;
GRANT ALL ON FUNCTION mail.recover_jobs() TO service_role;

REVOKE ALL ON FUNCTION mail.release_job(p_id uuid, p_worker text, p_error text) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.release_job(p_id uuid, p_worker text, p_error text) TO service_role;

REVOKE ALL ON FUNCTION mail.revoke_api_key(p_key uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.revoke_api_key(p_key uuid) TO authenticated;

REVOKE ALL ON FUNCTION mail.send_claim(p_ws uuid, p_limit integer) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.send_claim(p_ws uuid, p_limit integer) TO service_role;

GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE ON TABLE mail.sending_domains TO authenticated;

REVOKE ALL ON FUNCTION mail.send_domain_for(p_ws uuid, p_email text, p_tx boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.send_domain_for(p_ws uuid, p_email text, p_tx boolean) TO service_role;

REVOKE ALL ON FUNCTION mail.send_done(p_id uuid, p_outcome text, p_provider_id text, p_error text, p_delay_s integer) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.send_done(p_id uuid, p_outcome text, p_provider_id text, p_error text, p_delay_s integer) TO service_role;

REVOKE ALL ON FUNCTION mail.send_done_many(p_rows jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.send_done_many(p_rows jsonb) TO service_role;

REVOKE ALL ON FUNCTION mail.send_health_check(p_ws uuid, p_tx boolean, p_kind text) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.send_health_check(p_ws uuid, p_tx boolean, p_kind text) TO service_role;

GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE ON TABLE mail.send_settings TO authenticated;

REVOKE ALL ON FUNCTION mail.send_settings_of(p_ws uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.send_settings_of(p_ws uuid) TO service_role;

REVOKE ALL ON FUNCTION mail.send_settings_save(p_ws uuid, p_values jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.send_settings_save(p_ws uuid, p_values jsonb) TO authenticated;

REVOKE ALL ON FUNCTION mail.sending_domain_add(p_ws uuid, p_domain text) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.sending_domain_add(p_ws uuid, p_domain text) TO authenticated;

REVOKE ALL ON FUNCTION mail.sending_domain_check_now(p_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.sending_domain_check_now(p_id uuid) TO authenticated;

REVOKE ALL ON FUNCTION mail.sending_domain_load(p_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.sending_domain_load(p_id uuid) TO service_role;

REVOKE ALL ON FUNCTION mail.sending_domain_remove(p_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.sending_domain_remove(p_id uuid) TO authenticated;

REVOKE ALL ON FUNCTION mail.sending_domain_ses_update(p_id uuid, p_records jsonb, p_status text, p_mail_from text, p_error text, p_tx boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.sending_domain_ses_update(p_id uuid, p_records jsonb, p_status text, p_mail_from text, p_error text, p_tx boolean) TO service_role;

REVOKE ALL ON FUNCTION mail.sending_domain_settle(p_id uuid, p_status text, p_tx boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.sending_domain_settle(p_id uuid, p_status text, p_tx boolean) TO service_role;

REVOKE ALL ON FUNCTION mail.sending_domain_update(p_id uuid, p_provider_id text, p_records jsonb, p_status text, p_error text, p_tx boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.sending_domain_update(p_id uuid, p_provider_id text, p_records jsonb, p_status text, p_error text, p_tx boolean) TO service_role;

REVOKE ALL ON FUNCTION mail.sending_domains_overview(p_ws uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.sending_domains_overview(p_ws uuid) TO authenticated;
GRANT ALL ON FUNCTION mail.sending_domains_overview(p_ws uuid) TO service_role;

REVOKE ALL ON FUNCTION mail.sending_note_info(p_ws uuid, p_payload jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.sending_note_info(p_ws uuid, p_payload jsonb) TO service_role;

REVOKE ALL ON FUNCTION mail.snippets_for(p_ws uuid, p_ids uuid[]) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.snippets_for(p_ws uuid, p_ids uuid[]) TO service_role;

REVOKE ALL ON FUNCTION mail.suppress(p_ws uuid, p_source text, p_rows jsonb, p_import uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.suppress(p_ws uuid, p_source text, p_rows jsonb, p_import uuid) TO service_role;

REVOKE ALL ON FUNCTION mail.suppressions_add(p_ws uuid, p_emails text[]) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.suppressions_add(p_ws uuid, p_emails text[]) TO authenticated;
GRANT ALL ON FUNCTION mail.suppressions_add(p_ws uuid, p_emails text[]) TO service_role;

GRANT ALL ON FUNCTION mail.suppressions_keep_reason() TO anon;
GRANT ALL ON FUNCTION mail.suppressions_keep_reason() TO authenticated;

REVOKE ALL ON FUNCTION mail.suppressions_remove(p_ws uuid, p_email text) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.suppressions_remove(p_ws uuid, p_email text) TO authenticated;
GRANT ALL ON FUNCTION mail.suppressions_remove(p_ws uuid, p_email text) TO service_role;

GRANT ALL ON FUNCTION mail.suppressions_sticky() TO anon;
GRANT ALL ON FUNCTION mail.suppressions_sticky() TO authenticated;


REVOKE ALL ON FUNCTION mail.test_sender() FROM PUBLIC;
GRANT ALL ON FUNCTION mail.test_sender() TO service_role;

REVOKE ALL ON FUNCTION mail.transactional_cancel(p_ws uuid, p_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.transactional_cancel(p_ws uuid, p_id uuid) TO service_role;

REVOKE ALL ON FUNCTION mail.transactional_daily() FROM PUBLIC;
GRANT ALL ON FUNCTION mail.transactional_daily() TO service_role;

REVOKE ALL ON FUNCTION mail.transactional_overview(p_ws uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.transactional_overview(p_ws uuid) TO authenticated;
GRANT ALL ON FUNCTION mail.transactional_overview(p_ws uuid) TO service_role;

REVOKE ALL ON FUNCTION mail.transactional_own(p_ws uuid, p_ref text) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.transactional_own(p_ws uuid, p_ref text) TO service_role;

REVOKE ALL ON FUNCTION mail.transactional_resume(p_ws uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.transactional_resume(p_ws uuid) TO authenticated;
GRANT ALL ON FUNCTION mail.transactional_resume(p_ws uuid) TO service_role;

REVOKE ALL ON FUNCTION mail.transactional_sample_save(p_ws uuid, p_id uuid, p_sample jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.transactional_sample_save(p_ws uuid, p_id uuid, p_sample jsonb) TO authenticated;
GRANT ALL ON FUNCTION mail.transactional_sample_save(p_ws uuid, p_id uuid, p_sample jsonb) TO service_role;

REVOKE ALL ON FUNCTION mail.transactional_send_v2(p_ws uuid, p_email uuid, p_to text, p_data jsonb, p_key text, p_build jsonb, p_opts jsonb, p_files jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.transactional_send_v2(p_ws uuid, p_email uuid, p_to text, p_data jsonb, p_key text, p_build jsonb, p_opts jsonb, p_files jsonb) TO service_role;

REVOKE ALL ON FUNCTION mail.transactional_settings(p_ws uuid, p_id uuid, p_values jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.transactional_settings(p_ws uuid, p_id uuid, p_values jsonb) TO authenticated;
GRANT ALL ON FUNCTION mail.transactional_settings(p_ws uuid, p_id uuid, p_values jsonb) TO service_role;

REVOKE ALL ON FUNCTION mail.transactional_update(p_ws uuid, p_id uuid, p_name text, p_slug text, p_archive boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.transactional_update(p_ws uuid, p_id uuid, p_name text, p_slug text, p_archive boolean) TO authenticated;
GRANT ALL ON FUNCTION mail.transactional_update(p_ws uuid, p_id uuid, p_name text, p_slug text, p_archive boolean) TO service_role;

REVOKE ALL ON FUNCTION mail.transactional_usage(p_ws uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.transactional_usage(p_ws uuid) TO authenticated;
GRANT ALL ON FUNCTION mail.transactional_usage(p_ws uuid) TO service_role;

REVOKE ALL ON FUNCTION mail.tx_day_cap(p_started timestamp with time zone, p_now timestamp with time zone) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.tx_day_cap(p_started timestamp with time zone, p_now timestamp with time zone) TO service_role;

GRANT ALL ON FUNCTION mail.tx_day_limit(p_started timestamp with time zone, p_own boolean) TO anon;
GRANT ALL ON FUNCTION mail.tx_day_limit(p_started timestamp with time zone, p_own boolean) TO authenticated;

REVOKE ALL ON FUNCTION mail.tx_masked(p_data jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.tx_masked(p_data jsonb) TO service_role;

REVOKE ALL ON FUNCTION mail.tx_message_status() FROM PUBLIC;
GRANT ALL ON FUNCTION mail.tx_message_status() TO service_role;

REVOKE ALL ON FUNCTION mail.tx_month_cap(p_plan text) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.tx_month_cap(p_plan text) TO service_role;

REVOKE ALL ON FUNCTION mail.tx_optional(p_extra jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.tx_optional(p_extra jsonb) TO authenticated;
GRANT ALL ON FUNCTION mail.tx_optional(p_extra jsonb) TO service_role;

REVOKE ALL ON FUNCTION mail.tx_reply(p_message uuid, p_ref text, p_reply jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.tx_reply(p_message uuid, p_ref text, p_reply jsonb) TO service_role;

REVOKE ALL ON FUNCTION mail.tx_sender_state(p_ws uuid, p_from text, p_marketing boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.tx_sender_state(p_ws uuid, p_from text, p_marketing boolean) TO service_role;

REVOKE ALL ON FUNCTION mail.webhook_delete(p_ws uuid, p_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.webhook_delete(p_ws uuid, p_id uuid) TO service_role;

REVOKE ALL ON FUNCTION mail.webhook_deliveries_list(p_ws uuid, p_endpoint uuid, p_limit integer) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.webhook_deliveries_list(p_ws uuid, p_endpoint uuid, p_limit integer) TO service_role;

REVOKE ALL ON FUNCTION mail.webhook_done(p_id uuid, p_status text, p_code integer, p_error text) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.webhook_done(p_id uuid, p_status text, p_code integer, p_error text) TO service_role;

REVOKE ALL ON FUNCTION mail.webhook_done(p_id uuid, p_status text, p_code integer, p_error text, p_head text, p_next_s integer) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.webhook_done(p_id uuid, p_status text, p_code integer, p_error text, p_head text, p_next_s integer) TO service_role;

REVOKE ALL ON FUNCTION mail.webhook_emit(p_ws uuid, p_event text, p_ref text, p_data jsonb, p_tx boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.webhook_emit(p_ws uuid, p_event text, p_ref text, p_data jsonb, p_tx boolean) TO service_role;

REVOKE ALL ON FUNCTION mail.webhook_endpoints_on() FROM PUBLIC;
GRANT ALL ON FUNCTION mail.webhook_endpoints_on() TO service_role;

REVOKE ALL ON FUNCTION mail.webhook_freeze(p_id uuid, p_body jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.webhook_freeze(p_id uuid, p_body jsonb) TO service_role;

GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE ON TABLE mail.email_messages TO authenticated;

GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE ON TABLE mail.emails TO authenticated;

REVOKE ALL ON FUNCTION mail.webhook_message_data(m mail.email_messages, e mail.emails) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.webhook_message_data(m mail.email_messages, e mail.emails) TO service_role;

REVOKE ALL ON FUNCTION mail.webhook_off_info(p_endpoint uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.webhook_off_info(p_endpoint uuid) TO service_role;

REVOKE ALL ON FUNCTION mail.webhook_resend(p_ws uuid, p_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.webhook_resend(p_ws uuid, p_id uuid) TO service_role;

REVOKE ALL ON FUNCTION mail.webhook_save(p_ws uuid, p_id uuid, p_host text, p_sealed text, p_hint text, p_events text[], p_description text, p_active boolean, p_by uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.webhook_save(p_ws uuid, p_id uuid, p_host text, p_sealed text, p_hint text, p_events text[], p_description text, p_active boolean, p_by uuid) TO service_role;

REVOKE ALL ON FUNCTION mail.webhook_sealed(p_ws uuid, p_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.webhook_sealed(p_ws uuid, p_id uuid) TO service_role;

REVOKE ALL ON FUNCTION mail.webhook_take(p_id uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.webhook_take(p_id uuid) TO service_role;

REVOKE ALL ON FUNCTION mail.webhook_test_add(p_ws uuid, p_endpoint uuid, p_event text, p_body jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.webhook_test_add(p_ws uuid, p_endpoint uuid, p_event text, p_body jsonb) TO service_role;

REVOKE ALL ON FUNCTION mail.webhook_wanted(p_ws uuid, p_event text) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.webhook_wanted(p_ws uuid, p_event text) TO service_role;

REVOKE ALL ON FUNCTION mail.webhooks_list(p_ws uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.webhooks_list(p_ws uuid) TO service_role;

REVOKE ALL ON FUNCTION mail.workspace_plan(p_ws uuid) FROM PUBLIC;
GRANT ALL ON FUNCTION mail.workspace_plan(p_ws uuid) TO service_role;

GRANT SELECT(id) ON TABLE mail.api_keys TO authenticated;

GRANT SELECT(workspace_id) ON TABLE mail.api_keys TO authenticated;

GRANT SELECT(name) ON TABLE mail.api_keys TO authenticated;

GRANT SELECT(prefix) ON TABLE mail.api_keys TO authenticated;

GRANT SELECT(created_by) ON TABLE mail.api_keys TO authenticated;

GRANT SELECT(created_at) ON TABLE mail.api_keys TO authenticated;

GRANT SELECT(last_used_at) ON TABLE mail.api_keys TO authenticated;

GRANT SELECT(revoked_at) ON TABLE mail.api_keys TO authenticated;

GRANT SELECT(scopes) ON TABLE mail.api_keys TO authenticated;

GRANT SELECT(expires_at) ON TABLE mail.api_keys TO authenticated;

GRANT SELECT(test) ON TABLE mail.api_keys TO authenticated;

GRANT SELECT(from_domain) ON TABLE mail.api_keys TO authenticated;

GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE ON TABLE mail.api_requests TO authenticated;

GRANT ALL ON SEQUENCE mail.api_requests_id_seq TO anon;
GRANT ALL ON SEQUENCE mail.api_requests_id_seq TO authenticated;

GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE ON TABLE mail.audit_log TO authenticated;

GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE ON TABLE mail.brand_kits TO authenticated;

GRANT ALL ON TABLE mail.design_assets TO anon;
GRANT ALL ON TABLE mail.design_assets TO authenticated;

GRANT ALL ON TABLE mail.email_comments TO anon;
GRANT ALL ON TABLE mail.email_comments TO authenticated;

GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE ON TABLE mail.email_events TO authenticated;

GRANT ALL ON SEQUENCE mail.email_events_id_seq TO anon;
GRANT ALL ON SEQUENCE mail.email_events_id_seq TO authenticated;

GRANT ALL ON TABLE mail.email_versions TO anon;
GRANT ALL ON TABLE mail.email_versions TO authenticated;

GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE ON TABLE mail.snippets TO authenticated;

GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE ON TABLE mail.suppressions TO authenticated;

GRANT ALL ON SEQUENCE mail.tx_attachments_id_seq TO anon;
GRANT ALL ON SEQUENCE mail.tx_attachments_id_seq TO authenticated;

GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE ON TABLE mail.tx_month TO authenticated;

GRANT ALL ON TABLE mail.workspace_members TO anon;
GRANT ALL ON TABLE mail.workspace_members TO authenticated;




-- The workspace's name, for an email's head when its styles have no logo.
create function mail.workspace_name(p_ws uuid) returns text
language sql stable security definer set search_path = mail, public as $$
  select name from public.workspaces where id = p_ws;
$$;

create function mail.member_role(p_ws uuid, p_user uuid) returns text
language sql stable security definer set search_path = mail, public as $$
  select role from mail.workspace_members where workspace_id = p_ws and user_id = p_user;
$$;

-- The workspace's people, for who wrote a comment or made a key. Members only.
create function mail.workspace_people(p_ws uuid) returns jsonb
language sql stable security definer set search_path = mail, public as $$
  select case when mail.is_member(p_ws) then coalesce((
    select jsonb_agg(jsonb_build_object('id', m.user_id, 'email', u.email, 'role', m.role) order by u.email)
    from mail.workspace_members m join auth.users u on u.id = m.user_id where m.workspace_id = p_ws), '[]'::jsonb) end;
$$;

-- Saves a draft of the workspace's email styles, unless someone saved since p_rev.
create function mail.brand_kit_design_save(p_user uuid, p_id uuid, p_design jsonb, p_rev int) returns int
language plpgsql security definer set search_path = mail, public as $$
declare
  k mail.brand_kits%rowtype;
begin
  select * into k from mail.brand_kits where id = p_id for update;
  if k.id is null or not exists (select 1 from mail.workspace_members where workspace_id = k.workspace_id and user_id = p_user) then
    raise exception 'Design system not found';
  end if;
  if k.design_rev <> p_rev then
    raise exception 'Changed elsewhere';
  end if;
  update mail.brand_kits set design = p_design, design_rev = design_rev + 1, updated_at = now() where id = p_id;
  return k.design_rev + 1;
end;
$$;

-- Every workspace starts with its email styles and its sending settings.
create function mail.workspace_start() returns trigger
language plpgsql security definer set search_path = mail, public as $$
begin
  insert into mail.brand_kits (workspace_id, name) values (new.id, left(coalesce(nullif(btrim(new.name), ''), 'My workspace'), 60));
  insert into mail.send_settings (workspace_id) values (new.id) on conflict do nothing;
  return new;
end;
$$;
create trigger mail_start after insert on public.workspaces for each row execute function mail.workspace_start();
insert into mail.brand_kits (workspace_id, name) select id, left(coalesce(nullif(btrim(name), ''), 'My workspace'), 60) from public.workspaces;
insert into mail.send_settings (workspace_id) select id from public.workspaces on conflict do nothing;

-- What the worker runs every minute (worker/index.ts): scheduled emails that are due, domains to look at again, and the
-- clean-up. One worker at a time. A step that fails is counted for the failure email and doesn't stop the others.
create function mail.run_step(p_name text, p_sql text) returns void
language plpgsql security definer set search_path = mail, public as $$
begin
  execute p_sql;
exception when query_canceled or others then
  raise warning 'step % failed: % (%)', p_name, sqlerrm, sqlstate;
  perform ops_fail('step', p_name, sqlstate);
end;
$$;

create function mail.sends_due() returns int
language plpgsql security definer set search_path = mail, public as $$
declare
  r record;
  n int := 0;
begin
  for r in
    select distinct x.workspace_id from email_messages x
    join send_settings s on s.workspace_id = x.workspace_id and not s.tx_paused
    where x.status = 'queued' and x.send_after <= now()
    limit 500
  loop
    perform enqueue_job(r.workspace_id, 'send', r.workspace_id::text, '{}'::jsonb, 0, 3);
    n := n + 1;
  end loop;
  update email_messages set status = 'unknown', error = 'The worker stopped mid-send; not sent again in case it went out'
  where status = 'sending' and claimed_at < now() - interval '10 minutes';
  return n;
end;
$$;

create function mail.domain_checks_due() returns int
language plpgsql security definer set search_path = mail, public as $$
declare
  r record;
  n int := 0;
begin
  for r in
    select id, workspace_id from sending_domains
    where (status <> 'verified' and created_at > now() - interval '3 days' and coalesce(checked_at, created_at) < now() - interval '10 minutes')
       or (status <> 'verified' and created_at <= now() - interval '3 days' and coalesce(checked_at, created_at) < now() - interval '1 hour')
       or (status = 'verified' and coalesce(checked_at, created_at) < now() - interval '1 day')
       or (failing_since is not null and coalesce(checked_at, created_at) < now() - interval '1 hour')
    order by checked_at nulls first
    limit 200
  loop
    perform enqueue_job(r.workspace_id, 'domain_check', r.id::text, jsonb_build_object('domain_id', r.id), 0, 5);
    n := n + 1;
  end loop;
  return n;
end;
$$;

create function mail.minute_tick() returns void
language plpgsql security definer set search_path = mail, public as $$
declare
  minute int := extract(minute from now())::int;
begin
  if not pg_try_advisory_xact_lock(hashtext('mail.minute_tick')) then return; end if;
  perform run_step('sends_due', 'select mail.sends_due()');
  if minute % 5 = 0 then perform run_step('domain_checks_due', 'select mail.domain_checks_due()'); end if;
  if minute = 7 then perform run_step('prune_jobs', 'select mail.prune_jobs()'); end if;
  if minute = 23 then
    perform run_step('api_requests', 'select mail.api_requests_roll()');
    perform run_step('api_requests_prune', $q$delete from mail.api_requests where created_at < now() - interval '30 days'$q$);
    perform run_step('webhook_prune', $q$delete from mail.webhook_deliveries where ctid = any (array(select ctid from mail.webhook_deliveries where created_at < now() - interval '30 days' limit 50000))$q$);
  end if;
end;
$$;

-- What a person does with an email: open it, follow a link, unsubscribe. Called by /o, /c and /u with a signed link.
create function mail.email_open(p_message uuid, p_bot boolean default false) returns boolean
language plpgsql security definer set search_path = mail as $$
declare
  m email_messages;
  bot boolean := coalesce(p_bot, false);
begin
  update email_messages set
    first_open_at = coalesce(first_open_at, now()),
    bot_open = case when first_open_at is null then bot else false end
  where id = p_message and sent_at is not null and (first_open_at is null or (bot_open and not bot))
  returning * into m;
  if m.id is null then return false; end if;
  insert into email_events (workspace_id, message_id, kind, data) values (m.workspace_id, m.id, 'opened', jsonb_build_object('bot', bot));
  return true;
end;
$$;

-- The address a link goes to. A click counts once, and not when a scanner made it: right after sending, or many at once.
create function mail.email_click(p_message uuid, p_link integer, p_human boolean, p_data jsonb default '{}') returns text
language plpgsql security definer set search_path = mail as $$
declare
  m email_messages;
  url text;
  human boolean := p_human;
begin
  select * into m from email_messages where id = p_message;
  if m.id is null then return null; end if;
  -- The links this message went out with, so an edit since then can't change where it leads.
  select (coalesce((select s.links from email_link_sets s where s.email_id = m.email_id and s.id = m.link_set), e.links))[p_link + 1] into url
  from emails e where e.id = m.email_id;
  if url is null then return null; end if;
  if m.sent_at is null or m.sent_at > now() - interval '10 seconds'
     or (select count(*) from email_events where message_id = m.id and kind = 'clicked' and at > now() - interval '5 seconds') >= 2 then
    human := false;
  end if;
  insert into email_events (workspace_id, message_id, kind, data)
  values (m.workspace_id, m.id, 'clicked', coalesce(p_data, '{}') || jsonb_build_object('link', p_link, 'human', human));
  if human and m.first_click_at is null then update email_messages set first_click_at = now() where id = m.id; end if;
  return url;
end;
$$;

create function mail.email_unsubscribe_info(p_message uuid) returns jsonb
language sql stable security definer set search_path = mail as $$
  select jsonb_build_object('from', coalesce(e.from_name, s.from_name), 'done', exists (
    select 1 from suppressions x where x.workspace_id = m.workspace_id and x.email_clean = lower(m.to_email) and x.reason = 'unsubscribed'))
  from email_messages m join emails e on e.id = m.email_id left join send_settings s on s.workspace_id = m.workspace_id
  where m.id = p_message;
$$;

create function mail.email_unsubscribe(p_message uuid) returns boolean
language plpgsql security definer set search_path = mail as $$
declare
  m email_messages;
begin
  select * into m from email_messages where id = p_message;
  if m.id is null then return false; end if;
  insert into email_events (workspace_id, message_id, kind, data) values (m.workspace_id, m.id, 'unsubscribed', jsonb_build_object('test', m.test));
  -- A test changes no one.
  if not m.test then
    perform suppress(m.workspace_id, 'unsubscribe', jsonb_build_array(jsonb_build_object('email_clean', lower(m.to_email), 'reason', 'unsubscribed')));
  end if;
  return true;
end;
$$;

insert into mail.app_config (key, value) values ('test_sender', '') on conflict (key) do nothing;

-- Pictures in emails: anyone can open one, since mail apps do.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('assets', 'assets', true, 5242880, '{image/jpeg,image/png,image/gif,image/webp}')
on conflict (id) do nothing;

-- Nothing for people who aren't signed in, and no direct writes for people who are.
revoke all on all tables in schema mail from anon;
revoke all on all functions in schema mail from anon, public;
revoke insert, update, delete, truncate, references, trigger on all tables in schema mail from authenticated;
revoke all on mail.workspace_members from authenticated;
grant execute on function mail.workspace_people(uuid) to authenticated;
grant all on all tables in schema mail to service_role;
grant all on all sequences in schema mail to service_role;
grant execute on all functions in schema mail to service_role;

set check_function_bodies = true;
notify pgrst, 'reload schema';

-- A new email, blank or from a template. Its ID comes from its name.
create function mail.transactional_new(p_ws uuid, p_name text, p_subject text default '', p_preheader text default '', p_doc jsonb default null) returns jsonb
language plpgsql security definer set search_path to 'mail', 'extensions' as $$
declare
  n text := left(coalesce(nullif(btrim(p_name), ''), 'Untitled email'), 200);
  base text;
  sl text;
  i int := 1;
  eid uuid;
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  if p_doc is not null and jsonb_typeof(p_doc) <> 'object' then raise exception 'The email is not valid'; end if;
  if (select count(*) from emails where workspace_id = p_ws and kind = 'transactional' and slug is not null and status <> 'archived') >= 200 then raise exception 'Up to 200 emails'; end if;
  base := left(trim(both '-' from regexp_replace(lower(n), '[^a-z0-9]+', '-', 'g')), 50);
  if base = '' then base := 'email'; end if;
  sl := base;
  while exists (select 1 from emails where workspace_id = p_ws and kind = 'transactional' and status <> 'archived' and slug = sl) loop
    i := i + 1;
    sl := base || '-' || i;
  end loop;
  insert into emails (workspace_id, name, kind, subject, preheader, html, text, doc, status, marketing, slug, created_by, updated_by)
  values (p_ws, n, 'transactional', left(coalesce(nullif(btrim(p_subject), ''), n), 300), left(coalesce(p_preheader, ''), 300), '', '', p_doc, 'draft', false, sl, auth.uid(), auth.uid())
  returning id into eid;
  return jsonb_build_object('id', eid, 'slug', sl);
end $$;
revoke all on function mail.transactional_new(uuid, text, text, text, jsonb) from public;
grant execute on function mail.transactional_new(uuid, text, text, text, jsonb) to authenticated;
