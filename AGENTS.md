# Mindoku — Codex Instructions

## Product identity

Mindoku is NOT a Sudoku clone.

Mindoku is a cognitive training platform disguised as Sudoku.

The product should feel:
- premium
- calm
- intelligent
- modern
- competitive
- focused

The main emotional outcome:
> The user should feel: “I am becoming sharper.”

The app should not feel like a basic puzzle website. It should feel like a real startup product with a clear point of view.

## Positioning

One-liner:
> Train your brain daily through competitive Sudoku powered by explainable AI coaching.

README tagline:
> Mindoku is a cognitive training platform disguised as Sudoku.

Product references:
- Duolingo: motivation, streaks, completion screens, habit loop
- Chess.com: competitive progression, daily challenge, leaderboard
- Linear: spacing, polish, clean UI
- Calm: focus, softness, premium mood
- Arc: smooth modern interaction

## Core product pillars

### 1. Cognitive Training

Mindoku should feel like a daily mental gym.

Important features:
- Daily Brain Challenge
- Brain Score / Brain Sharpness
- streaks
- focus-oriented gameplay
- progress and stats

### 2. Competitive Daily Challenge

Competition should be asynchronous, not realtime multiplayer for MVP.

Important features:
- one daily puzzle for everyone
- global leaderboard
- city leaderboard
- score based on time, mistakes, hints, difficulty
- user should see how they performed compared to others

### 3. Explainable AI Coach

AI Coach should teach reasoning, not just reveal answers.

It should explain:
- why a number fits
- why other candidates are excluded
- Sudoku strategies such as Naked Single and Hidden Single
- conflicts and mistakes

Avoid building a generic chatbot. Prefer a deterministic Sudoku explanation engine with clear UX.

## Core priorities

1. Taste
2. UX polish
3. Smooth gameplay
4. Product coherence
5. Retention mechanics
6. Demo quality
7. Clear architecture

## What to avoid

Avoid:
- feature soup
- childish UI
- casino/generic game aesthetics
- excessive pages
- overengineering
- enterprise abstractions
- realtime 1v1 unless all core features are already polished
- chat, clans, complex tournaments
- rewriting unrelated code during a task

## Tech stack

Use:
- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui-style components
- Framer Motion
- Zustand
- Supabase Auth + Postgres
- Vercel
- optional: Stripe Checkout
- optional: Howler.js for sound
- optional: Recharts for stats

## Architecture rules

Prefer:
- modular readable code
- pragmatic architecture
- fast shipping
- clear file naming
- small reusable components
- typed domain logic in `lib/`
- UI components separated from game logic
- Zustand for client game state
- Supabase only where persistence/auth is needed

Avoid:
- unnecessary global state
- giant components
- complicated abstractions
- premature optimization
- mixing Sudoku logic directly into React components

Suggested structure:

```txt
app/
  page.tsx
  daily/page.tsx
  play/page.tsx
  leaderboard/page.tsx
  profile/page.tsx
  pricing/page.tsx

components/
  game/
  ai/
  leaderboard/
  profile/
  marketing/
  ui/

lib/
  sudoku/
  scoring/
  supabase/
  stripe/
  utils/

store/
  gameStore.ts
```

## UX rules

Every screen should reinforce:
> Train your brain daily.

Gameplay should feel:
- responsive
- tactile
- focused
- distraction-free
- satisfying

Use motion carefully:
- smooth, not flashy
- premium, not noisy
- feedback should help the user understand state

Important interactions:
- selected cell highlight
- row/column/box highlight
- same-number highlight
- conflict feedback
- animated result screen
- streak celebration
- AI Coach drawer/panel
- mobile-friendly number pad

## Design direction

Default to dark-first premium UI.

The UI should feel:
- minimal
- polished
- focused
- intelligent
- trustworthy

Avoid:
- random colors
- childish illustrations
- clutter
- excessive gradients
- overloaded dashboards

Recommended palette:
- background: `#0F172A`
- surface: `#111827`
- soft surface: `#1E293B`
- primary: `#818CF8`
- primary strong: `#6366F1`
- text: `#F8FAFC`
- muted: `#94A3B8`
- success: `#22C55E`
- error: `#EF4444`
- warning: `#F59E0B`

Typography:
- Headings: Inter Tight or similar
- Body: Inter or similar

## Business/product layer

For a competitive submission, include:
- Google/GitHub login
- profile with city
- city leaderboard
- freemium/premium concept
- Upgrade to Pro modal
- Stripe Checkout if feasible
- custom skins as a premium feature

Freemium idea:
- Free: daily challenge, limited hints, basic themes, leaderboard
- Pro: custom skins, unlimited hints, full AI Coach, advanced stats, streak freeze

If Stripe webhook is too time-consuming, implement a demo-safe Stripe-ready architecture and document the limitation clearly in README.

## Development philosophy

This project is built under extreme time constraints.

Optimize for:
- shipping
- clarity
- demo quality
- product coherence
- perceived quality

Do not chase feature count at the expense of polish.

The final product should communicate:
- strong product thinking
- creativity
- ability to use AI tools intelligently
- taste
- execution under constraints
