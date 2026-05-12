create extension if not exists pgcrypto;

create table if not exists public.daily_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  challenge_date date not null,
  brain_sharpness integer not null,
  accuracy integer not null,
  solve_time_seconds integer not null,
  mistakes integer not null,
  hints_used integer not null,
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard', 'expert')),
  streak integer not null default 1,
  city text not null,
  created_at timestamptz not null default now(),
  constraint daily_results_user_day_key unique (user_id, challenge_date)
);

create index if not exists daily_results_challenge_date_idx
on public.daily_results (challenge_date, brain_sharpness desc, solve_time_seconds asc);

create index if not exists daily_results_city_idx
on public.daily_results (city, brain_sharpness desc, solve_time_seconds asc);

create index if not exists daily_results_user_idx
on public.daily_results (user_id);

alter table public.daily_results enable row level security;

drop policy if exists "Users can read leaderboard data" on public.daily_results;
create policy "Users can read leaderboard data"
on public.daily_results
for select
to authenticated
using (true);

drop policy if exists "Users can insert their own daily results" on public.daily_results;
create policy "Users can insert their own daily results"
on public.daily_results
for insert
to authenticated
with check (auth.uid() = user_id);
