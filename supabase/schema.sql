create table if not exists reports (
  id text primary key,
  lines jsonb not null,
  result jsonb not null,
  created_at timestamptz not null default now()
);
create table if not exists leads (
  id bigserial primary key,
  email text not null,
  company text,
  role text,
  spend_band text,
  report_id text references reports(id),
  wants_call boolean not null default false,
  price_alerts boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists daily_spend (
  day date primary key,
  cents int not null default 0
);
-- Atomic increment: concurrent requests cannot slip past the cap.
create or replace function increment_spend(p_day date, p_cents int) returns int
language plpgsql as $$
declare total int;
begin
  insert into daily_spend(day, cents) values (p_day, p_cents)
  on conflict (day) do update set cents = daily_spend.cents + p_cents
  returning cents into total;
  return total;
end $$;
-- Server uses the service-role key (bypasses RLS). Deny everything else.
alter table reports enable row level security;
alter table leads enable row level security;
alter table daily_spend enable row level security;
