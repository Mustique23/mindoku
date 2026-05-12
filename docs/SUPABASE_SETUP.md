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
