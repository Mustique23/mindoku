create extension if not exists pgcrypto;

create table if not exists public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  mode text default 'play',
  puzzle_key text default 'legacy-session',
  challenge_date date,
  difficulty text default 'medium',
  brain_sharpness integer default 0,
  accuracy integer default 0,
  solve_time_seconds integer default 0,
  mistakes integer default 0,
  hints_used integer default 0,
  xp_gained integer default 0,
  completed_at timestamptz default now(),
  mistake_events jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

alter table public.game_sessions
add column if not exists id uuid default gen_random_uuid();

alter table public.game_sessions
add column if not exists user_id uuid;

alter table public.game_sessions
add column if not exists mode text default 'play';

alter table public.game_sessions
add column if not exists puzzle_key text default 'legacy-session';

alter table public.game_sessions
add column if not exists challenge_date date;

alter table public.game_sessions
add column if not exists difficulty text default 'medium';

alter table public.game_sessions
add column if not exists brain_sharpness integer default 0;

alter table public.game_sessions
add column if not exists accuracy integer default 0;

alter table public.game_sessions
add column if not exists solve_time_seconds integer default 0;

alter table public.game_sessions
add column if not exists mistakes integer default 0;

alter table public.game_sessions
add column if not exists hints_used integer default 0;

alter table public.game_sessions
add column if not exists xp_gained integer default 0;

alter table public.game_sessions
add column if not exists completed_at timestamptz default now();

alter table public.game_sessions
add column if not exists mistake_events jsonb default '[]'::jsonb;

alter table public.game_sessions
add column if not exists created_at timestamptz default now();

do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'game_sessions'
      and column_name = 'puzzle_id'
  ) then
    execute 'alter table public.game_sessions alter column puzzle_id drop not null';
    execute 'alter table public.game_sessions alter column puzzle_id drop default';
  end if;
end $$;

alter table public.game_sessions
alter column id set default gen_random_uuid(),
alter column mode set default 'play',
alter column puzzle_key set default 'legacy-session',
alter column difficulty set default 'medium',
alter column brain_sharpness set default 0,
alter column accuracy set default 0,
alter column solve_time_seconds set default 0,
alter column mistakes set default 0,
alter column hints_used set default 0,
alter column xp_gained set default 0,
alter column completed_at set default now(),
alter column mistake_events set default '[]'::jsonb,
alter column created_at set default now();

update public.game_sessions
set
  id = coalesce(id, gen_random_uuid()),
  mode = coalesce(mode, 'play'),
  difficulty = coalesce(difficulty, 'medium'),
  brain_sharpness = coalesce(brain_sharpness, 0),
  accuracy = coalesce(accuracy, 0),
  solve_time_seconds = coalesce(solve_time_seconds, 0),
  mistakes = coalesce(mistakes, 0),
  hints_used = coalesce(hints_used, 0),
  xp_gained = coalesce(xp_gained, 0),
  completed_at = coalesce(completed_at, created_at, now()),
  mistake_events = coalesce(mistake_events, '[]'::jsonb),
  created_at = coalesce(created_at, completed_at, now());

do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'game_sessions'
      and column_name = 'puzzle_id'
  ) then
    execute 'update public.game_sessions set puzzle_key = coalesce(puzzle_key, puzzle_id::text, ''legacy-session'')';
  else
    update public.game_sessions
    set puzzle_key = coalesce(puzzle_key, 'legacy-session');
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.game_sessions'::regclass
      and contype = 'p'
  ) then
    alter table public.game_sessions
    add constraint game_sessions_pkey primary key (id);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'game_sessions_user_id_fkey'
      and conrelid = 'public.game_sessions'::regclass
  ) then
    alter table public.game_sessions
    add constraint game_sessions_user_id_fkey
    foreign key (user_id)
    references public.profiles(id)
    on delete cascade
    not valid;
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'game_sessions_mode_check'
      and conrelid = 'public.game_sessions'::regclass
  ) then
    alter table public.game_sessions
    add constraint game_sessions_mode_check
    check (mode in ('play', 'daily'))
    not valid;
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'game_sessions_difficulty_check'
      and conrelid = 'public.game_sessions'::regclass
  ) then
    alter table public.game_sessions
    add constraint game_sessions_difficulty_check
    check (difficulty in ('easy', 'medium', 'hard', 'expert'))
    not valid;
  end if;
end $$;

alter table public.game_sessions
alter column id set not null,
alter column mode set not null,
alter column puzzle_key set not null,
alter column difficulty set not null,
alter column brain_sharpness set not null,
alter column accuracy set not null,
alter column solve_time_seconds set not null,
alter column mistakes set not null,
alter column hints_used set not null,
alter column xp_gained set not null,
alter column completed_at set not null,
alter column mistake_events set not null,
alter column created_at set not null;

create index if not exists game_sessions_user_completed_idx
on public.game_sessions (user_id, completed_at desc);

create index if not exists game_sessions_user_mode_idx
on public.game_sessions (user_id, mode, completed_at desc);

create index if not exists game_sessions_puzzle_key_idx
on public.game_sessions (puzzle_key);

do $$
begin
  create unique index if not exists game_sessions_daily_once_idx
  on public.game_sessions (user_id, challenge_date)
  where mode = 'daily' and challenge_date is not null;
exception
  when unique_violation then
    raise notice 'Skipping game_sessions_daily_once_idx because duplicate daily sessions already exist. Remove duplicates, then rerun this migration.';
end $$;

alter table public.game_sessions enable row level security;

drop policy if exists "Users can insert their own game sessions" on public.game_sessions;
create policy "Users can insert their own game sessions"
on public.game_sessions
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users can select their own game sessions" on public.game_sessions;
create policy "Users can select their own game sessions"
on public.game_sessions
for select
to authenticated
using (auth.uid() = user_id);
