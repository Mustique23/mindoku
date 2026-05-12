# Mindoku — Development Roadmap

## Goal

Ship a working, polished web product that feels like a real startup prototype, not a basic Sudoku assignment.

The goal is not to build the biggest Sudoku app. The goal is to build the most coherent, tasteful, product-minded version under a short deadline.

## Success criteria

By the end, the project should have:

- playable Sudoku
- premium UI
- Daily Challenge
- Brain Score / Brain Sharpness
- Google/GitHub login
- profile with city
- global and city leaderboard
- streak
- AI Coach
- freemium/premium layer
- Upgrade to Pro
- Stripe Checkout if feasible
- strong README with product vision

## Phase 0 — Repo setup and context

Create:

- `AGENTS.md`
- `docs/ROADMAP.md`
- `docs/PRINCIPLES.md`

Set up:

- Next.js App Router
- TypeScript
- Tailwind CSS
- Framer Motion
- Zustand
- shadcn/ui-style components
- Supabase env placeholders
- Stripe env placeholders

Do not overbuild. Start simple and clean.

## Phase 1 — App shell and landing page

Goal:
Create the first impression.

Build:

- landing page `/`
- app layout
- header
- mobile nav
- theme toggle
- marketing hero
- feature cards
- CTA to Daily Challenge
- placeholder pages:
  - `/daily`
  - `/play`
  - `/leaderboard`
  - `/profile`
  - `/pricing`

Landing page copy:

- headline: `Train your brain daily.`
- subheadline: `Mindoku turns Sudoku into a daily cognitive workout with AI coaching, Brain Score, and competitive challenges.`
- primary CTA: `Start Daily Challenge`
- secondary CTA: `Try Focus Mode`

Important:
The landing page must immediately communicate that this is not a normal Sudoku clone.

## Phase 2 — Sudoku core

Goal:
The game must be fully playable and feel good.

Build:

- 9x9 board
- puzzle loading/generation
- selected cell state
- row/column/box highlight
- same-number highlight
- keyboard input
- mobile number pad
- notes/pencil mode
- conflict detection
- timer
- mistakes counter
- hints
- undo/redo
- completion detection
- localStorage autosave

Suggested files:

```txt
components/game/SudokuBoard.tsx
components/game/SudokuCell.tsx
components/game/NumberPad.tsx
components/game/GameControls.tsx
components/game/GameTimer.tsx
store/gameStore.ts
lib/sudoku/validator.ts
lib/sudoku/generator.ts
lib/sudoku/candidates.ts
lib/sudoku/solver.ts
```

Non-negotiable:
Do not move to backend before the board feels polished.

## Phase 3 — Result screen and Brain Score

Goal:
Make the completion moment feel memorable.

Build:

- animated completion modal
- Brain Sharpness score from 0 to 100
- time
- accuracy
- mistakes
- hints used
- XP gained
- streak preview
- leaderboard placement preview

Brain Score should combine:

- speed
- accuracy
- difficulty
- hints used

Example result copy:

> Brain Sharpness: 84

> You solved faster than 78% of players today.

Important:
This screen is one of the main places where the product stops feeling like a basic Sudoku app.

## Phase 4 — Daily Challenge

Goal:
Create a retention loop.

Build:

- `/daily`
- one deterministic puzzle per calendar day
- daily completion state
- daily result
- streak logic
- disabled replay/redo after completion unless intentionally allowed
- CTA to leaderboard after completion

Daily Challenge should feel like the main product mode.

## Phase 5 — Supabase Auth and profiles

Goal:
Create identity.

Build:

- Supabase client
- Google login
- GitHub login
- logout
- auth callback handling
- profile creation after first login
- username
- city
- rating
- streak_days
- is_pro
- profile page

City options for MVP:

- Astana
- Almaty
- Shymkent
- Karaganda
- Other

Important:
The user should understand that city matters because of the City Leaderboard.

## Phase 6 — Leaderboard

Goal:
Add social/competitive layer.

Build:

- global leaderboard
- city leaderboard
- today leaderboard
- current user row
- ranking by leaderboard score
- empty states
- login CTA for unauthenticated users

Leaderboard score can be:

```ts
score = brainScore * 1000 - timeSeconds - mistakes * 300 - hintsUsed * 200;
```

Sort higher score first.

Leaderboard tabs:

- Today
- Global
- City

Important:
City leaderboard is a direct product differentiator and should be visible.

## Phase 7 — Freemium, Premium, Stripe

Goal:
Show business thinking.

Build:

- `/pricing`
- Upgrade to Pro modal
- `is_pro` profile flag
- custom skins as Pro value
- limit some features for Free users
- Stripe Checkout if feasible

Free tier:

- Daily Challenge
- 3 hints per game
- basic leaderboard
- basic themes

Pro tier:

- custom board skins
- unlimited hints
- full AI Coach
- advanced stats
- streak freeze
- premium themes

If Stripe cannot be fully completed:
- implement the UI
- implement checkout route
- leave clear env placeholders
- document remaining webhook setup in README

Important:
Do not let Stripe break the app. Product demo must remain stable.

## Phase 8 — AI Coach

Goal:
Create the WOW feature.

Build:

- AI Coach button
- panel/drawer
- explanation for selected cell
- candidate calculation
- Naked Single explanation
- Hidden Single explanation
- conflict explanation
- highlight relevant cells

AI Coach should not just reveal answers. It should teach reasoning.

Example copy:

> Good question. Let’s narrow it down logically.

> This cell can only be 7 because every other candidate is blocked by the row, column, or box.

Important:
Prefer deterministic explanation over LLM hallucination.

## Phase 9 — Polish

Goal:
Make it feel expensive.

Add:

- subtle animations
- achievement toast
- streak animation
- sound toggle
- loading states
- empty states
- hover states
- keyboard shortcuts help
- responsive cleanup
- README polish
- deployment to Vercel

Important:
At this stage, do not add major new features. Polish what exists.

## Phase 10 — Final demo preparation

Prepare:

- deployed link
- GitHub repo
- README
- screenshots/GIF if possible
- short demo script

Demo order:

1. Landing page
2. Daily Challenge
3. Gameplay interactions
4. AI Coach explanation
5. Completion result screen
6. Brain Score
7. City leaderboard
8. Pricing/Pro layer
9. README product vision

## Emergency fallback plan

If time is short, prioritize in this order:

1. Playable Sudoku
2. Premium UI
3. Daily Challenge
4. Brain Score result screen
5. City leaderboard with Supabase or seeded demo data
6. Auth
7. AI Coach
8. Premium/Stripe

Never sacrifice playable core gameplay.
