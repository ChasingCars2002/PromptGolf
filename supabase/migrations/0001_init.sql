-- Prompt Golf · initial schema
-- ---------------------------------------------------------------------------
-- Daily challenges, attempts, and a derived leaderboard view.

create extension if not exists "pgcrypto";

-- Each row is one day's challenge. Exactly one challenge per date.
create table if not exists daily_challenges (
  id text primary key,
  challenge_date date not null unique,
  hole_number int not null,
  title text not null,
  description text,
  target_output text not null,
  validation_mode text not null check (validation_mode in ('strict','semantic','contains')),
  required_substrings text[] default '{}',
  par int not null,
  created_at timestamptz not null default now()
);

-- Each successful (or attempted) submission.
create table if not exists attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  handle text,
  challenge_id text not null references daily_challenges(id) on delete cascade,
  prompt text not null,
  char_count int not null,
  passes int not null,           -- 0..3
  total_runs int not null,       -- typically 3
  band text not null check (band in ('green','yellow','red')),
  created_at timestamptz not null default now()
);

create index if not exists attempts_challenge_idx on attempts(challenge_id, char_count);
create index if not exists attempts_user_idx on attempts(user_id);

-- Daily leaderboard: only Green (3/3) attempts qualify; one row per user/day,
-- using their best (lowest char_count) qualifying attempt.
create or replace view leaderboard_daily as
with qualifying as (
  select
    a.challenge_id,
    coalesce(a.handle, 'anon-' || substr(coalesce(a.user_id::text, a.id::text), 1, 6)) as handle,
    a.char_count as chars,
    a.band,
    row_number() over (
      partition by a.challenge_id, coalesce(a.user_id::text, a.id::text)
      order by a.char_count asc, a.created_at asc
    ) as rn
  from attempts a
  where a.band = 'green'
)
select
  challenge_id,
  rank() over (partition by challenge_id order by chars asc) as rank,
  handle,
  chars,
  band
from qualifying
where rn = 1;

-- Row Level Security
alter table daily_challenges enable row level security;
alter table attempts enable row level security;

-- Anyone (including anon) can read the daily challenge.
drop policy if exists "challenges are public" on daily_challenges;
create policy "challenges are public" on daily_challenges for select using (true);

-- Anyone can read attempts (powers the leaderboard view).
drop policy if exists "attempts are public" on attempts;
create policy "attempts are public" on attempts for select using (true);

-- Authenticated users insert their own attempts.
drop policy if exists "users insert own attempts" on attempts;
create policy "users insert own attempts" on attempts
  for insert
  with check (auth.uid() = user_id or user_id is null);
