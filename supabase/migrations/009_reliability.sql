-- Keeping sending steady as it grows: webhooks have a queue of their own, a plan's day is as big as its month, the worker
-- says it's alive, failures that won't be tried again are counted, clean-up goes in small steps, and a domain nobody
-- proved is let go. The version before this one runs on it too (ops/lib.sh can go back to it).

-- ─── The worker's queues ───

-- The next webhook to send. One endpoint has at most p_per_endpoint under way, so a slow one never holds up the rest.
create function mail.claim_webhook_job(p_worker text, p_lease_s integer default 120, p_per_endpoint integer default 3) returns setof mail.jobs
language plpgsql security definer set search_path = mail, public as $$
declare
  busy uuid[];
  pick uuid;
begin
  if coalesce(p_worker, '') = '' then raise exception 'A worker name is needed'; end if;
  select coalesce(array_agg(endpoint_id), '{}') into busy from (
    select d.endpoint_id from jobs r join webhook_deliveries d on d.id = r.key::uuid
    where r.status = 'running' and r.kind = 'webhook_deliver'
    group by 1 having count(*) >= greatest(p_per_endpoint, 1)) x;
  if busy = '{}' then
    select x.id into pick from jobs x
    where x.status = 'queued' and x.kind = 'webhook_deliver' and x.run_after <= now()
      and not job_key_running(x.workspace_id, x.kind, x.key)
    order by x.run_after limit 1 for update skip locked;
  else
    select x.id into pick from jobs x
    where x.status = 'queued' and x.kind = 'webhook_deliver' and x.run_after <= now()
      and not job_key_running(x.workspace_id, x.kind, x.key)
      and not exists (select 1 from webhook_deliveries d where d.id = x.key::uuid and d.endpoint_id = any (busy))
    order by x.run_after limit 1 for update skip locked;
  end if;
  if pick is null then return; end if;
  return query update jobs j set status = 'running', locked_by = p_worker, attempts = j.attempts + 1,
    locked_until = now() + make_interval(secs => greatest(coalesce(p_lease_s, 120), 10))
  where j.id = pick returning j.*;
end;
$$;

-- Whether another workspace's job of this kind has been ready for a moment with nobody free to take it. A long send asks
-- each second, and gives up its place when it's so.
create function mail.jobs_waiting(p_kind text, p_ws uuid) returns boolean
language sql stable security definer set search_path = mail, public as $$
  select exists (select 1 from jobs x where x.status = 'queued' and x.kind = p_kind and x.run_after <= now() - interval '500 milliseconds'
    and x.workspace_id is distinct from p_ws and not job_key_running(x.workspace_id, x.kind, x.key));
$$;

-- A job that failed for good counts for the failure email, whether it ran out of tries or couldn't be tried again.
create or replace function mail.finish_job(p_id uuid, p_worker text, p_ok boolean, p_error text default null, p_retry_s integer default null) returns boolean
language plpgsql security definer set search_path = mail, public as $$
declare
  j jobs;
  wait int;
  replaced boolean;
begin
  select * into j from jobs where id = p_id and status = 'running' and locked_by = p_worker for update;
  if not found then return false; end if;
  if p_ok then
    update jobs set status = 'done', error = null, finished_at = now(), locked_by = null, locked_until = null where id = p_id;
    return true;
  end if;
  replaced := j.key <> '' and job_key_waiting(j.workspace_id, j.kind, j.key);
  if p_retry_s = -1 or j.attempts >= j.max_attempts or replaced then
    update jobs set status = 'failed', error = left(coalesce(p_error, 'Failed'), 2000), finished_at = now(),
      locked_by = null, locked_until = null where id = p_id;
    if j.attempts >= j.max_attempts then perform ops_fail('job', j.kind, 'gave up');
    elsif p_retry_s = -1 then perform ops_fail('job', j.kind, 'can''t be done');
    end if;
    return true;
  end if;
  wait := greatest(coalesce(p_retry_s, (array[60, 300, 1800, 7200, 21600])[least(j.attempts, 5)]), 0);
  update jobs set status = 'queued', error = left(coalesce(p_error, 'Failed'), 2000), run_after = now() + make_interval(secs => wait),
    locked_by = null, locked_until = null where id = p_id;
  return true;
end;
$$;

-- ─── Is the worker alive ───

create table mail.worker_beats (
  worker text primary key check (length(worker) <= 200),
  beat_at timestamptz not null default now(),
  info jsonb not null default '{}' check (jsonb_typeof(info) = 'object' and length(info::text) <= 4000)
);
alter table mail.worker_beats enable row level security;
revoke all on mail.worker_beats from anon, authenticated;
grant select on mail.worker_beats to service_role;

create function mail.worker_beat(p_worker text, p_info jsonb default '{}') returns void
language plpgsql security definer set search_path = mail, public as $$
begin
  insert into worker_beats (worker, info) values (left(p_worker, 200), coalesce(p_info, '{}'))
  on conflict (worker) do update set beat_at = now(), info = excluded.info;
  delete from worker_beats where beat_at < now() - interval '1 day';
end;
$$;

-- For /api/health: seconds since a worker last said so, what it said, and how long the oldest ready job of each kind waits.
create function mail.worker_health() returns jsonb
language sql stable security definer set search_path = mail, public as $$
  select jsonb_build_object(
    'beat_s', (select extract(epoch from now() - max(beat_at))::int from worker_beats),
    'info', (select info from worker_beats order by beat_at desc limit 1),
    'waiting', jsonb_build_object(
      'send', (select coalesce(greatest(extract(epoch from now() - min(run_after)), 0), 0)::int from jobs where status = 'queued' and kind = 'send' and run_after <= now()),
      'webhook_deliver', (select coalesce(greatest(extract(epoch from now() - min(run_after)), 0), 0)::int from jobs where status = 'queued' and kind = 'webhook_deliver' and run_after <= now()),
      'campaign_send', (select coalesce(greatest(extract(epoch from now() - min(run_after)), 0), 0)::int from jobs where status = 'queued' and kind = 'campaign_send' and run_after <= now())));
$$;

-- ─── How much a plan may send in a day and a second ───

-- A plan's whole month may go in one day, once the first weeks are over (tx_day_limit). Never under 50,000.
create function mail.plan_day_cap(p_plan text) returns integer
language sql immutable set search_path = mail, public as $$
  select greatest(50000, tx_month_cap(p_plan));
$$;
-- Amazon's own limit for the account comes on top (src/mail/lib/email/ses.ts).
create function mail.plan_per_second(p_plan text) returns integer
language sql immutable set search_path = mail, public as $$
  select case plan_norm(p_plan) when '100k' then 20 when '250k' then 40 when '500k' then 60 when '1m' then 100 else 14 end;
$$;

-- send_settings keeps the numbers, and they follow the plan. One set by hand stays as it is.
create function mail.send_settings_plan() returns trigger
language plpgsql security definer set search_path = mail, public as $$
declare
  p text := workspace_plan(new.workspace_id);
begin
  if new.per_day = plan_day_cap('free') then new.per_day := plan_day_cap(p); end if;
  if new.per_second = plan_per_second('free') then new.per_second := plan_per_second(p); end if;
  return new;
end;
$$;
create trigger send_settings_plan before insert on mail.send_settings for each row execute function mail.send_settings_plan();

create function mail.workspace_plan_changed() returns trigger
language plpgsql security definer set search_path = mail, public as $$
begin
  update send_settings set
    per_day = case when per_day = plan_day_cap(old.plan) then plan_day_cap(new.plan) else per_day end,
    per_second = case when per_second = plan_per_second(old.plan) then plan_per_second(new.plan) else per_second end
  where workspace_id = new.id;
  return null;
end;
$$;
create trigger mail_plan_changed after update of plan on public.workspaces for each row
  when (new.plan is distinct from old.plan) execute function mail.workspace_plan_changed();

update mail.send_settings s set
  per_day = case when s.per_day = 50000 then mail.plan_day_cap(w.plan) else s.per_day end,
  per_second = case when s.per_second = 14 then mail.plan_per_second(w.plan) else s.per_second end
from public.workspaces w where w.id = s.workspace_id;

-- ─── Clean-up in small steps ───

-- Campaigns ask about every second whether anyone is left.
create index email_messages_campaign_open on mail.email_messages (email_id) where (status in ('queued', 'sending') and not tx);
create index email_messages_campaign_data on mail.email_messages (created_at) where (not tx and vars <> '{}'::jsonb);
create index tx_attachments_created on mail.tx_attachments (created_at);

-- One step of it: true while there's more. What people filled in goes after 30 days, a campaign's and an automation's too.
create function mail.retention_step(p_n integer default 5000) returns boolean
language plpgsql security definer set search_path = mail, public as $$
declare
  n int := least(greatest(coalesce(p_n, 5000), 1), 50000);
  k int;
  more boolean := false;
begin
  update email_messages set vars = '{}', tx_extra = '{}'
  where id in (select id from email_messages where tx and created_at < now() - interval '30 days' and (vars <> '{}'::jsonb or tx_extra <> '{}'::jsonb) limit n);
  get diagnostics k = row_count;
  more := more or k >= n;
  update email_messages set vars = '{}'
  where id in (select id from email_messages where not tx and vars <> '{}'::jsonb and created_at < now() - interval '30 days' and status not in ('queued', 'sending') limit n);
  get diagnostics k = row_count;
  more := more or k >= n;
  -- Files are big, so fewer at a time.
  delete from tx_attachments where ctid = any (array(select ctid from tx_attachments where created_at < now() - interval '8 days' limit greatest(n / 20, 1)));
  get diagnostics k = row_count;
  more := more or k >= greatest(n / 20, 1);
  delete from tx_bodies where ctid = any (array(select ctid from tx_bodies where created_at < now() - interval '8 days' limit greatest(n / 5, 1)));
  get diagnostics k = row_count;
  more := more or k >= greatest(n / 5, 1);
  if not more then
    delete from api_keys where expires_at < now() - interval '30 days';
    delete from tx_month where month < (date_trunc('month', now()) - interval '13 months')::date;
    delete from tx_day where day < now()::date - 40;
    delete from api_rate where at < now() - interval '1 hour';
  end if;
  return more;
end;
$$;
create or replace function mail.transactional_daily() returns void
language plpgsql security definer set search_path = mail, public as $$
begin
  for i in 1..10 loop
    exit when not retention_step();
  end loop;
end;
$$;

-- ─── Domains nobody proved ───

-- Added a week ago or more and never ready: someone else may add it, since they may be the one who owns it.
create function mail.domain_claim_open(d mail.sending_domains) returns boolean
language sql stable set search_path = mail, public as $$
  select d.status <> 'verified' and d.verified_at is null and not d.tx_ready and d.lost_at is null and d.failing_since is null
    and d.created_at < now() - interval '7 days';
$$;

create or replace function mail.sending_domain_add(p_ws uuid, p_domain text) returns mail.sending_domains
language plpgsql security definer set search_path = mail, public as $_$
declare
  d text := lower(trim(both '.' from trim(coalesce(p_domain, ''))));
  had sending_domains;
  made sending_domains;
begin
  if not is_owner(p_ws) then raise exception 'Only the workspace owner can add a sending domain'; end if;
  if d !~ '^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$' or length(d) > 240 then raise exception 'Not a domain: %', p_domain; end if;
  if (select count(*) from sending_domains where workspace_id = p_ws) >= 20 then raise exception 'Up to 20 sending domains'; end if;
  select * into had from sending_domains where domain = d for update;
  if had.id is not null then
    if had.workspace_id = p_ws or not domain_claim_open(had) then raise exception 'That domain is already added to a workspace'; end if;
    delete from sending_domains where id = had.id;
    insert into audit_log (workspace_id, action, target) values (had.workspace_id, 'sending.domain_remove', d);
  end if;
  insert into sending_domains (workspace_id, domain, mail_from, tracking_host, created_by)
  values (p_ws, d, 'send.' || d, 't.' || d, auth.uid())
  returning * into made;
  perform send_settings_of(p_ws);
  -- Its first check makes Amazon's identity again, so the DNS records it asks for are new ones (worker/jobs/email.ts).
  perform enqueue_job(p_ws, 'domain_check', made.id::text, jsonb_build_object('domain_id', made.id), 0, 5);
  insert into audit_log (workspace_id, actor, action, target) values (p_ws, auth.uid(), 'sending.domain_add', d);
  return made;
end;
$_$;

-- Every new function is the server's own, except what was open to people before.
revoke all on function mail.claim_webhook_job(text, integer, integer), mail.jobs_waiting(text, uuid), mail.worker_beat(text, jsonb), mail.worker_health(),
  mail.plan_day_cap(text), mail.plan_per_second(text), mail.send_settings_plan(), mail.workspace_plan_changed(), mail.retention_step(integer),
  mail.domain_claim_open(mail.sending_domains) from public, anon, authenticated;
grant execute on function mail.claim_webhook_job(text, integer, integer), mail.jobs_waiting(text, uuid), mail.worker_beat(text, jsonb), mail.worker_health(),
  mail.plan_day_cap(text), mail.plan_per_second(text), mail.retention_step(integer) to service_role;
notify pgrst, 'reload schema';
