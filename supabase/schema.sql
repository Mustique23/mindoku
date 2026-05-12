create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  city text not null,
  rating integer not null default 1000,
  streak_days integer not null default 0,
  is_pro boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles
add column if not exists updated_at timestamptz default now();

alter table public.profiles
drop constraint if exists profiles_city_check;

alter table public.profiles enable row level security;

drop policy if exists "Users can select their own profile" on public.profiles;
create policy "Users can select their own profile"
on public.profiles
for select
to authenticated
using (auth.uid() = id);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
on public.profiles
for insert
to authenticated
with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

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
