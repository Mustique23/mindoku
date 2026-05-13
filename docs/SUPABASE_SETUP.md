# Supabase Setup

Mindoku uses Supabase Auth with the public anon key only. Do not add a service role key to the app.

## Environment

`.env.local` should contain:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## Auth redirect

In Supabase, add this redirect URL for local development:

```txt
http://localhost:3000/auth/callback
```

Google and GitHub providers should also be enabled in Supabase Auth.

## SQL

Run the SQL in `supabase/schema.sql` from the Supabase SQL editor. It creates the `profiles`
table, enables RLS, and adds policies so authenticated users can select, insert, and update only
their own profile.

If your `profiles` table already exists from an earlier setup, run this before testing profile
saves so the app and schema cache agree on the timestamp column:

```sql
alter table profiles add column if not exists updated_at timestamptz default now();
```

Mindoku onboarding stores the user's clarity plan on `profiles`. Existing projects should run the
full `supabase/schema.sql` migration, or at minimum run:

```sql
alter table public.profiles add column if not exists training_goal text;
alter table public.profiles add column if not exists distraction_window text;
alter table public.profiles add column if not exists daily_minutes integer;
alter table public.profiles add column if not exists focus_plan text;
alter table public.profiles add column if not exists recommended_difficulty text;
alter table public.profiles add column if not exists onboarding_completed boolean default false;
alter table public.profiles add column if not exists onboarding_completed_at timestamptz;

update public.profiles
set onboarding_completed = false
where onboarding_completed is null;

alter table public.profiles
alter column onboarding_completed set default false,
alter column onboarding_completed set not null;
```

Custom city names are stored directly in `profiles.city`, so older installs should also remove the
old fixed-city check constraint:

```sql
alter table profiles drop constraint if exists profiles_city_check;
```

## Daily Results Leaderboard

Run `supabase/daily_results.sql` if your project already has the `profiles` table and you only need
the leaderboard migration. It creates `daily_results` with one row per user per challenge date:

```sql
constraint daily_results_user_day_key unique (user_id, challenge_date)
```

Required leaderboard policies are included in the migration:

```sql
create policy "Users can read leaderboard data"
on public.daily_results
for select
to authenticated
using (true);

create policy "Users can insert their own daily results"
on public.daily_results
for insert
to authenticated
with check (auth.uid() = user_id);
```

There are intentionally no update or delete policies for `daily_results`. A completed Daily
Challenge is append-once for leaderboard integrity, and duplicate user/day inserts are blocked by
the unique constraint.

Leaderboard behavior:

- `/daily` keeps local completion and streak behavior, then saves the result to Supabase when the
  signed-in player has a profile city.
- Today shows results for the current challenge date.
- Global shows each user's best saved Brain Sharpness result.
- City shows saved results matching the signed-in player's current profile city.

## Game Sessions History

Run `supabase/game_sessions.sql` after `profiles` and `daily_results` exist. The migration is safe
for existing Supabase projects: it creates `game_sessions` if missing, then adds every app-required
column with `alter table ... add column if not exists ...` before creating indexes or RLS policies.

The app expects `game_sessions` to contain these columns:

```sql
id uuid
user_id uuid
mode text -- 'play' or 'daily'
puzzle_key text -- generated/local Mindoku puzzle id
challenge_date date
difficulty text -- 'easy', 'medium', 'hard', or 'expert'
brain_sharpness integer
accuracy integer
solve_time_seconds integer
mistakes integer
hints_used integer
xp_gained integer
completed_at timestamptz
mistake_events jsonb
created_at timestamptz
```

Older databases may already have a `puzzle_id uuid` column. Mindoku does not write generated puzzle
ids into that column because local puzzle ids are not UUIDs. The migration leaves `puzzle_id` in
place if it exists, relaxes its default/not-null requirement, and uses `puzzle_key text` for app
inserts and profile history.

Required policies are included in the migration:

```sql
create policy "Users can insert their own game sessions"
on public.game_sessions
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can select their own game sessions"
on public.game_sessions
for select
to authenticated
using (auth.uid() = user_id);
```

There are intentionally no update or delete policies for `game_sessions` in the MVP. Focus Mode and
Daily Challenge both insert completed sessions for signed-in users. Signed-out users still see their
local result, with a prompt to sign in before training history can be saved.

The migration also tries to add a partial unique index so the same signed-in user does not save
multiple history rows for the same Daily Challenge date:

```sql
create unique index if not exists game_sessions_daily_once_idx
on public.game_sessions (user_id, challenge_date)
where mode = 'daily' and challenge_date is not null;
```

If an older database already has duplicate daily rows, the migration prints a notice and continues.
Remove duplicate daily rows and rerun `supabase/game_sessions.sql` to add that unique index.

No `service_role` key is required or used by the app.
