# Mindoku — Product & Design Principles

## 1. Mindoku is not a Sudoku clone

Every product decision should reinforce that Mindoku is a daily cognitive training platform.

The user should not think:
> I opened another Sudoku website.

The user should think:
> I am training my brain.

## 2. Taste over feature count

A few polished features are better than many unfinished ones.

Prefer:
- smooth gameplay
- great result screen
- clear daily loop
- premium UI
- coherent copy

Over:
- too many modes
- chat
- clans
- complex tournaments
- realtime multiplayer
- unfinished social features

## 3. Make it feel expensive

Perceived quality matters.

Use:
- clean spacing
- restrained colors
- smooth motion
- strong typography
- consistent components
- good empty states
- subtle feedback

Avoid:
- random gradients
- clutter
- inconsistent buttons
- childish visuals
- noisy gamification

## 4. Calm over noisy

This is a focus product, not an arcade game.

Gamification should motivate, not overwhelm.

Use:
- streaks
- score
- progress
- leaderboard
- achievements

But keep the interface calm.

## 5. Every screen should reinforce the core idea

Core idea:
> Train your brain daily.

Good copy:
- `Start Daily Challenge`
- `Measure your Brain Sharpness`
- `Continue your streak`
- `Review your thinking`
- `Learn this move`

Avoid generic copy:
- `New game`
- `Submit`
- `Check`
- `Play now`

## 6. AI should teach reasoning

AI Coach must not be just an answer machine.

It should:
- explain logic
- show candidates
- highlight constraints
- name the strategy
- encourage the user

Bad:
> The answer is 7.

Good:
> This cell can only be 7 because the row, column, and box eliminate every other candidate.

## 7. Competition should be async first

Realtime multiplayer is not required for MVP.

Async competition through Daily Challenge is enough and safer:
- one puzzle per day
- same conditions
- leaderboard
- city ranking
- time/mistakes/hints scoring

## 8. City leaderboard matters

City leaderboard gives the product a social layer without complex social networking.

It should be visible and understandable.

Example:
> You are #7 in Astana today.

## 9. Brain Score is the signature mechanic

Brain Score / Brain Sharpness should feel like the product’s identity.

It should appear:
- during/after game
- on result screen
- in profile
- in leaderboard logic

It does not need to be scientifically perfect. It needs to feel consistent, fair, and motivating.

## 10. Motion should be smooth, not flashy

Use motion for:
- selected cell
- number placement
- conflict feedback
- result score count-up
- AI Coach drawer
- leaderboard row entry
- streak celebration

Avoid:
- excessive bouncing
- constant animation
- distracting effects

## 11. Mobile experience matters

Sudoku must be comfortable on phone.

Mobile requirements:
- large board
- fixed/friendly number pad
- reachable controls
- no tiny buttons
- no horizontal scroll
- clear selected state

## 12. Business thinking should be visible but not annoying

Premium layer should show startup thinking.

Good:
- Upgrade to Pro modal
- custom skins
- unlimited hints
- full AI Coach
- advanced stats
- Stripe Checkout

Avoid:
- aggressive ads
- blocking core gameplay too early
- making the app feel cheap

## 13. Demo stability over perfect completeness

The app must not break during evaluation.

If a feature is risky:
- simplify it
- mock it cleanly
- document what is production-ready vs demo-ready

A stable polished demo beats an ambitious broken demo.

## 14. Do not rewrite unrelated code

When implementing a task:
- change only necessary files
- preserve existing behavior
- avoid broad refactors unless explicitly requested
- keep commits/task outputs focused

## 15. Final product feeling

Mindoku should feel like:
- a startup prototype
- a mental gym
- a premium game
- a learning tool
- a competitive daily ritual

Not like:
- a school assignment
- a generic puzzle clone
- a feature dump
