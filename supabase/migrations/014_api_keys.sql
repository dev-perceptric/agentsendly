-- API keys, safer: replaced with time to switch over, kept to the addresses they're used from, in the audit log, and the
-- owners hear when one is made or about to end. The docs' "Keep your key safe" says what this does.

alter table mail.api_keys
  -- Null is anywhere.
  add column allowed_ips cidr[] check (cardinality(allowed_ips) between 1 and 20),
  -- The key that took its place. This one works until expires_at.
  add column replaced_by uuid references mail.api_keys(id) on delete set null,
  -- When the owners heard it's about to end.
  add column expiry_noted_at timestamptz;
grant select (allowed_ips, replaced_by) on mail.api_keys to authenticated;
create index api_keys_expiry on mail.api_keys (expires_at) where revoked_at is null and expires_at is not null;

-- Addresses as people type them: one, or a range like 203.0.113.0/24. Null when there are none.
create function mail.clean_ips(p_ips text[]) returns cidr[]
language plpgsql immutable set search_path = mail, public as $$
declare
  x text;
  net cidr;
  out cidr[] := '{}';
begin
  foreach x in array coalesce(p_ips, '{}') loop
    continue when btrim(coalesce(x, '')) = '';
    begin
      net := network(btrim(x)::inet);
    exception when others then
      raise exception 'Not an IP address: %', left(btrim(x), 60);
    end;
    if masklen(net) = 0 then raise exception 'That range is every address. Leave it empty for anywhere.'; end if;
    if not net = any (out) then out := out || net; end if;
  end loop;
  if cardinality(out) > 20 then raise exception 'Up to 20 addresses for a key'; end if;
  return nullif(out, '{}');
end;
$$;

-- One line in the workspace's audit log (src/lib/auditRules.ts has the actions).
create function mail.key_audit(p_key mail.api_keys, p_action text, p_meta jsonb default '{}') returns void
language sql security definer set search_path = mail, public as $$
  insert into public.audit_events (workspace_id, actor_id, actor_kind, actor_label, action, target_type, target_id, target_label, meta)
  select p_key.workspace_id, auth.uid(), case when auth.uid() is null then 'system' else 'user' end, (select left(u.email, 200) from auth.users u where u.id = auth.uid()),
    p_action, 'api_key', p_key.id::text, p_key.name, p_meta;
$$;

-- As in 008, with the addresses it may be used from, the audit log and an email to the owners.
create function mail.create_api_key_v3(p_workspace uuid, p_name text, p_prefix text, p_hash text, p_scopes text[], p_expires timestamptz, p_test boolean, p_domain text default null, p_ips text[] default null) returns uuid
language plpgsql security definer set search_path = mail, public as $$
declare
  made api_keys;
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
  -- One that was replaced is on its way out, so it doesn't count.
  if (select count(*) from api_keys where workspace_id = p_workspace and revoked_at is null and replaced_by is null) >= 20 then
    raise exception 'A workspace can have 20 keys. Revoke one first.';
  end if;
  insert into api_keys (workspace_id, name, prefix, key_hash, scopes, expires_at, test, from_domain, allowed_ips)
  values (p_workspace, btrim(p_name), p_prefix, p_hash, sc, p_expires, coalesce(p_test, false), dom, clean_ips(p_ips))
  returning * into made;
  perform key_audit(made, 'api_key.created', jsonb_build_object('access', coalesce(array_to_string(sc, ', '), 'full'), 'test', made.test));
  if not made.test then
    perform enqueue_job(p_workspace, 'sending_note', 'key_made:' || made.id, jsonb_build_object('about', 'key_made', 'made_key', made.id), 0, 5);
  end if;
  return made.id;
end;
$$;

-- For the version before, while an update goes live.
create or replace function mail.create_api_key_v2(p_workspace uuid, p_name text, p_prefix text, p_hash text, p_scopes text[], p_expires timestamp with time zone, p_test boolean, p_domain text DEFAULT NULL::text) RETURNS uuid
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO 'mail', 'public'
    AS $$
  select create_api_key_v3(p_workspace, p_name, p_prefix, p_hash, p_scopes, p_expires, p_test, p_domain, null);
$$;

-- A new key with the same name and limits in place of this one, which goes on working for p_hours (0: it stops now).
create function mail.replace_api_key(p_key uuid, p_prefix text, p_hash text, p_hours integer) returns uuid
language plpgsql security definer set search_path = mail, public as $$
declare
  old api_keys;
  made api_keys;
begin
  select * into old from api_keys where id = p_key and revoked_at is null for update;
  if old.id is null or not is_owner(old.workspace_id) then raise exception 'Key not found'; end if;
  if old.replaced_by is not null then raise exception 'This key was already replaced'; end if;
  if p_hours is null or p_hours not between 0 and 168 then raise exception 'The old key can work for up to 7 days more'; end if;
  insert into api_keys (workspace_id, name, prefix, key_hash, scopes, expires_at, test, from_domain, allowed_ips, legacy_422)
  values (old.workspace_id, old.name, p_prefix, p_hash, old.scopes, case when old.expires_at is not null then now() + (old.expires_at - old.created_at) end, old.test, old.from_domain, old.allowed_ips, old.legacy_422)
  returning * into made;
  -- Webhooks made with the old key are the new one's now, so they don't go when it does.
  update webhook_endpoints set api_key_id = made.id where api_key_id = old.id;
  update api_keys set replaced_by = made.id, expires_at = least(expires_at, now() + make_interval(hours => p_hours)),
    revoked_at = case when p_hours = 0 then now() end where id = old.id;
  perform key_audit(made, 'api_key.replaced', jsonb_build_object('old_works_for_hours', p_hours));
  if not made.test then
    perform enqueue_job(made.workspace_id, 'sending_note', 'key_made:' || made.id, jsonb_build_object('about', 'key_made', 'made_key', made.id), 0, 5);
  end if;
  return made.id;
end;
$$;

-- Where a key may be used from. Empty is anywhere.
create function mail.api_key_ips(p_key uuid, p_ips text[]) returns void
language plpgsql security definer set search_path = mail, public as $$
declare
  k api_keys;
begin
  update api_keys set allowed_ips = clean_ips(p_ips) where id = p_key and revoked_at is null and is_owner(workspace_id) returning * into k;
  if k.id is null then raise exception 'Key not found'; end if;
  perform key_audit(k, 'api_key.changed', jsonb_build_object('addresses', coalesce(array_to_string(k.allowed_ips, ', '), 'anywhere')));
end;
$$;

-- However a key is revoked (here, with its person, from an alert email), the log says so. Replaced has its own line.
create function mail.api_key_gone() returns trigger
language plpgsql security definer set search_path = mail, public as $$
begin
  if new.revoked_at is not null and old.revoked_at is null and new.replaced_by is not distinct from old.replaced_by then
    perform key_audit(new, 'api_key.deleted');
  end if;
  return null;
end;
$$;
create trigger api_key_gone after update of revoked_at on mail.api_keys for each row execute function mail.api_key_gone();

-- One more column, which needs the function made again. The version before doesn't read it.
drop function mail.api_key_check(text);
create function mail.api_key_check(p_hash text) returns table(key_id uuid, workspace_id uuid, created_by uuid, name text, prefix text, scopes text[], expires_at timestamptz, expired boolean, test boolean, legacy_422 boolean, plan text, from_domain text, allowed_ips text[])
language plpgsql security definer set search_path = mail, public as $$
declare
  k api_keys;
begin
  select * into k from api_keys a where a.key_hash = p_hash and a.revoked_at is null;
  if k.id is null then return; end if;
  if (k.expires_at is null or k.expires_at > now()) and (k.last_used_at is null or k.last_used_at < now() - interval '1 minute') then
    update api_keys a set last_used_at = now() where a.id = k.id;
  end if;
  return query select k.id, k.workspace_id, k.created_by, k.name, k.prefix, k.scopes, k.expires_at,
    coalesce(k.expires_at <= now(), false), k.test, k.legacy_422, workspace_plan(k.workspace_id), k.from_domain, k.allowed_ips::text[];
end;
$$;

-- Keys in use that end within a week: one email to the owners for each. How many.
create function mail.keys_ending() returns integer
language plpgsql security definer set search_path = mail, public as $$
declare
  k api_keys;
  n int := 0;
begin
  for k in
    update api_keys set expiry_noted_at = now()
    where revoked_at is null and replaced_by is null and not test and expiry_noted_at is null
      and expires_at > now() and expires_at < now() + interval '7 days' and last_used_at > now() - interval '30 days'
    returning *
  loop
    perform enqueue_job(k.workspace_id, 'sending_note', 'key_ending:' || k.id, jsonb_build_object('about', 'key_ending', 'made_key', k.id), 0, 5);
    n := n + 1;
  end loop;
  return n;
end;
$$;

-- What the two emails say. Null when the key is gone by now.
create function mail.key_note_info(p_ws uuid, p_key uuid) returns jsonb
language sql stable security definer set search_path = mail, public as $$
  select jsonb_build_object(
    'workspace', (select w.name from workspaces w where w.id = p_ws),
    'owners', (select coalesce(jsonb_agg(u.email), '[]') from workspace_members m join auth.users u on u.id = m.user_id where m.workspace_id = p_ws and m.role in ('owner', 'admin')),
    'key', jsonb_build_object('name', k.name, 'prefix', k.prefix, 'scopes', k.scopes, 'by', (select u.email from auth.users u where u.id = k.created_by), 'made_at', k.created_at, 'expires_at', k.expires_at))
  from api_keys k where k.id = p_key and k.workspace_id = p_ws and k.revoked_at is null;
$$;

revoke all on function mail.clean_ips(text[]), mail.key_audit(mail.api_keys, text, jsonb), mail.api_key_gone(), mail.api_key_check(text), mail.keys_ending(), mail.key_note_info(uuid, uuid),
  mail.create_api_key_v3(uuid, text, text, text, text[], timestamptz, boolean, text, text[]), mail.replace_api_key(uuid, text, text, integer), mail.api_key_ips(uuid, text[]) from public, anon, authenticated;
grant execute on function mail.api_key_check(text), mail.keys_ending(), mail.key_note_info(uuid, uuid) to service_role;
grant execute on function mail.create_api_key_v3(uuid, text, text, text, text[], timestamptz, boolean, text, text[]), mail.replace_api_key(uuid, text, text, integer), mail.api_key_ips(uuid, text[]) to authenticated, service_role;
notify pgrst, 'reload schema';
