-- Plans by volume: every plan has everything, and what you pay follows the emails you send a month. Replaces Growth, Pro
-- and Scale with a ladder. The numbers are the same as src/lib/plans.ts (tests/plans.test.ts).

alter table public.workspaces drop constraint workspaces_plan_check;
update public.workspaces set plan = case plan when 'growth' then '10k' when 'pro' then '50k' when 'scale' then '250k' else plan end
where plan in ('growth', 'pro', 'scale');
alter table public.workspaces add constraint workspaces_plan_check
  check (plan = any (array['free', '10k', '25k', '50k', '100k', '250k', '500k', '1m']));

create or replace function mail.plan_norm(p_plan text) returns text
    language sql immutable
    set search_path to 'mail', 'public'
    as $$
  select case when p_plan in ('10k', '25k', '50k', '100k', '250k', '500k', '1m') then p_plan else 'free' end;
$$;

create or replace function mail.tx_month_cap(p_plan text) returns integer
    language sql immutable
    set search_path to 'mail', 'public'
    as $$
  select case plan_norm(p_plan) when '10k' then 10000 when '25k' then 25000 when '50k' then 50000 when '100k' then 100000
    when '250k' then 250000 when '500k' then 500000 when '1m' then 1000000 else 100 end;
$$;

create or replace function mail.api_rate_plan(p_plan text, out per_s integer, out burst integer) returns record
    language sql immutable
    set search_path to 'mail', 'public'
    as $$
  select case plan_norm(p_plan) when '10k' then 2 when '25k' then 5 when '50k' then 10 when '100k' then 15
      when '250k' then 30 when '500k' then 40 when '1m' then 50 else 1 end,
    case plan_norm(p_plan) when '50k' then 5 when '100k' then 5 when '250k' then 10 when '500k' then 10 when '1m' then 10 else 3 end;
$$;
