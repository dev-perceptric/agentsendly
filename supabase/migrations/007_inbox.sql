-- The Inbox: what people answer to a workspace's emails, and what the team writes back.
--
--   a conversation  starts when someone answers an email. It holds everything after that: their messages, our answers and
--                   the team's private notes
--   an address      a campaign's or an automation's email gets the Reply-To r-<message id>@REPLY_DOMAIN when the Inbox is on
--                   and nobody chose another one (the claims below say so with `inbox`; the worker writes the address). An
--                   API send still asks for it itself (`replies`), and its webhooks go on as before
--   which one       the address says which message was answered: the email that started a conversation, or one of our answers
--   an answer       is a transactional send with its own body, so the plan's count, blocked addresses, Logs and "never twice"
--                   are the same as for any other
--   automatic ones  (out-of-office notes) never start a conversation or open one again
--   files           are in the private "inbox" bucket, one folder for each workspace

set check_function_bodies = false;

alter table mail.send_settings
  add column inbox_on boolean not null default false,
  -- The emails row every answer is a send of. It has no slug, so it isn't in Emails.
  add column inbox_email uuid references mail.emails(id) on delete set null;

create table mail.inbox_conversations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  -- The email that was answered.
  message_id uuid references mail.email_messages(id) on delete set null,
  -- Who we wrote to, and where that email came from. Kept here: a send's own details are deleted after 30 days.
  to_email text not null check (length(to_email) <= 254),
  from_email text not null check (length(from_email) <= 254),
  from_name text check (length(from_name) <= 100),
  -- Who answered.
  email text not null check (length(email) <= 254),
  name text check (length(name) <= 500),
  subject text not null default '' check (length(subject) <= 500),
  state text not null default 'open' check (state in ('open', 'done', 'spam')),
  assignee uuid,
  -- The last message was theirs, so it's our turn.
  waiting boolean not null default true,
  last_text text not null default '' check (length(last_text) <= 300),
  last_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (workspace_id, message_id)
);
create index inbox_conversations_list on mail.inbox_conversations (workspace_id, state, last_at desc, id desc);

create table mail.inbox_messages (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  conversation_id uuid not null references mail.inbox_conversations(id) on delete cascade,
  kind text not null check (kind in ('in', 'out', 'note')),
  -- 'in': the message Amazon told us about, so a repeat adds nothing. 'out': the answer's key.
  ref text check (length(ref) <= 200),
  -- 'out': the send.
  message_id uuid references mail.email_messages(id) on delete set null,
  -- 'out' and 'note': who wrote it.
  author uuid,
  from_email text check (length(from_email) <= 254),
  from_name text check (length(from_name) <= 500),
  to_email text check (length(to_email) <= 254),
  subject text not null default '' check (length(subject) <= 500),
  text text not null default '' check (length(text) <= 100000),
  html text check (length(html) <= 200000),
  -- The email's own Message-ID and the ones before it, so an answer stays in the same thread.
  header_id text check (length(header_id) <= 500),
  refs text check (length(refs) <= 4000),
  verified boolean not null default false,
  spam boolean not null default false,
  auto boolean not null default false,
  created_at timestamptz not null default now()
);
create index inbox_messages_conversation on mail.inbox_messages (conversation_id, created_at);
create unique index inbox_messages_ref on mail.inbox_messages (conversation_id, ref) where ref is not null;
create index inbox_messages_message on mail.inbox_messages (message_id) where message_id is not null;

create table mail.inbox_files (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  item_id uuid not null references mail.inbox_messages(id) on delete cascade,
  name text not null check (length(name) between 1 and 200),
  type text check (length(type) <= 200),
  size integer not null default 0 check (size >= 0),
  -- Where it's kept. Null when only its name came through.
  path text check (length(path) <= 300),
  created_at timestamptz not null default now()
);
create index inbox_files_item on mail.inbox_files (item_id);

alter table mail.inbox_conversations enable row level security;
alter table mail.inbox_messages enable row level security;
alter table mail.inbox_files enable row level security;
create policy "members read" on mail.inbox_conversations for select to authenticated using (workspace_id = any ((select mail.my_workspaces())::uuid[]));
create policy "members read" on mail.inbox_messages for select to authenticated using (workspace_id = any ((select mail.my_workspaces())::uuid[]));
create policy "members read" on mail.inbox_files for select to authenticated using (workspace_id = any ((select mail.my_workspaces())::uuid[]));

-- Files people send with an answer. Private: a member gets a link that works for a minute.
insert into storage.buckets (id, name, public, file_size_limit) values ('inbox', 'inbox', false, 41943040)
on conflict (id) do nothing;

-- Coming in ---------------------------------------------------------------------------------------------------------------

-- The conversation a message belongs to, when there is one: it started it, or it's one of our answers.
create function mail.inbox_of(p_message uuid) returns uuid
language sql stable security definer set search_path = mail, public as $$
  select coalesce((select conversation_id from inbox_messages where message_id = p_message and kind = 'out' limit 1),
    (select id from inbox_conversations where message_id = p_message limit 1));
$$;

-- The workspace whose Inbox takes an answer to this message, or null. A campaign's or an automation's email only has our
-- address because the Inbox was on when it went, so its answers still come in after it's off: nowhere else would show them.
create function mail.inbox_wants(p_message uuid, p_auto boolean) returns uuid
language sql stable security definer set search_path = mail, public as $$
  select m.workspace_id from email_messages m left join send_settings s on s.workspace_id = m.workspace_id
  where m.id = p_message and (inbox_of(m.id) is not null or (not p_auto and (not m.tx or coalesce(s.inbox_on, false))));
$$;

-- One answer that came in: told to the webhooks of an API send (tx_reply), and kept in the Inbox. p_kept holds what the
-- webhook doesn't carry: { refs, files: [{ name, type, size, path }] }. A repeat of the same one changes nothing.
create function mail.inbox_take(p_message uuid, p_ref text, p_reply jsonb, p_kept jsonb default '{}') returns jsonb
language plpgsql security definer set search_path = mail, public as $$
declare
  told int := tx_reply(p_message, p_ref, p_reply);
  auto_ boolean := coalesce((p_reply->>'auto')::boolean, false);
  spam_ boolean := coalesce((p_reply->>'spam')::boolean, false);
  who text := left(coalesce(nullif(p_reply->>'from', ''), ''), 254);
  txt text := left(coalesce(p_reply->>'text', ''), 100000);
  m email_messages;
  e emails;
  s send_settings;
  c inbox_conversations;
  item uuid;
begin
  if inbox_wants(p_message, auto_) is null then return jsonb_build_object('told', told, 'kept', false); end if;
  -- Two answers to the same email at once make one conversation.
  perform pg_advisory_xact_lock(hashtextextended('inbox:' || p_message, 0));
  select * into m from email_messages where id = p_message;
  select * into c from inbox_conversations where id = inbox_of(p_message) for update;
  if c.id is null then
    -- An automatic one that came while the lock was waited for, or the conversation was deleted in between.
    if auto_ then return jsonb_build_object('told', told, 'kept', false); end if;
    select * into e from emails where id = m.email_id;
    select * into s from send_settings where workspace_id = m.workspace_id;
    insert into inbox_conversations (workspace_id, message_id, to_email, from_email, from_name, email, name, subject, state)
    values (m.workspace_id, m.id, m.to_email, lower(coalesce(m.tx_extra->>'from', e.from_email, s.from_email, '')), left(coalesce(m.from_name, e.from_name, s.from_name), 100),
      coalesce(nullif(who, ''), m.to_email), left(nullif(p_reply->>'from_name', ''), 500), left(coalesce(p_reply->>'subject', ''), 500), case when spam_ then 'spam' else 'open' end)
    returning * into c;
  end if;
  if exists (select 1 from inbox_messages where conversation_id = c.id and (ref = p_ref or (kind = 'in' and header_id = left(p_reply->>'message_id', 500)))) then
    return jsonb_build_object('told', told, 'kept', true, 'repeat', true, 'id', c.id);
  end if;
  -- Someone's broken mail server, or someone unkind, can't fill the workspace.
  if (select count(*) from inbox_messages where conversation_id = c.id and kind = 'in') >= 500 then return jsonb_build_object('told', told, 'kept', false); end if;
  insert into inbox_messages (workspace_id, conversation_id, kind, ref, from_email, from_name, subject, text, html, header_id, refs, verified, spam, auto)
  values (c.workspace_id, c.id, 'in', p_ref, nullif(who, ''), left(nullif(p_reply->>'from_name', ''), 500), left(coalesce(p_reply->>'subject', ''), 500), txt,
    left(p_reply->>'html', 200000), left(p_reply->>'message_id', 500), right(p_kept->>'refs', 4000), coalesce((p_reply->>'verified')::boolean, false), spam_, auto_)
  returning id into item;
  insert into inbox_files (workspace_id, item_id, name, type, size, path)
  select c.workspace_id, item, left(coalesce(nullif(btrim(f->>'name'), ''), 'File'), 200), left(f->>'type', 200), coalesce((f->>'size')::int, 0), f->>'path'
  from jsonb_array_elements(coalesce(p_kept->'files', '[]')) f limit 50;
  -- An automatic note is in the story, but nobody has to do anything about it. What the team called spam stays there.
  if not auto_ then
    update inbox_conversations set state = case when state = 'spam' then 'spam' else 'open' end, waiting = true, last_at = now(),
      last_text = left(btrim(regexp_replace(txt, '\s+', ' ', 'g')), 300) where id = c.id;
  end if;
  return jsonb_build_object('told', told, 'kept', true, 'repeat', false, 'id', c.id);
end;
$$;

-- What the team does ------------------------------------------------------------------------------------------------------

create function mail.inbox_switch(p_ws uuid, p_by uuid, p_on boolean) returns void
language plpgsql security definer set search_path = mail, public as $$
begin
  perform send_settings_of(p_ws);
  update send_settings set inbox_on = p_on, updated_at = now() where workspace_id = p_ws and inbox_on <> p_on;
  if found then insert into audit_log (workspace_id, actor, action) values (p_ws, p_by, case when p_on then 'inbox.on' else 'inbox.off' end); end if;
end;
$$;

create function mail.inbox_row(p_ws uuid, p_id uuid) returns mail.inbox_conversations
language plpgsql security definer set search_path = mail, public as $$
declare
  c inbox_conversations;
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  select * into c from inbox_conversations where id = p_id and workspace_id = p_ws for update;
  if c.id is null then raise exception 'Conversation not found'; end if;
  return c;
end;
$$;

create function mail.inbox_state(p_ws uuid, p_id uuid, p_state text) returns void
language plpgsql security definer set search_path = mail, public as $$
declare
  c inbox_conversations := inbox_row(p_ws, p_id);
begin
  if p_state is null or p_state not in ('open', 'done', 'spam') then raise exception 'Pick open, done or spam'; end if;
  update inbox_conversations set state = p_state where id = c.id;
end;
$$;

create function mail.inbox_assign(p_ws uuid, p_id uuid, p_user uuid) returns void
language plpgsql security definer set search_path = mail, public as $$
declare
  c inbox_conversations := inbox_row(p_ws, p_id);
begin
  if p_user is not null and not exists (select 1 from workspace_members where workspace_id = p_ws and user_id = p_user) then raise exception 'They''re not in this workspace'; end if;
  update inbox_conversations set assignee = p_user where id = c.id;
end;
$$;

-- A note only the team sees. It isn't an answer, so whose turn it is stays the same.
create function mail.inbox_note(p_ws uuid, p_id uuid, p_text text) returns uuid
language plpgsql security definer set search_path = mail, public as $$
declare
  c inbox_conversations := inbox_row(p_ws, p_id);
  t text := btrim(coalesce(p_text, ''));
  r uuid;
begin
  if t = '' then raise exception 'Write the note first'; end if;
  if length(t) > 10000 then raise exception 'Up to 10,000 characters'; end if;
  if (select count(*) from inbox_messages where conversation_id = c.id and kind = 'note') >= 500 then raise exception 'Up to 500 notes'; end if;
  insert into inbox_messages (workspace_id, conversation_id, kind, author, text) values (p_ws, c.id, 'note', auth.uid(), t) returning id into r;
  return r;
end;
$$;

-- For the server alone, which writes the email (src/mail/lib/inbox). In one transaction with the send, so what the
-- conversation shows is what went. p_mail: { to, subject, text, body: { html, text }, headers, reply_domain }.
create function mail.inbox_answer(p_ws uuid, p_by uuid, p_id uuid, p_key text, p_mail jsonb, p_done boolean default false) returns jsonb
language plpgsql security definer set search_path = mail, public as $$
declare
  c inbox_conversations;
  s send_settings;
  eid uuid;
  to_ text := lower(btrim(coalesce(p_mail->>'to', '')));
  t text := btrim(coalesce(p_mail->>'text', ''));
  r jsonb;
begin
  select * into c from inbox_conversations where id = p_id and workspace_id = p_ws for update;
  if c.id is null then raise exception 'Conversation not found'; end if;
  if t = '' then raise exception 'Write your answer first'; end if;
  if length(t) > 50000 then raise exception 'Up to 50,000 characters'; end if;
  -- The Inbox answers. It can't write to someone who isn't in the conversation.
  if to_ <> c.to_email and not exists (select 1 from inbox_messages where conversation_id = c.id and kind = 'in' and from_email = to_) then
    raise exception 'They''re not in this conversation';
  end if;
  s := send_settings_of(p_ws);
  perform pg_advisory_xact_lock(hashtextextended('inbox_email:' || p_ws, 0));
  select x.id into eid from send_settings y join emails x on x.id = y.inbox_email and x.status <> 'archived' where y.workspace_id = p_ws;
  if eid is null then
    insert into emails (workspace_id, name, kind, subject, preheader, html, text, status, marketing)
    values (p_ws, 'Inbox answer', 'transactional', 'Inbox answer', '', '', '', 'draft', false) returning id into eid;
    update send_settings set inbox_email = eid where workspace_id = p_ws;
  end if;
  r := transactional_send_v2(p_ws, eid, to_, '{}', 'inbox:' || p_key, null, jsonb_strip_nulls(jsonb_build_object(
    'from', c.from_email, 'from_name', c.from_name, 'subject', p_mail->'subject', 'body', p_mail->'body', 'headers', p_mail->'headers', 'reply_domain', p_mail->'reply_domain')), null);
  if (r->>'repeat')::boolean then return r; end if;
  if r->>'status' = 'skipped' then raise exception 'This address is in Blocked, so it can''t be written to'; end if;
  insert into inbox_messages (workspace_id, conversation_id, kind, ref, message_id, author, from_email, from_name, to_email, subject, text)
  values (p_ws, c.id, 'out', p_key, (r->>'id')::uuid, p_by, c.from_email, c.from_name, to_, left(coalesce(p_mail->>'subject', ''), 500), t);
  update inbox_conversations set state = case when p_done then 'done' else 'open' end, waiting = false, last_at = now(),
    last_text = left(regexp_replace(t, '\s+', ' ', 'g'), 300) where id = c.id;
  return r;
end;
$$;

-- For the server alone, which then deletes the files. Answers that went out stay in Logs.
create function mail.inbox_delete(p_ws uuid, p_id uuid) returns text[]
language plpgsql security definer set search_path = mail, public as $$
declare
  paths text[];
begin
  select coalesce(array_agg(f.path) filter (where f.path is not null), '{}') into paths
  from inbox_files f join inbox_messages i on i.id = f.item_id where i.conversation_id = p_id and i.workspace_id = p_ws;
  delete from inbox_conversations where id = p_id and workspace_id = p_ws;
  if not found then raise exception 'Conversation not found'; end if;
  return paths;
end;
$$;

-- Reading -----------------------------------------------------------------------------------------------------------------

create function mail.inbox_list(p_ws uuid, p_tab text default 'open', p_q text default '', p_before timestamptz default null, p_before_id uuid default null, p_limit integer default 50) returns jsonb
language plpgsql stable security definer set search_path = mail, public as $$
declare
  me uuid := auth.uid();
  words text := '%' || replace(replace(replace(btrim(coalesce(p_q, '')), '\', '\\'), '%', '\%'), '_', '\_') || '%';
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  return jsonb_build_object(
    'on', coalesce((select inbox_on from send_settings where workspace_id = p_ws), false),
    'any', exists (select 1 from inbox_conversations where workspace_id = p_ws),
    'open', (select count(*) from inbox_conversations where workspace_id = p_ws and state = 'open'),
    'mine', (select count(*) from inbox_conversations where workspace_id = p_ws and state = 'open' and assignee = me),
    'rows', coalesce((select jsonb_agg(to_jsonb(x) order by x.last_at desc, x.id desc) from (
      select c.id, c.email, c.name, c.subject, c.state, c.waiting, c.last_text, c.last_at,
        (select w.user_id from workspace_members w where w.workspace_id = p_ws and w.user_id = c.assignee) as assignee
      from inbox_conversations c
      where c.workspace_id = p_ws and c.state = case when p_tab in ('done', 'spam') then p_tab else 'open' end and (p_tab <> 'mine' or c.assignee = me)
        and (words = '%%' or c.email ilike words or c.name ilike words or c.subject ilike words
          or exists (select 1 from inbox_messages i where i.conversation_id = c.id and i.text ilike words))
        and (p_before is null or (c.last_at, c.id) < (p_before, p_before_id))
      order by c.last_at desc, c.id desc limit least(greatest(coalesce(p_limit, 50), 1), 100)) x), '[]'));
end;
$$;

-- One conversation: the email that started it, everything since, and who they are in Audience.
create function mail.inbox_get(p_ws uuid, p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = mail, public as $$
declare
  c inbox_conversations;
begin
  if not is_member(p_ws) then raise exception 'Workspace not found'; end if;
  select * into c from inbox_conversations where id = p_id and workspace_id = p_ws;
  if c.id is null then return null; end if;
  return jsonb_build_object(
    'conversation', to_jsonb(c) || jsonb_build_object('assignee', (select w.user_id from workspace_members w where w.workspace_id = p_ws and w.user_id = c.assignee)),
    'first', (select jsonb_build_object('id', m.id, 'email_id', e.id, 'kind', e.kind, 'name', e.name, 'subject', coalesce(m.tx_extra->>'subject', e.subject), 'at', coalesce(m.sent_at, m.created_at),
        'campaign', (select k.email_id from campaigns k where k.email_id = e.id), 'automation', (select l.automation_id from automation_emails l where l.email_id = e.id))
      from email_messages m join emails e on e.id = m.email_id where m.id = c.message_id),
    'items', coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at, x.id) from (
      select i.id, i.kind, i.author, i.from_email, i.from_name, i.to_email, i.subject, i.text, i.html, i.verified, i.spam, i.auto, i.created_at, i.message_id, m.status, m.error, m.skip_reason,
        coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'name', f.name, 'type', f.type, 'size', f.size, 'kept', f.path is not null) order by f.name) from inbox_files f where f.item_id = i.id), '[]') as files
      from inbox_messages i left join email_messages m on m.id = i.message_id where i.conversation_id = c.id order by i.created_at desc, i.id desc limit 1000) x), '[]'),
    'contact', (select jsonb_build_object('id', p.id, 'email', p.email, 'first_name', p.first_name, 'last_name', p.last_name, 'company', p.company, 'title', p.title, 'created_at', p.created_at,
        'lists', coalesce((select jsonb_agg(l.name order by lower(l.name)) from list_members lm join lists l on l.id = lm.list_id where lm.contact_id = p.id), '[]'))
      from contacts p where p.workspace_id = p_ws and p.email in (c.email, c.to_email) order by p.email = c.email desc limit 1),
    'blocked', (select x.reason from suppressions x where x.workspace_id = p_ws and x.email_clean = c.email));
end;
$$;

-- Going out ---------------------------------------------------------------------------------------------------------------
-- The three claims as they were (005, 006), and now they say when the Inbox takes the answers (`inbox`).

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

create or replace function mail.campaign_claim(p_ws uuid, p_limit integer default 14) returns jsonb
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
        coalesce(e.from_name, s.from_name) as from_name, lower(coalesce(e.from_email, s.from_email)) as from_addr, coalesce(e.reply_to, s.reply_to) as reply_to, e.reply_to as own_reply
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
          'reply_to', m.reply_to, 'address', s.address, 'topic', null, 'inbox', s.inbox_on and m.own_reply is null, 'mail_from', d.mail_from,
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

create or replace function mail.automation_claim(p_ws uuid, p_limit integer default 14) returns jsonb
language plpgsql security definer set search_path = mail, public as $$
declare
  s send_settings;
  room int;
  m record;
  g jsonb;
  d sending_domains;
  out jsonb := '[]';
  seen int := 0;
  held uuid[] := '{}';
begin
  perform pg_advisory_xact_lock(hashtextextended('campaign_claim:' || p_ws::text, 0));
  select * into s from send_settings where workspace_id = p_ws;
  if s.workspace_id is null or s.campaigns_paused or workspace_plan(p_ws) = 'free' then return out; end if;
  room := campaign_day_room(p_ws);
  if room <= 0 then return out; end if;
  for m in
    select x.id, x.to_email, x.vars, x.attempts, e.id as email_id, e.subject, e.preheader, e.html, e.text, e.links, e.kind, a.id as automation_id,
      coalesce(e.from_name, s.from_name) as from_name, lower(coalesce(e.from_email, s.from_email)) as from_addr, coalesce(e.reply_to, s.reply_to) as reply_to, e.reply_to as own_reply
    from automations a join automation_emails l on l.automation_id = a.id and l.source_id is not null join emails e on e.id = l.email_id
    join email_messages x on x.workspace_id = p_ws and x.email_id = e.id and not x.tx and x.status = 'queued' and x.send_after <= now()
    where a.workspace_id = p_ws and a.status = 'live'
    order by x.send_after, x.id
    limit least(greatest(coalesce(p_limit, 14), 1), room, 200)
    for update of x skip locked
  loop
    seen := seen + 1;
    continue when m.automation_id = any (held);
    g := email_guard(m.id);
    if g is null and not exists (select 1 from contacts where workspace_id = p_ws and email = m.to_email) then g := '{"reason": "erased"}'; end if;
    if g is null then
      select * into d from send_domain_for(p_ws, m.from_addr, false);
      update email_messages set status = 'sending', claimed_at = now(), attempts = m.attempts + 1 where id = m.id;
      out := out || jsonb_build_array(jsonb_build_object('id', m.id, 'to', m.to_email, 'email_id', m.email_id, 'kind', m.kind, 'marketing', true,
        'subject', m.subject, 'preheader', m.preheader, 'html', m.html, 'text', m.text, 'links', to_jsonb(m.links), 'from_name', m.from_name, 'from_email', m.from_addr,
        'reply_to', m.reply_to, 'address', s.address, 'topic', null, 'inbox', s.inbox_on and m.own_reply is null, 'mail_from', d.mail_from,
        'provider', case when d.provider = 'ses' and (d.ses_status = 'verified' or d.provider_id is null) then 'ses' else 'resend' end,
        'per_second', s.per_second, 'attempts', m.attempts + 1, 'vars', m.vars));
    elsif g ? 'retry_at' then
      update email_messages set send_after = (g->>'retry_at')::timestamptz where id = m.id;
    elsif g->>'reason' = 'no_domain' then
      held := held || m.automation_id;
      perform automation_hold(p_ws, m.automation_id, format('%s isn''t verified in Domains', split_part(m.from_addr, '@', 2)));
    else
      update email_messages set status = 'skipped', skip_reason = g->>'reason' where id = m.id;
    end if;
  end loop;
  -- Null when it only skipped people: there may be more.
  return case when out = '[]' and seen > 0 then null else out end;
end;
$$;

-- Who may do what ---------------------------------------------------------------------------------------------------------

revoke all on mail.inbox_conversations, mail.inbox_messages, mail.inbox_files from anon, authenticated;
grant select on mail.inbox_conversations, mail.inbox_messages, mail.inbox_files to authenticated;
grant all on mail.inbox_conversations, mail.inbox_messages, mail.inbox_files to service_role;
revoke all on function mail.inbox_of(uuid), mail.inbox_wants(uuid, boolean), mail.inbox_take(uuid, text, jsonb, jsonb), mail.inbox_switch(uuid, uuid, boolean), mail.inbox_row(uuid, uuid),
  mail.inbox_state(uuid, uuid, text), mail.inbox_assign(uuid, uuid, uuid), mail.inbox_note(uuid, uuid, text), mail.inbox_answer(uuid, uuid, uuid, text, jsonb, boolean),
  mail.inbox_delete(uuid, uuid), mail.inbox_list(uuid, text, text, timestamptz, uuid, integer), mail.inbox_get(uuid, uuid)
  from public, anon, authenticated;
grant execute on function mail.inbox_of(uuid), mail.inbox_wants(uuid, boolean), mail.inbox_take(uuid, text, jsonb, jsonb), mail.inbox_switch(uuid, uuid, boolean), mail.inbox_row(uuid, uuid),
  mail.inbox_state(uuid, uuid, text), mail.inbox_assign(uuid, uuid, uuid), mail.inbox_note(uuid, uuid, text), mail.inbox_answer(uuid, uuid, uuid, text, jsonb, boolean),
  mail.inbox_delete(uuid, uuid), mail.inbox_list(uuid, text, text, timestamptz, uuid, integer), mail.inbox_get(uuid, uuid)
  to service_role;
grant execute on function mail.inbox_state(uuid, uuid, text), mail.inbox_assign(uuid, uuid, uuid), mail.inbox_note(uuid, uuid, text),
  mail.inbox_list(uuid, text, text, timestamptz, uuid, integer), mail.inbox_get(uuid, uuid)
  to authenticated;
set check_function_bodies = true;
notify pgrst, 'reload schema';
