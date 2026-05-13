# Mindoku

A premium Sudoku-based cognitive training app for focus, clarity, and daily mental sharpness.

## Live Demo

https://mindoku-uq1l.vercel.app

## GitHub Repository

https://github.com/Mustique23/mindoku

## Product Overview

Mindoku is not a Sudoku clone. It uses Sudoku as the familiar surface for a calmer, more intentional training ritual: one that helps users replace restless scrolling with a short daily workout for attention, reasoning, and mental sharpness.

The MVP was built from a Sudoku technical challenge, but the product direction goes further than puzzle completion. Mindoku adds identity, progression, explainable AI coaching, profile analytics, competitive daily play, and a paid Pro layer around the core idea: helping the user feel sharper after each session.

## Why This MVP Goes Beyond the Base Challenge

Mindoku started from a Sudoku technical task, but the implementation intentionally goes beyond a playable puzzle. The goal was to treat Sudoku as a product surface for focus, clarity, AI-assisted reasoning, personalization, retention, and monetization.

The MVP includes not only the required puzzle experience, but also Supabase authentication and persistence, AI coaching, Brain Sharpness scoring, Daily Challenge, onboarding, profile analytics, leaderboard, Stripe Checkout, Pro unlock, and premium focus environments.

This reflects the product values behind the project: creativity, professionalism, dedication, and effort in turning a simple game mechanic into a working cognitive training product.

## Core Features

- **Focus Mode**: a polished free-play Sudoku mode with notes, hints, timer, mistakes, difficulty switching, autosave, and completion feedback.
- **Daily Challenge**: one deterministic daily puzzle with streak behavior, result saving, and leaderboard flow.
- **Brain Sharpness score**: a signature post-game score based on speed, accuracy, difficulty, hints, and mistakes.
- **AI Coach powered by Claude / Anthropic**: explains Sudoku reasoning in calm coaching language using deterministic puzzle facts from the app.
- **Candidate Lens**: helps users inspect possible values and understand constraint logic.
- **Mistake Review**: highlights solving patterns and turns errors into training feedback.
- **Personal onboarding**: captures a user's training goal, time commitment, distraction window, and preferred difficulty.
- **Cognitive Identity / Weekly Clarity Report preview**: turns profile data into a more personal training narrative.
- **Profile analytics**: shows plan status, streaks, Brain Sharpness, completed sessions, history, and training insights.
- **City and global leaderboard**: adds asynchronous competition without realtime multiplayer complexity.
- **Supabase auth and persistence**: supports sign-in, profiles, daily results, and completed game sessions.
- **Stripe Pro checkout**: creates real Stripe Checkout sessions for the Pro upgrade path.
- **Pro unlock**: verifies the Stripe success return and activates `profiles.is_pro` for the signed-in user.
- **Premium focus environments**: Pro-only themes such as Midnight Neon, Ember Ritual, and Zen Slate.

## Free vs Pro

### Free

- Daily Challenge
- Focus Mode
- Basic Brain Sharpness scoring
- Limited AI Coach sessions
- Basic profile and leaderboard participation

### Pro

- Unlimited AI Coach
- Premium focus environments
- Advanced reports and clarity insights
- Deeper mistake intelligence
- Full premium cognitive training layer

Future Pro idea: a 1v1 online battle mode where two friends solve the same Sudoku under the same time limit, then compare who solved better with post-game analysis, mistake patterns, and performance statistics.

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase Auth and Postgres
- Anthropic Claude API
- Stripe Checkout
- Vercel

## Environment Variables

Create a local `.env.local` file with the values needed for your environment:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key

ANTHROPIC_API_KEY=your-anthropic-api-key

STRIPE_SECRET_KEY=sk_test_...
STRIPE_PRO_PRICE_ID=price_...
STRIPE_PRO_FOUNDERS_PRICE_ID=price_...

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Do not commit `.env.local`.

`STRIPE_PRO_FOUNDERS_PRICE_ID` is used for the limited $2/month founder offer. If it is missing, the founder checkout path will show a graceful configuration message instead of charging the regular price.

## Local Setup

```bash
npm install
npm run dev
```

Useful verification commands:

```bash
npm run lint
npm run typecheck
npm run build
```

The local app runs at `http://localhost:3000` by default.

## Supabase Setup

1. Create a Supabase project.
2. Copy `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` into `.env.local`.
3. Run the SQL files in `supabase/` from the Supabase SQL editor:
   - `supabase/schema.sql`
   - `supabase/daily_results.sql`
   - `supabase/game_sessions.sql`
4. Enable the auth provider you want to use, such as Google or GitHub.
5. Configure Supabase Auth Site URL and Redirect URLs.

Required redirect examples:

```txt
http://localhost:3000/auth/callback
https://YOUR_VERCEL_DOMAIN/auth/callback
```

See `docs/SUPABASE_SETUP.md` for migration notes and existing-project details.

## Stripe Setup

Mindoku uses Stripe Checkout in test mode for the MVP.

1. In Stripe test mode, create a `Mindoku Pro` product.
2. Create a recurring monthly `$5.00` price and set its id as `STRIPE_PRO_PRICE_ID`.
3. Create a recurring monthly `$2.00` founder price and set its id as `STRIPE_PRO_FOUNDERS_PRICE_ID`.
4. Start the app, sign in, open `/pricing`, and test both upgrade paths.

Use Stripe test card:

```txt
4242 4242 4242 4242
```

Use any future expiry date and any CVC. Do not use a real card in test mode.

Webhooks, billing portal access, cancellation sync, and automatic downgrade handling are post-MVP hardening items. See `docs/BILLING_SETUP.md` for the detailed billing checklist.

## AI Setup

Mindoku's AI Coach uses a hybrid approach:

- the app computes deterministic Sudoku facts locally
- the server sends those facts to Claude
- Claude rewrites the facts into clearer coaching language

Add `ANTHROPIC_API_KEY` to `.env.local`. If the key is missing or Claude is unavailable, Mindoku keeps the deterministic explanation and shows a graceful fallback.

See `docs/AI_SETUP.md` for details.

## Demo Testing Notes

- Open `/daily?debug=1` to show `Reset local Daily test state` for replay testing. It clears only local browser Daily completion/streak state and does not delete Supabase rows.
- Browser extension hydration warnings from tools such as Grammarly can be ignored if `npm run lint`, `npm run typecheck`, and `npm run build` pass.
- In Focus Mode, selecting a difficulty starts a new puzzle immediately. If the current puzzle has meaningful progress, Mindoku asks for confirmation before discarding it.
- Stripe Checkout is test-mode only for MVP testing. Use `4242 4242 4242 4242`, any future expiry, and any CVC.

## Production Deployment

1. Deploy the app on Vercel.
2. Add all environment variables in Vercel Project Settings.
3. Set `NEXT_PUBLIC_APP_URL` to the production URL.
4. Add the production auth callback URL in Supabase.
5. Redeploy after changing environment variables.

For production, keep server-only secrets such as `ANTHROPIC_API_KEY` and `STRIPE_SECRET_KEY` out of client code and never prefix them with `NEXT_PUBLIC_`.

## Project Status

Mindoku is an MVP / early prototype.

Implemented for the MVP:

- real Supabase auth and profile persistence
- Daily Challenge and Focus Mode gameplay
- AI coaching with Anthropic Claude fallback behavior
- profile analytics, leaderboard, onboarding, and training history
- Stripe Checkout session creation
- server-side checkout success verification
- authenticated Pro unlock through `profiles.is_pro`
- premium Pro focus environments

Post-MVP:

- Stripe webhooks
- billing portal
- subscription cancellation and downgrade sync
- mobile app
- deeper AI memory
- richer weekly reports
