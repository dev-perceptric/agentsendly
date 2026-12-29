-- AgentSendly's database: people, workspaces and sign-in, from nothing: tables, rules, functions and the storage buckets. Run it once on an empty
-- Supabase project (as postgres). Later changes go in their own numbered files after this one.
--
-- The app reads and writes these with the service role on the server, so anon and signed-in people get no table access.
-- The row rules below still hold if access is ever given back. Email sending is in 002_mail.sql.

create extension if not exists pgcrypto;
grant usage on schema public to authenticated, service_role, supabase_auth_admin;

-- Tables made later start closed too.
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
do $$
begin
  if pg_has_role(current_user, 'supabase_admin', 'member') then
    execute 'alter default privileges for role supabase_admin in schema public revoke all on tables from anon, authenticated';
    execute 'alter default privileges for role supabase_admin in schema public revoke all on sequences from anon, authenticated';
  end if;
exception when undefined_object then null;
end $$;

set check_function_bodies = false;

CREATE FUNCTION public.audit_events_guard() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
begin
  if tg_op = 'UPDATE' then
    if old.actor_id is not null and new.actor_id is null and (to_jsonb(new) - 'actor_id') = (to_jsonb(old) - 'actor_id') then
      return new;
    end if;
    raise exception 'audit events can''t be changed';
  end if;
  if old.created_at < now() - interval '365 days'
     or (old.workspace_id is not null and not exists (select 1 from public.workspaces w where w.id = old.workspace_id)) then
    return old;
  end if;
  raise exception 'audit events are kept for 365 days';
end $$;

CREATE FUNCTION public.auth_attempt_decision(p_user uuid, p_kind text, p_valid boolean) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
declare
  wrong int;
begin
  select count(*) into wrong from public.auth_failures
  where user_id = p_user and kind = p_kind and at > now() - interval '15 minutes';
  if wrong >= 5 then
    return jsonb_build_object(
      'decision', 'reject',
      'message', case when p_kind = 'mfa' then 'Too many wrong codes. Try again in 15 minutes.' else 'Too many wrong tries. Try again in 15 minutes, or reset your password.' end,
      'should_logout_user', false
    );
  end if;
  if p_valid then
    delete from public.auth_failures where user_id = p_user and kind = p_kind;
  else
    insert into public.auth_failures (user_id, kind) values (p_user, p_kind);
    delete from public.auth_failures where at < now() - interval '1 day';
  end if;
  return jsonb_build_object('decision', 'continue');
end $$;

CREATE TABLE public.jobs (
    id bigint NOT NULL,
    kind text NOT NULL,
    payload jsonb DEFAULT '{}'::jsonb NOT NULL,
    run_after timestamp with time zone DEFAULT now() NOT NULL,
    attempts integer DEFAULT 0 NOT NULL,
    max_attempts integer DEFAULT 6 NOT NULL,
    locked_at timestamp with time zone,
    locked_by text,
    done_at timestamp with time zone,
    last_error text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE FUNCTION public.claim_export_jobs(worker text, n integer) RETURNS SETOF public.jobs
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  update public.jobs set locked_at = now(), locked_by = worker, attempts = attempts + 1
  where id in (
    select id from public.jobs
    where done_at is null and run_after <= now() and attempts < max_attempts and kind = 'data_export'
      and (locked_at is null or locked_at < now() - interval '10 minutes')
    order by run_after
    limit n
    for update skip locked
  )
  returning *
$$;

CREATE FUNCTION public.claim_jobs(worker text, n integer) RETURNS SETOF public.jobs
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  update public.jobs set locked_at = now(), locked_by = worker, attempts = attempts + 1
  where id in (
    select id from public.jobs
    where done_at is null and run_after <= now() and attempts < max_attempts and kind <> 'data_export'
      and (locked_at is null or locked_at < now() - interval '10 minutes')
    order by run_after
    limit n
    for update skip locked
  )
  returning *
$$;

CREATE FUNCTION public.end_turn(job_name text, worker text) RETURNS void
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  update public.upkeep_runs set busy_until = null where name = job_name and ran_by = worker
$$;

CREATE FUNCTION public.hook_mfa_verification_attempt(event jsonb) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
begin
  return public.auth_attempt_decision((event ->> 'user_id')::uuid, 'mfa', coalesce((event ->> 'valid')::boolean, false));
end $$;

CREATE FUNCTION public.hook_password_verification_attempt(event jsonb) RETURNS jsonb
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
begin
  return public.auth_attempt_decision((event ->> 'user_id')::uuid, 'password', coalesce((event ->> 'valid')::boolean, false));
end $$;

CREATE FUNCTION public.is_member(ws uuid) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  select exists (select 1 from public.members where workspace_id = ws and user_id = auth.uid())
$$;

CREATE FUNCTION public.keep_locks(ids bigint[], worker text) RETURNS void
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  update public.jobs set locked_at = now() where id = any(ids) and locked_by = worker and done_at is null and locked_at is not null
$$;

CREATE FUNCTION public.last_seen(p_user uuid) RETURNS timestamp with time zone
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$
  select max(coalesce(s.refreshed_at::timestamptz, s.updated_at, s.created_at)) from auth.sessions s where s.user_id = p_user;
$$;

CREATE FUNCTION public.prune_limits() RETURNS void
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  delete from public.rate_counts where window_start < now() - interval '2 days';
  delete from public.oauth_clients c
  where c.created_at < now() - interval '7 days'
    and not exists (select 1 from public.oauth_grants g where g.client_id = c.id)
    and not exists (select 1 from public.oauth_codes k where k.client_id = c.id and k.expires_at > now());
  delete from public.oauth_codes where expires_at < now() - interval '1 day';
$$;

CREATE FUNCTION public.record_error(fp text, msg text, trace text, at_route text, at_machine text, mail boolean) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
begin
  insert into public.app_errors as e (fingerprint, message, stack, route, machine)
  values (fp, msg, trace, at_route, at_machine)
  on conflict (fingerprint) do update set
    count = e.count + 1,
    last_seen = now(),
    message = excluded.message,
    stack = excluded.stack,
    route = excluded.route,
    machine = excluded.machine;
  if not mail then
    return false;
  end if;
  update public.app_errors set emailed_at = now()
  where fingerprint = fp and (emailed_at is null or emailed_at < now() - interval '1 hour');
  return found;
end
$$;

CREATE FUNCTION public.release_backup_code(p_user uuid, p_attempt uuid) RETURNS void
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  update public.mfa_backup_codes set used_at = null, used_by = null where user_id = p_user and used_by = p_attempt;
$$;

CREATE FUNCTION public.replace_backup_codes(p_user uuid, p_hashes text[]) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
begin
  if coalesce(array_length(p_hashes, 1), 0) not between 1 and 20 then
    raise exception 'between 1 and 20 backup codes';
  end if;
  delete from public.mfa_backup_codes where user_id = p_user;
  insert into public.mfa_backup_codes (user_id, code_hash) select p_user, h from unnest(p_hashes) as h;
end $$;

CREATE FUNCTION public.revoke_user_sessions(p_user uuid) RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public', 'auth'
    AS $$
declare
  n int;
begin
  delete from auth.refresh_tokens where user_id = p_user::text;
  delete from auth.sessions where user_id = p_user;
  get diagnostics n = row_count;
  return n;
end;
$$;

CREATE FUNCTION public.take_rate(p_bucket text, p_window_s integer, p_max integer, p_n integer DEFAULT 1) RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
declare
  w timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_s) * p_window_s);
  c int;
begin
  insert into public.rate_counts as r (bucket, window_start, count)
  values (p_bucket, w, greatest(p_n, 1))
  on conflict (bucket, window_start) do update set count = r.count + excluded.count
  returning r.count into c;
  if c <= p_max then
    return 0;
  end if;
  return greatest(1, ceil(extract(epoch from (w + make_interval(secs => p_window_s) - now())))::int);
end $$;

CREATE FUNCTION public.take_turn(job_name text, every_s integer, lease_s integer, worker text) RETURNS boolean
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  with won as (
    insert into public.upkeep_runs as u (name, ran_at, ran_by, busy_until)
    values (job_name, now(), worker, now() + make_interval(secs => lease_s))
    on conflict (name) do update set ran_at = now(), ran_by = excluded.ran_by, busy_until = excluded.busy_until
    where u.ran_at <= now() - make_interval(secs => every_s) and (u.busy_until is null or u.busy_until < now())
    returning 1
  )
  select exists (select 1 from won)
$$;

CREATE FUNCTION public.use_backup_code(p_user uuid, p_hash text, p_attempt uuid) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
declare n int;
begin
  update public.mfa_backup_codes set used_at = now(), used_by = p_attempt
  where user_id = p_user and code_hash = p_hash and used_at is null;
  get diagnostics n = row_count;
  if n > 0 then
    return true;
  end if;
  return exists (select 1 from public.mfa_backup_codes where user_id = p_user and code_hash = p_hash and used_by = p_attempt);
end $$;

CREATE TABLE public.app_errors (
    fingerprint text NOT NULL,
    message text NOT NULL,
    stack text,
    route text,
    machine text,
    count bigint DEFAULT 1 NOT NULL,
    first_seen timestamp with time zone DEFAULT now() NOT NULL,
    last_seen timestamp with time zone DEFAULT now() NOT NULL,
    emailed_at timestamp with time zone
);

CREATE TABLE public.audit_events (
    id bigint NOT NULL,
    workspace_id uuid,
    actor_id uuid,
    actor_kind text NOT NULL,
    actor_label text,
    action text NOT NULL,
    target_type text,
    target_id text,
    target_label text,
    meta jsonb DEFAULT '{}'::jsonb NOT NULL,
    ip_hash text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT audit_events_action_check CHECK ((action ~ '^[a-z_]+\.[a-z_]+$'::text)),
    CONSTRAINT audit_events_actor_kind_check CHECK ((actor_kind = ANY (ARRAY['user'::text, 'api'::text, 'app'::text, 'system'::text]))),
    CONSTRAINT audit_events_actor_label_check CHECK ((char_length(actor_label) <= 200)),
    CONSTRAINT audit_events_ip_hash_check CHECK ((char_length(ip_hash) <= 64)),
    CONSTRAINT audit_events_meta_check CHECK ((pg_column_size(meta) <= 4096)),
    CONSTRAINT audit_events_target_id_check CHECK ((char_length(target_id) <= 100)),
    CONSTRAINT audit_events_target_label_check CHECK ((char_length(target_label) <= 200)),
    CONSTRAINT audit_events_target_type_check CHECK ((char_length(target_type) <= 40))
);

ALTER TABLE public.audit_events ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.audit_events_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);

CREATE TABLE public.auth_failures (
    user_id uuid NOT NULL,
    kind text NOT NULL,
    at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT auth_failures_kind_check CHECK ((kind = ANY (ARRAY['password'::text, 'mfa'::text])))
);

CREATE TABLE public.data_exports (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    workspace_id uuid,
    user_id uuid,
    kind text NOT NULL,
    status text DEFAULT 'queued'::text NOT NULL,
    path text,
    size bigint,
    error text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone,
    CONSTRAINT data_exports_error_check CHECK ((char_length(error) <= 500)),
    CONSTRAINT data_exports_kind_check CHECK ((kind = ANY (ARRAY['account'::text, 'workspace'::text]))),
    CONSTRAINT data_exports_path_check CHECK ((char_length(path) <= 300)),
    CONSTRAINT data_exports_size_check CHECK (((size IS NULL) OR (size >= 0))),
    CONSTRAINT data_exports_status_check CHECK ((status = ANY (ARRAY['queued'::text, 'running'::text, 'ready'::text, 'failed'::text])))
);

CREATE TABLE public.invites (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    workspace_id uuid NOT NULL,
    email text NOT NULL,
    role text NOT NULL,
    token_hash text NOT NULL,
    token text NOT NULL,
    invited_by uuid,
    expires_at timestamp with time zone DEFAULT (now() + '7 days'::interval) NOT NULL,
    accepted_at timestamp with time zone,
    accepted_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT invites_email_check CHECK (((char_length(email) >= 3) AND (char_length(email) <= 320))),
    CONSTRAINT invites_role_check CHECK ((role = ANY (ARRAY['admin'::text, 'member'::text])))
);

CREATE SEQUENCE public.jobs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.jobs_id_seq OWNED BY public.jobs.id;

CREATE TABLE public.login_devices (
    user_id uuid NOT NULL,
    device text NOT NULL,
    label text DEFAULT ''::text NOT NULL,
    first_seen timestamp with time zone DEFAULT now() NOT NULL,
    last_seen timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT login_devices_device_check CHECK (((char_length(device) >= 16) AND (char_length(device) <= 64))),
    CONSTRAINT login_devices_label_check CHECK ((char_length(label) <= 80))
);

CREATE TABLE public.members (
    workspace_id uuid NOT NULL,
    user_id uuid NOT NULL,
    role text DEFAULT 'owner'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT members_role_check CHECK ((role = ANY (ARRAY['owner'::text, 'admin'::text, 'member'::text])))
);

CREATE TABLE public.mfa_backup_codes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    code_hash text NOT NULL,
    used_at timestamp with time zone,
    used_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT mfa_backup_codes_code_hash_check CHECK (((char_length(code_hash) >= 20) AND (char_length(code_hash) <= 128)))
);

CREATE TABLE public.oauth_clients (
    id text NOT NULL,
    name text DEFAULT 'MCP app'::text NOT NULL,
    redirect_uris text[] NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT oauth_clients_name_check CHECK (((char_length(name) >= 1) AND (char_length(name) <= 100)))
);

CREATE TABLE public.oauth_codes (
    hash text NOT NULL,
    client_id text NOT NULL,
    workspace_id uuid NOT NULL,
    user_id uuid NOT NULL,
    redirect_uri text NOT NULL,
    challenge text NOT NULL,
    resource text,
    expires_at timestamp with time zone NOT NULL,
    used_at timestamp with time zone,
    grant_id uuid,
    access text DEFAULT 'full'::text NOT NULL,
    CONSTRAINT oauth_codes_access_check CHECK ((access = ANY (ARRAY['read'::text, 'full'::text])))
);

CREATE TABLE public.oauth_grants (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    client_id text NOT NULL,
    workspace_id uuid NOT NULL,
    user_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    last_used_at timestamp with time zone,
    revoked_at timestamp with time zone,
    access text DEFAULT 'full'::text NOT NULL,
    CONSTRAINT oauth_grants_access_check CHECK ((access = ANY (ARRAY['read'::text, 'full'::text])))
);

CREATE TABLE public.oauth_tokens (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    grant_id uuid NOT NULL,
    access_hash text NOT NULL,
    refresh_hash text NOT NULL,
    access_expires_at timestamp with time zone NOT NULL,
    refresh_expires_at timestamp with time zone NOT NULL,
    rotated_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.policy_acceptances (
    user_id uuid NOT NULL,
    document text NOT NULL,
    version text NOT NULL,
    source text NOT NULL,
    accepted_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT policy_acceptances_document_check CHECK ((document = ANY (ARRAY['terms'::text, 'privacy'::text, 'dpa'::text]))),
    CONSTRAINT policy_acceptances_source_check CHECK ((source = ANY (ARRAY['signup'::text, 'notice'::text]))),
    CONSTRAINT policy_acceptances_version_check CHECK ((char_length(version) <= 40))
);

CREATE TABLE public.rate_counts (
    bucket text NOT NULL,
    window_start timestamp with time zone NOT NULL,
    count integer DEFAULT 0 NOT NULL,
    CONSTRAINT rate_counts_bucket_check CHECK ((char_length(bucket) <= 200))
);

CREATE TABLE public.runner_beats (
    machine text NOT NULL,
    beat_at timestamp with time zone DEFAULT now() NOT NULL,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    version text
);

CREATE TABLE public.upkeep_runs (
    name text NOT NULL,
    ran_at timestamp with time zone NOT NULL,
    ran_by text NOT NULL,
    busy_until timestamp with time zone
);

CREATE TABLE public.workspaces (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    timezone text DEFAULT 'UTC'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    plan text DEFAULT 'free'::text NOT NULL,
    plan_status text,
    stripe_customer_id text,
    stripe_subscription_id text,
    current_period_end timestamp with time zone,
    billing_interval text,
    deleting_at timestamp with time zone,
    require_mfa boolean DEFAULT false NOT NULL,
    CONSTRAINT workspaces_billing_interval_check CHECK ((billing_interval = ANY (ARRAY['month'::text, 'year'::text]))),
    CONSTRAINT workspaces_plan_check CHECK ((plan = ANY (ARRAY['free'::text, 'growth'::text, 'pro'::text, 'scale'::text])))
);

ALTER TABLE ONLY public.jobs ALTER COLUMN id SET DEFAULT nextval('public.jobs_id_seq'::regclass);

ALTER TABLE ONLY public.app_errors
    ADD CONSTRAINT app_errors_pkey PRIMARY KEY (fingerprint);

ALTER TABLE ONLY public.audit_events
    ADD CONSTRAINT audit_events_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.data_exports
    ADD CONSTRAINT data_exports_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.invites
    ADD CONSTRAINT invites_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.invites
    ADD CONSTRAINT invites_token_hash_key UNIQUE (token_hash);

ALTER TABLE ONLY public.jobs
    ADD CONSTRAINT jobs_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.login_devices
    ADD CONSTRAINT login_devices_pkey PRIMARY KEY (user_id, device);

ALTER TABLE ONLY public.members
    ADD CONSTRAINT members_pkey PRIMARY KEY (workspace_id, user_id);

ALTER TABLE ONLY public.mfa_backup_codes
    ADD CONSTRAINT mfa_backup_codes_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.mfa_backup_codes
    ADD CONSTRAINT mfa_backup_codes_user_id_code_hash_key UNIQUE (user_id, code_hash);

ALTER TABLE ONLY public.oauth_clients
    ADD CONSTRAINT oauth_clients_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.oauth_codes
    ADD CONSTRAINT oauth_codes_pkey PRIMARY KEY (hash);

ALTER TABLE ONLY public.oauth_grants
    ADD CONSTRAINT oauth_grants_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.oauth_tokens
    ADD CONSTRAINT oauth_tokens_access_hash_key UNIQUE (access_hash);

ALTER TABLE ONLY public.oauth_tokens
    ADD CONSTRAINT oauth_tokens_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.oauth_tokens
    ADD CONSTRAINT oauth_tokens_refresh_hash_key UNIQUE (refresh_hash);

ALTER TABLE ONLY public.policy_acceptances
    ADD CONSTRAINT policy_acceptances_pkey PRIMARY KEY (user_id, document, version);

ALTER TABLE ONLY public.rate_counts
    ADD CONSTRAINT rate_counts_pkey PRIMARY KEY (bucket, window_start);

ALTER TABLE ONLY public.runner_beats
    ADD CONSTRAINT runner_beats_pkey PRIMARY KEY (machine);

ALTER TABLE ONLY public.upkeep_runs
    ADD CONSTRAINT upkeep_runs_pkey PRIMARY KEY (name);

ALTER TABLE ONLY public.workspaces
    ADD CONSTRAINT workspaces_pkey PRIMARY KEY (id);

CREATE INDEX app_errors_last_seen ON public.app_errors USING btree (last_seen);

CREATE INDEX audit_events_actor ON public.audit_events USING btree (actor_id, created_at DESC);

CREATE INDEX audit_events_age ON public.audit_events USING btree (created_at);

CREATE INDEX audit_events_ws ON public.audit_events USING btree (workspace_id, created_at DESC);

CREATE INDEX auth_failures_user ON public.auth_failures USING btree (user_id, kind, at DESC);

CREATE INDEX data_exports_expires ON public.data_exports USING btree (expires_at) WHERE (expires_at IS NOT NULL);

CREATE INDEX data_exports_open ON public.data_exports USING btree (created_at) WHERE (status = ANY (ARRAY['queued'::text, 'running'::text, 'failed'::text]));

CREATE INDEX data_exports_user ON public.data_exports USING btree (user_id, kind, created_at DESC);

CREATE INDEX invites_ws ON public.invites USING btree (workspace_id, created_at DESC);

CREATE INDEX jobs_done_age ON public.jobs USING btree (done_at) WHERE (done_at IS NOT NULL);

CREATE INDEX jobs_due ON public.jobs USING btree (run_after) WHERE (done_at IS NULL);

CREATE INDEX jobs_workspace_delete ON public.jobs USING btree (((payload ->> 'workspaceId'::text))) WHERE ((kind = 'workspace_delete'::text) AND (done_at IS NULL));

CREATE INDEX members_user ON public.members USING btree (user_id);

CREATE INDEX oauth_grants_ws ON public.oauth_grants USING btree (workspace_id, created_at);

CREATE INDEX oauth_tokens_grant ON public.oauth_tokens USING btree (grant_id);

CREATE INDEX rate_counts_window ON public.rate_counts USING btree (window_start);

CREATE INDEX workspaces_deleting ON public.workspaces USING btree (deleting_at) WHERE (deleting_at IS NOT NULL);

CREATE UNIQUE INDEX workspaces_stripe_customer ON public.workspaces USING btree (stripe_customer_id) WHERE (stripe_customer_id IS NOT NULL);

CREATE TRIGGER audit_events_guard BEFORE DELETE OR UPDATE ON public.audit_events FOR EACH ROW EXECUTE FUNCTION public.audit_events_guard();

ALTER TABLE ONLY public.audit_events
    ADD CONSTRAINT audit_events_actor_id_fkey FOREIGN KEY (actor_id) REFERENCES auth.users(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.audit_events
    ADD CONSTRAINT audit_events_workspace_id_fkey FOREIGN KEY (workspace_id) REFERENCES public.workspaces(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.data_exports
    ADD CONSTRAINT data_exports_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.data_exports
    ADD CONSTRAINT data_exports_workspace_id_fkey FOREIGN KEY (workspace_id) REFERENCES public.workspaces(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.invites
    ADD CONSTRAINT invites_accepted_by_fkey FOREIGN KEY (accepted_by) REFERENCES auth.users(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.invites
    ADD CONSTRAINT invites_invited_by_fkey FOREIGN KEY (invited_by) REFERENCES auth.users(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.invites
    ADD CONSTRAINT invites_workspace_id_fkey FOREIGN KEY (workspace_id) REFERENCES public.workspaces(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.login_devices
    ADD CONSTRAINT login_devices_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.members
    ADD CONSTRAINT members_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.members
    ADD CONSTRAINT members_workspace_id_fkey FOREIGN KEY (workspace_id) REFERENCES public.workspaces(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.mfa_backup_codes
    ADD CONSTRAINT mfa_backup_codes_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.oauth_codes
    ADD CONSTRAINT oauth_codes_client_id_fkey FOREIGN KEY (client_id) REFERENCES public.oauth_clients(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.oauth_codes
    ADD CONSTRAINT oauth_codes_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.oauth_codes
    ADD CONSTRAINT oauth_codes_workspace_id_fkey FOREIGN KEY (workspace_id) REFERENCES public.workspaces(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.oauth_grants
    ADD CONSTRAINT oauth_grants_client_id_fkey FOREIGN KEY (client_id) REFERENCES public.oauth_clients(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.oauth_grants
    ADD CONSTRAINT oauth_grants_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.oauth_grants
    ADD CONSTRAINT oauth_grants_workspace_id_fkey FOREIGN KEY (workspace_id) REFERENCES public.workspaces(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.oauth_tokens
    ADD CONSTRAINT oauth_tokens_grant_id_fkey FOREIGN KEY (grant_id) REFERENCES public.oauth_grants(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.policy_acceptances
    ADD CONSTRAINT policy_acceptances_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.app_errors ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.audit_events ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.auth_failures ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.data_exports ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.invites ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.login_devices ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.mfa_backup_codes ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.oauth_clients ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.oauth_codes ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.oauth_grants ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.oauth_tokens ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.policy_acceptances ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.rate_counts ENABLE ROW LEVEL SECURITY;

CREATE POLICY read_members ON public.members FOR SELECT TO authenticated USING (public.is_member(workspace_id));

CREATE POLICY read_ws ON public.workspaces FOR SELECT TO authenticated USING (public.is_member(id));

ALTER TABLE public.runner_beats ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.upkeep_runs ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON FUNCTION public.audit_events_guard() FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.auth_attempt_decision(p_user uuid, p_kind text, p_valid boolean) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.auth_attempt_decision(p_user uuid, p_kind text, p_valid boolean) TO supabase_auth_admin;

GRANT ALL ON TABLE public.jobs TO service_role;

REVOKE ALL ON FUNCTION public.claim_export_jobs(worker text, n integer) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.claim_export_jobs(worker text, n integer) TO service_role;

REVOKE ALL ON FUNCTION public.claim_jobs(worker text, n integer) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.claim_jobs(worker text, n integer) TO service_role;

REVOKE ALL ON FUNCTION public.end_turn(job_name text, worker text) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.end_turn(job_name text, worker text) TO service_role;

REVOKE ALL ON FUNCTION public.hook_mfa_verification_attempt(event jsonb) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.hook_mfa_verification_attempt(event jsonb) TO supabase_auth_admin;

REVOKE ALL ON FUNCTION public.hook_password_verification_attempt(event jsonb) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.hook_password_verification_attempt(event jsonb) TO supabase_auth_admin;

REVOKE ALL ON FUNCTION public.is_member(ws uuid) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.is_member(ws uuid) TO authenticated;
GRANT ALL ON FUNCTION public.is_member(ws uuid) TO service_role;

REVOKE ALL ON FUNCTION public.keep_locks(ids bigint[], worker text) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.keep_locks(ids bigint[], worker text) TO service_role;

REVOKE ALL ON FUNCTION public.last_seen(p_user uuid) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.last_seen(p_user uuid) TO service_role;

REVOKE ALL ON FUNCTION public.prune_limits() FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.prune_limits() TO service_role;

REVOKE ALL ON FUNCTION public.record_error(fp text, msg text, trace text, at_route text, at_machine text, mail boolean) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.record_error(fp text, msg text, trace text, at_route text, at_machine text, mail boolean) TO service_role;

REVOKE ALL ON FUNCTION public.release_backup_code(p_user uuid, p_attempt uuid) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.release_backup_code(p_user uuid, p_attempt uuid) TO service_role;

REVOKE ALL ON FUNCTION public.replace_backup_codes(p_user uuid, p_hashes text[]) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.replace_backup_codes(p_user uuid, p_hashes text[]) TO service_role;

REVOKE ALL ON FUNCTION public.revoke_user_sessions(p_user uuid) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.revoke_user_sessions(p_user uuid) TO service_role;

REVOKE ALL ON FUNCTION public.take_rate(p_bucket text, p_window_s integer, p_max integer, p_n integer) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.take_rate(p_bucket text, p_window_s integer, p_max integer, p_n integer) TO service_role;

REVOKE ALL ON FUNCTION public.take_turn(job_name text, every_s integer, lease_s integer, worker text) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.take_turn(job_name text, every_s integer, lease_s integer, worker text) TO service_role;

REVOKE ALL ON FUNCTION public.use_backup_code(p_user uuid, p_hash text, p_attempt uuid) FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.use_backup_code(p_user uuid, p_hash text, p_attempt uuid) TO service_role;

GRANT ALL ON TABLE public.app_errors TO service_role;

GRANT SELECT,INSERT,DELETE ON TABLE public.audit_events TO service_role;

GRANT USAGE ON SEQUENCE public.audit_events_id_seq TO service_role;

GRANT SELECT,INSERT,DELETE ON TABLE public.auth_failures TO supabase_auth_admin;

GRANT ALL ON TABLE public.data_exports TO service_role;

GRANT ALL ON TABLE public.invites TO service_role;

GRANT ALL ON SEQUENCE public.jobs_id_seq TO service_role;

GRANT ALL ON TABLE public.login_devices TO service_role;

GRANT ALL ON TABLE public.members TO service_role;

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.mfa_backup_codes TO service_role;

GRANT ALL ON TABLE public.oauth_clients TO service_role;

GRANT ALL ON TABLE public.oauth_codes TO service_role;

GRANT ALL ON TABLE public.oauth_grants TO service_role;

GRANT ALL ON TABLE public.oauth_tokens TO service_role;

GRANT ALL ON TABLE public.policy_acceptances TO service_role;

GRANT ALL ON TABLE public.rate_counts TO service_role;

GRANT ALL ON TABLE public.runner_beats TO service_role;

GRANT ALL ON TABLE public.upkeep_runs TO service_role;

GRANT ALL ON TABLE public.workspaces TO service_role;

-- ─────────────── storage ───────────────

-- people's own data exports.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('exports', 'exports', false, 21474836480, '{application/zip}')
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

notify pgrst, 'reload schema';
