-- Audience: contacts, the lists they're on, and segments (a rule that keeps itself up to date). From Claritia's
-- Audiences, without its forms, CRM, tags and folders.
--
--   one address   is one contact in a workspace, in lowercase
--   blocked       lives in suppressions alone: a contact is subscribed when no row there names its address
--   a rule        {"match": "all"|"any", "conds": [{"kind", "op", ...}]}, made into SQL by segment_sql from a fixed list of
--                 kinds and operators; every value a person typed goes in as a quoted literal
--   an audience   {"everyone": bool, "lists": [ids], "segments": [ids], "not_lists": [ids], "not_segments": [ids]}
--
-- People read their own workspace's rows; every change goes through a function.

create table mail.contacts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  email text not null check (length(email) <= 254 and email = lower(email)),
  first_name text check (length(first_name) <= 100),
  last_name text check (length(last_name) <= 100),
  company text check (length(company) <= 200),
  title text check (length(title) <= 200),
  fields jsonb not null default '{}' check (jsonb_typeof(fields) = 'object' and length(fields::text) <= 10000),
  source text not null default 'manual' check (source in ('manual', 'api', 'signups', 'event', 'customers', 'crm', 'partner')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, email)
);
create index contacts_newest on mail.contacts (workspace_id, created_at desc, id desc);

create table mail.lists (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null check (length(name) between 1 and 80),
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index lists_name on mail.lists (workspace_id, lower(name));

create table mail.list_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  list_id uuid not null references mail.lists(id) on delete cascade,
  contact_id uuid not null references mail.contacts(id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (list_id, contact_id)
);
create index list_members_contact on mail.list_members (contact_id);
create index list_members_workspace on mail.list_members (workspace_id);

create table mail.segments (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null check (length(name) between 1 and 80),
  rule jsonb not null check (jsonb_typeof(rule) = 'object' and length(rule::text) <= 20000),
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index segments_name on mail.segments (workspace_id, lower(name));

-- What a contact got and opened, by address.
create index email_messages_to on mail.email_messages (workspace_id, to_email);

alter table mail.contacts enable row level security;
alter table mail.lists enable row level security;
alter table mail.list_members enable row level security;
alter table mail.segments enable row level security;
create policy "members read" on mail.contacts for select to authenticated using (workspace_id = any ((select mail.my_workspaces())::uuid[]));
create policy "members read" on mail.lists for select to authenticated using (workspace_id = any ((select mail.my_workspaces())::uuid[]));
create policy "members read" on mail.list_members for select to authenticated using (workspace_id = any ((select mail.my_workspaces())::uuid[]));
create policy "members read" on mail.segments for select to authenticated using (workspace_id = any ((select mail.my_workspaces())::uuid[]));

-- A member of the workspace, or the server (which has no person). anon can't run any of these.
create function mail.audience_may(p_ws uuid) returns void
language plpgsql stable security definer set search_path = mail, public as $$
begin
  if not (is_member(p_ws) or auth.uid() is null) then raise exception 'Workspace not found'; end if;
end;
$$;

-- An address as contacts keep it, or null when it isn't one.
create function mail.contact_email(p_email text) returns text
language sql immutable set search_path = mail, public as $$
  select case when x ~ '^[^@\s<>()",;:\\\[\]]+@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z0-9-]{2,63}$' and length(x) <= 254 then x end
  from (select lower(btrim(regexp_replace(coalesce(p_email, ''), '[\u00a0\u200b-\u200f\u2060\ufeff]', '', 'g'), E' \t\r\n<>"''')) x) z;
$$;

-- Up to 50 values of a contact's own fields: names of letters, digits and _, values as text of up to 500 characters.
create function mail.contact_fields(p_fields jsonb) returns jsonb
language sql immutable set search_path = mail, public as $$
  select coalesce(jsonb_object_agg(k, left(v, 500)), '{}') from (
    select key k, btrim(value) v from jsonb_each_text(case when jsonb_typeof(p_fields) = 'object' then p_fields else '{}' end)
    where key ~ '^[A-Za-z_][A-Za-z0-9_]{0,59}$' and key not in ('email', 'first_name', 'last_name', 'company', 'title', 'unsubscribe_url', 'company_address', 'preferences_url')
      and btrim(coalesce(value, '')) <> ''
    order by key limit 50) x;
$$;

-- Segments ------------------------------------------------------------------------------------------------------------

-- A rule as a condition on contacts c. Anything outside the lists below is refused.
create function mail.segment_sql(p_ws uuid, p_rule jsonb) returns text
language plpgsql stable security definer set search_path = mail, public as $$
declare
  c jsonb;
  k text;
  op text;
  v text;
  d int;
  col text;
  part text;
  parts text[] := '{}';
begin
  if jsonb_typeof(p_rule) is distinct from 'object' or coalesce(p_rule->>'match', '') not in ('all', 'any') or jsonb_typeof(p_rule->'conds') is distinct from 'array' then
    raise exception 'This segment isn''t valid';
  end if;
  if jsonb_array_length(p_rule->'conds') = 0 then raise exception 'Add a condition'; end if;
  if jsonb_array_length(p_rule->'conds') > 20 then raise exception 'Up to 20 conditions'; end if;
  for c in select value from jsonb_array_elements(p_rule->'conds') loop
    k := c->>'kind';
    op := c->>'op';
    v := btrim(coalesce(c->>'value', ''));
    d := case when coalesce(c->>'days', '') ~ '^\d{1,4}$' then (c->>'days')::int end;
    if length(v) > 200 then raise exception 'Keep each value under 200 characters'; end if;
    if k = 'field' then
      if coalesce(c->>'key', '') !~ '^[A-Za-z_][A-Za-z0-9_]{0,59}$' then raise exception 'Pick a field'; end if;
      col := case when c->>'key' in ('email', 'first_name', 'last_name', 'company', 'title') then format('coalesce(c.%I, '''')', c->>'key')
                  else format('coalesce(c.fields->>%L, '''')', c->>'key') end;
      if op in ('is', 'is_not', 'contains', 'not_contains', 'ends') and v = '' then raise exception 'Fill in every condition'; end if;
      part := case op
        when 'is' then format('lower(%s) = lower(%L)', col, v)
        when 'is_not' then format('lower(%s) <> lower(%L)', col, v)
        when 'contains' then format('position(lower(%L) in lower(%s)) > 0', v, col)
        when 'not_contains' then format('position(lower(%L) in lower(%s)) = 0', v, col)
        when 'ends' then format('right(lower(%s), length(%L)) = lower(%L)', col, v, v)
        when 'empty' then format('%s = ''''', col)
        when 'not_empty' then format('%s <> ''''', col) end;
    elsif k = 'added' then
      if d is null or d < 1 then raise exception 'Fill in the number of days'; end if;
      part := case op when 'within' then format('c.created_at > now() - interval ''%s days''', d) when 'before' then format('c.created_at <= now() - interval ''%s days''', d) end;
    elsif k = 'source' then
      if v not in ('manual', 'api', 'signups', 'event', 'customers', 'crm', 'partner') then raise exception 'Pick a source'; end if;
      part := case op when 'is' then format('c.source = %L', v) when 'is_not' then format('c.source <> %L', v) end;
    elsif k = 'list' then
      if v !~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' or not exists (select 1 from lists where id = v::uuid and workspace_id = p_ws) then raise exception 'A list in this segment was deleted'; end if;
      part := case when op in ('in', 'not_in') then format('%s exists (select 1 from mail.list_members lm where lm.list_id = %L and lm.contact_id = c.id)', case op when 'in' then '' else 'not' end, v) end;
    elsif k in ('sent', 'opened', 'clicked') then
      part := case when op in ('did', 'did_not') then format(
        '%s exists (select 1 from mail.email_messages m where m.workspace_id = c.workspace_id and m.to_email = c.email and not m.test and %s)',
        case op when 'did' then '' else 'not' end,
        (case k when 'sent' then 'm.sent_at' when 'opened' then 'not m.bot_open and m.first_open_at' else 'm.first_click_at' end)
          || case when coalesce(d, 0) > 0 then format(' > now() - interval ''%s days''', d) else ' is not null' end) end;
    end if;
    if part is null then raise exception 'This segment isn''t valid'; end if;
    parts := parts || ('(' || part || ')');
    part := null;
  end loop;
  return '(' || array_to_string(parts, case p_rule->>'match' when 'all' then ' and ' else ' or ' end) || ')';
end;
$$;

-- An audience as a condition on contacts c. A list or segment that was deleted stops it: leaving one out of "not_lists"
-- would email people who were meant to be left out.
create function mail.audience_sql(p_ws uuid, p_audience jsonb) returns text
language plpgsql stable security definer set search_path = mail, public as $$
declare
  a jsonb := coalesce(p_audience, '{}');
  k text;
  x text;
  r jsonb;
  one text;
  yes text[] := '{}';
  no text[] := '{}';
begin
  foreach k in array array['lists', 'segments', 'not_lists', 'not_segments'] loop
    if a ? k and jsonb_typeof(a->k) <> 'array' then raise exception 'This audience isn''t valid'; end if;
    if jsonb_array_length(coalesce(a->k, '[]')) > 50 then raise exception 'Up to 50 lists and segments'; end if;
    for x in select jsonb_array_elements_text(coalesce(a->k, '[]')) loop
      if x !~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then raise exception 'This audience isn''t valid'; end if;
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
  return (case when coalesce((a->>'everyone')::boolean, false) then 'true'
               when cardinality(yes) = 0 then 'false'
               else '(' || array_to_string(yes, ' or ') || ')' end)
      || case when cardinality(no) > 0 then ' and not (' || array_to_string(no, ' or ') || ')' else '' end;
end;
$$;

create function mail.contacts_in(p_ws uuid, p_audience jsonb) returns setof mail.contacts
language plpgsql stable security definer set search_path = mail, public as $$
begin
  return query execute format('select c.* from mail.contacts c where c.workspace_id = %L and %s', p_ws, audience_sql(p_ws, p_audience));
end;
$$;

create function mail.segment_count(p_ws uuid, p_rule jsonb) returns integer
language plpgsql stable security definer set search_path = mail, public as $$
declare
  n int;
begin
  perform audience_may(p_ws);
  execute format('select count(*) from mail.contacts c where c.workspace_id = %L and %s', p_ws, segment_sql(p_ws, p_rule)) into n;
  return n;
end;
$$;

create function mail.segment_save(p_ws uuid, p_id uuid, p_name text, p_rule jsonb) returns uuid
language plpgsql security definer set search_path = mail, public as $$
declare
  n text := left(btrim(coalesce(p_name, '')), 80);
  sid uuid;
begin
  perform audience_may(p_ws);
  if n = '' then raise exception 'Name the segment'; end if;
  perform segment_sql(p_ws, p_rule);
  if exists (select 1 from segments where workspace_id = p_ws and lower(name) = lower(n) and id is distinct from p_id) then raise exception 'Another segment has that name'; end if;
  if p_id is null then
    if (select count(*) from segments where workspace_id = p_ws) >= 100 then raise exception 'Up to 100 segments'; end if;
    insert into segments (workspace_id, name, rule, created_by) values (p_ws, n, p_rule, auth.uid()) returning id into sid;
  else
    update segments set name = n, rule = p_rule, updated_at = now() where id = p_id and workspace_id = p_ws returning id into sid;
    if sid is null then raise exception 'Segment not found'; end if;
  end if;
  return sid;
end;
$$;

create function mail.segment_delete(p_ws uuid, p_id uuid) returns boolean
language plpgsql security definer set search_path = mail, public as $$
begin
  perform audience_may(p_ws);
  delete from segments where id = p_id and workspace_id = p_ws;
  return found;
end;
$$;

-- Lists ---------------------------------------------------------------------------------------------------------------

create function mail.list_save(p_ws uuid, p_id uuid, p_name text) returns uuid
language plpgsql security definer set search_path = mail, public as $$
declare
  n text := left(btrim(coalesce(p_name, '')), 80);
  lid uuid;
begin
  perform audience_may(p_ws);
  if n = '' then raise exception 'Name the list'; end if;
  if exists (select 1 from lists where workspace_id = p_ws and lower(name) = lower(n) and id is distinct from p_id) then raise exception 'Another list has that name'; end if;
  if p_id is null then
    if (select count(*) from lists where workspace_id = p_ws) >= 200 then raise exception 'Up to 200 lists'; end if;
    insert into lists (workspace_id, name, created_by) values (p_ws, n, auth.uid()) returning id into lid;
  else
    update lists set name = n, updated_at = now() where id = p_id and workspace_id = p_ws returning id into lid;
    if lid is null then raise exception 'List not found'; end if;
  end if;
  return lid;
end;
$$;

-- The people on it stay in the audience.
create function mail.list_delete(p_ws uuid, p_id uuid) returns boolean
language plpgsql security definer set search_path = mail, public as $$
begin
  perform audience_may(p_ws);
  if exists (select 1 from segments s, jsonb_array_elements(s.rule->'conds') x where s.workspace_id = p_ws and x->>'kind' = 'list' and x->>'value' = p_id::text) then
    raise exception 'A segment uses this list. Change the segment first.';
  end if;
  delete from lists where id = p_id and workspace_id = p_ws;
  return found;
end;
$$;

create function mail.list_members_set(p_ws uuid, p_list uuid, p_contacts uuid[], p_on boolean) returns integer
language plpgsql security definer set search_path = mail, public as $$
declare
  n int;
begin
  perform audience_may(p_ws);
  if not exists (select 1 from lists where id = p_list and workspace_id = p_ws) then raise exception 'List not found'; end if;
  if cardinality(p_contacts) > 5000 then raise exception 'Up to 5,000 contacts at a time'; end if;
  if p_on then
    insert into list_members (workspace_id, list_id, contact_id) select p_ws, p_list, id from contacts where workspace_id = p_ws and id = any (p_contacts) on conflict do nothing;
  else
    delete from list_members where list_id = p_list and contact_id = any (p_contacts);
  end if;
  get diagnostics n = row_count;
  if n > 0 then update lists set updated_at = now() where id = p_list; end if;
  return n;
end;
$$;

-- Contacts ------------------------------------------------------------------------------------------------------------

-- Add or update up to 2,000 people. A blank never clears what's there. `unsubscribed` blocks the address from campaigns,
-- so someone who left in the tool a file came from stays left; nothing here ever unblocks one.
create function mail.contacts_import(p_ws uuid, p_source text, p_list uuid, p_rows jsonb) returns jsonb
language plpgsql security definer set search_path = mail, public as $$
declare
  given int;
  valid int;
  clean jsonb;
  good int;
  added int;
  total int;
  gone int;
begin
  perform audience_may(p_ws);
  if p_source = 'bought' then raise exception 'Bought and rented lists can''t be imported. These people didn''t ask to hear from you.'; end if;
  if p_source is null or p_source not in ('manual', 'api', 'signups', 'event', 'customers', 'crm', 'partner') then raise exception 'Pick where these contacts came from'; end if;
  if jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows) > 2000 then raise exception 'Up to 2,000 contacts at a time'; end if;
  if p_list is not null and not exists (select 1 from lists where id = p_list and workspace_id = p_ws) then raise exception 'List not found'; end if;
  given := jsonb_array_length(p_rows);
  -- One import of a workspace at a time, so two never count the limit apart or wait on each other's rows.
  perform pg_advisory_xact_lock(hashtextextended('contacts:' || p_ws::text, 0));

  -- Two rows for one address become one: the last value given for each field wins, and one row saying they left is enough.
  with x as (select contact_email(v->>'email') e, v, o from jsonb_array_elements(p_rows) with ordinality t(v, o)),
  tops as (select e, jsonb_object_agg(k, btrim(val) order by o) r from x, jsonb_each_text(v) z(k, val)
    where e is not null and k in ('email', 'first_name', 'last_name', 'company', 'title') and btrim(coalesce(val, '')) <> '' group by e),
  own as (select e, jsonb_object_agg(k, val order by o) f from x, jsonb_each_text(case when jsonb_typeof(v->'fields') = 'object' then v->'fields' else '{}' end) z(k, val)
    where e is not null and btrim(coalesce(val, '')) <> '' group by e),
  gone as (select distinct e from x where e is not null and lower(coalesce(v->>'unsubscribed', '')) = 'true')
  select coalesce(jsonb_agg(tops.r || jsonb_build_object('email', e, 'fields', contact_fields(own.f), 'gone', gone.e is not null) order by e), '[]'), count(*)
  into clean, good from tops left join own using (e) left join gone using (e);
  select count(*) into valid from jsonb_array_elements(p_rows) v where contact_email(v->>'email') is not null;

  with put as (
    insert into contacts as c (workspace_id, email, first_name, last_name, company, title, fields, source)
    select p_ws, r->>'email', left(r->>'first_name', 100), left(r->>'last_name', 100), left(r->>'company', 200), left(r->>'title', 200), r->'fields', p_source
    from jsonb_array_elements(clean) r order by r->>'email'
    on conflict (workspace_id, email) do update set
      first_name = coalesce(excluded.first_name, c.first_name), last_name = coalesce(excluded.last_name, c.last_name), company = coalesce(excluded.company, c.company),
      title = coalesce(excluded.title, c.title), fields = contact_fields(c.fields || excluded.fields), updated_at = now()
    returning (xmax = 0) as fresh
  )
  select count(*) filter (where fresh) into added from put;
  select count(*) into total from contacts where workspace_id = p_ws;
  if added > 0 and total > 1000000 then raise exception 'A workspace can have up to 1,000,000 contacts'; end if;

  if p_list is not null then
    insert into list_members (workspace_id, list_id, contact_id)
    select p_ws, p_list, c.id from contacts c join jsonb_array_elements(clean) r on r->>'email' = c.email where c.workspace_id = p_ws on conflict do nothing;
    update lists set updated_at = now() where id = p_list;
  end if;

  select count(*) into gone from jsonb_array_elements(clean) r where (r->>'gone')::boolean;
  if gone > 0 then
    perform suppress(p_ws, 'import', (select jsonb_agg(jsonb_build_object('email_clean', r->>'email', 'reason', 'unsubscribed')) from jsonb_array_elements(clean) r where (r->>'gone')::boolean));
  end if;
  return jsonb_build_object('added', added, 'updated', good - added, 'invalid', given - valid, 'unsubscribed', gone);
end;
$$;

-- One person, by hand. A new one with an address that's already here updates that one. `lists` adds to those lists.
create function mail.contact_save(p_ws uuid, p_id uuid, p_values jsonb) returns uuid
language plpgsql security definer set search_path = mail, public as $$
declare
  em text := contact_email(p_values->>'email');
  cid uuid := p_id;
begin
  perform audience_may(p_ws);
  if jsonb_typeof(p_values) is distinct from 'object' then raise exception 'Send an object'; end if;
  if (p_id is null or p_values ? 'email') and em is null then raise exception 'Enter a valid email address'; end if;
  if p_id is null then
    perform contacts_import(p_ws, 'manual', null, jsonb_build_array(p_values - 'unsubscribed'));
    select id into cid from contacts where workspace_id = p_ws and email = em;
  else
    if em is not null and exists (select 1 from contacts where workspace_id = p_ws and email = em and id <> p_id) then raise exception 'Another contact has that address'; end if;
    -- Here a blank clears.
    update contacts set email = coalesce(em, email),
      first_name = case when p_values ? 'first_name' then nullif(left(btrim(p_values->>'first_name'), 100), '') else first_name end,
      last_name = case when p_values ? 'last_name' then nullif(left(btrim(p_values->>'last_name'), 100), '') else last_name end,
      company = case when p_values ? 'company' then nullif(left(btrim(p_values->>'company'), 200), '') else company end,
      title = case when p_values ? 'title' then nullif(left(btrim(p_values->>'title'), 200), '') else title end,
      fields = case when p_values ? 'fields' then contact_fields(p_values->'fields') else fields end, updated_at = now()
    where id = p_id and workspace_id = p_ws;
    if not found then raise exception 'Contact not found'; end if;
  end if;
  if jsonb_typeof(p_values->'lists') = 'array' then
    insert into list_members (workspace_id, list_id, contact_id)
    select p_ws, l.id, cid from lists l where l.workspace_id = p_ws and l.id::text in (select jsonb_array_elements_text(p_values->'lists')) on conflict do nothing;
  end if;
  return cid;
end;
$$;

-- Their blocks stay, so someone who left and is added again later still gets no campaigns.
create function mail.contacts_delete(p_ws uuid, p_ids uuid[]) returns integer
language plpgsql security definer set search_path = mail, public as $$
declare
  n int;
begin
  perform audience_may(p_ws);
  if cardinality(p_ids) > 5000 then raise exception 'Up to 5,000 contacts at a time'; end if;
  delete from contacts where workspace_id = p_ws and id = any (p_ids);
  get diagnostics n = row_count;
  return n;
end;
$$;

-- What the screens read -----------------------------------------------------------------------------------------------

create function mail.audience_overview(p_ws uuid) returns jsonb
language plpgsql stable security definer set search_path = mail, public as $$
declare
  s record;
  n int;
  segs jsonb := '[]';
begin
  perform audience_may(p_ws);
  for s in select * from segments where workspace_id = p_ws order by lower(name) loop
    begin
      n := segment_count(p_ws, s.rule);
    exception when raise_exception then
      n := null;
    end;
    segs := segs || jsonb_build_object('id', s.id, 'name', s.name, 'rule', s.rule, 'people', n, 'updated_at', s.updated_at);
  end loop;
  return jsonb_build_object(
    'people', (select count(*) from contacts where workspace_id = p_ws),
    'subscribed', (select count(*) from contacts c where c.workspace_id = p_ws and not exists (select 1 from suppressions x where x.workspace_id = p_ws and x.email_clean = c.email)),
    'fields', coalesce((select jsonb_agg(k order by k) from (select distinct jsonb_object_keys(fields) k from (select fields from contacts where workspace_id = p_ws and fields <> '{}' order by created_at desc limit 5000) f limit 100) z), '[]'),
    'lists', coalesce((select jsonb_agg(jsonb_build_object('id', l.id, 'name', l.name, 'updated_at', l.updated_at,
      'people', (select count(*) from list_members lm where lm.list_id = l.id)) order by lower(l.name)) from lists l where l.workspace_id = p_ws), '[]'),
    'segments', segs);
end;
$$;

-- A page of people, newest first, after the last one shown (p_before, p_before_id). `total` is everyone that matches.
create function mail.contacts_page(p_ws uuid, p_list uuid default null, p_segment uuid default null, p_q text default '', p_before timestamptz default null, p_before_id uuid default null, p_limit integer default 50) returns jsonb
language plpgsql stable security definer set search_path = mail, public as $$
declare
  w text := format('c.workspace_id = %L', p_ws);
  q text := lower(btrim(coalesce(p_q, '')));
  total int;
  out jsonb;
begin
  perform audience_may(p_ws);
  if p_list is not null then w := w || ' and ' || audience_sql(p_ws, jsonb_build_object('lists', jsonb_build_array(p_list))); end if;
  if p_segment is not null then w := w || ' and ' || audience_sql(p_ws, jsonb_build_object('segments', jsonb_build_array(p_segment))); end if;
  if q <> '' then
    w := w || format(' and position(%L in lower(c.email || '' '' || coalesce(c.first_name, '''') || '' '' || coalesce(c.last_name, '''') || '' '' || coalesce(c.company, ''''))) > 0', left(q, 100));
  end if;
  execute 'select count(*) from mail.contacts c where ' || w into total;
  if p_before is not null then w := w || format(' and (c.created_at, c.id) < (%L::timestamptz, %L::uuid)', p_before, p_before_id); end if;
  execute format('select coalesce(jsonb_agg(to_jsonb(p) order by p.created_at desc, p.id desc), ''[]'') from (
    select c.id, c.email, c.first_name, c.last_name, c.company, c.title, c.fields, c.source, c.created_at,
      (select x.reason from mail.suppressions x where x.workspace_id = c.workspace_id and x.email_clean = c.email) as blocked
    from mail.contacts c where %s order by c.created_at desc, c.id desc limit %s) p', w, least(greatest(coalesce(p_limit, 50), 1), 500)) into out;
  return jsonb_build_object('total', total, 'rows', out);
end;
$$;

-- One person: their lists, and the last 50 emails to them.
create function mail.contact_activity(p_ws uuid, p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = mail, public as $$
declare
  c contacts;
begin
  perform audience_may(p_ws);
  select * into c from contacts where id = p_id and workspace_id = p_ws;
  if c.id is null then raise exception 'Contact not found'; end if;
  return jsonb_build_object(
    'contact', to_jsonb(c),
    'blocked', (select x.reason from suppressions x where x.workspace_id = p_ws and x.email_clean = c.email),
    'lists', coalesce((select jsonb_agg(jsonb_build_object('id', l.id, 'name', l.name) order by lower(l.name)) from list_members lm join lists l on l.id = lm.list_id where lm.contact_id = c.id), '[]'),
    'emails', coalesce((select jsonb_agg(to_jsonb(m) order by m.at desc) from (
      select x.id, e.name, x.status, x.skip_reason, coalesce(x.sent_at, x.created_at) as at, case when not x.bot_open then x.first_open_at end as opened_at, x.first_click_at as clicked_at
      from email_messages x join emails e on e.id = x.email_id where x.workspace_id = p_ws and x.to_email = c.email and not x.test
      order by coalesce(x.sent_at, x.created_at) desc limit 50) m), '[]'));
end;
$$;

-- The API's scopes, with contacts.
create or replace function mail.api_scopes() returns text[]
language sql immutable set search_path to 'mail', 'public' as $$
  select array['emails:send', 'emails:read', 'contacts:read', 'contacts:write', 'blocked:read', 'blocked:write', 'webhooks:read', 'webhooks:write'];
$$;

-- Nothing for people who aren't signed in, and no direct writes for people who are.
revoke all on mail.contacts, mail.lists, mail.list_members, mail.segments from anon, authenticated;
grant select on mail.contacts, mail.lists, mail.list_members, mail.segments to authenticated;
grant all on mail.contacts, mail.lists, mail.list_members, mail.segments to service_role;
revoke all on function mail.audience_may(uuid), mail.contact_email(text), mail.contact_fields(jsonb), mail.segment_sql(uuid, jsonb),
  mail.audience_sql(uuid, jsonb), mail.contacts_in(uuid, jsonb), mail.segment_count(uuid, jsonb),
  mail.segment_save(uuid, uuid, text, jsonb), mail.segment_delete(uuid, uuid), mail.list_save(uuid, uuid, text),
  mail.list_delete(uuid, uuid), mail.list_members_set(uuid, uuid, uuid[], boolean), mail.contacts_import(uuid, text, uuid, jsonb),
  mail.contact_save(uuid, uuid, jsonb), mail.contacts_delete(uuid, uuid[]), mail.audience_overview(uuid),
  mail.contacts_page(uuid, uuid, uuid, text, timestamptz, uuid, integer), mail.contact_activity(uuid, uuid)
  from public, anon, authenticated;
grant execute on function mail.audience_may(uuid), mail.contact_email(text), mail.contact_fields(jsonb), mail.segment_sql(uuid, jsonb),
  mail.audience_sql(uuid, jsonb), mail.contacts_in(uuid, jsonb), mail.segment_count(uuid, jsonb),
  mail.segment_save(uuid, uuid, text, jsonb), mail.segment_delete(uuid, uuid), mail.list_save(uuid, uuid, text),
  mail.list_delete(uuid, uuid), mail.list_members_set(uuid, uuid, uuid[], boolean), mail.contacts_import(uuid, text, uuid, jsonb),
  mail.contact_save(uuid, uuid, jsonb), mail.contacts_delete(uuid, uuid[]), mail.audience_overview(uuid),
  mail.contacts_page(uuid, uuid, uuid, text, timestamptz, uuid, integer), mail.contact_activity(uuid, uuid)
  to service_role;
grant execute on function mail.segment_count(uuid, jsonb), mail.segment_save(uuid, uuid, text, jsonb), mail.segment_delete(uuid, uuid),
  mail.list_save(uuid, uuid, text), mail.list_delete(uuid, uuid), mail.list_members_set(uuid, uuid, uuid[], boolean),
  mail.contacts_import(uuid, text, uuid, jsonb), mail.contact_save(uuid, uuid, jsonb), mail.contacts_delete(uuid, uuid[]),
  mail.audience_overview(uuid), mail.contacts_page(uuid, uuid, uuid, text, timestamptz, uuid, integer), mail.contact_activity(uuid, uuid)
  to authenticated;
notify pgrst, 'reload schema';
