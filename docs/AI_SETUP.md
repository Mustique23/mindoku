# AI Coach Setup

Mindoku uses a hybrid AI Coach:

- the app computes Sudoku facts locally with the deterministic coach engine
- the server sends those facts to Claude Sonnet
- Claude rewrites the facts into calm coaching language

Claude is never asked to solve the puzzle from scratch.

## Anthropic API key

1. Create an Anthropic API key in the Anthropic Console.
2. Add it to `.env.local`:

```bash
ANTHROPIC_API_KEY=your-anthropic-api-key
```

3. Restart the dev server after changing `.env.local`.

The key is server-side only. Do not prefix it with `NEXT_PUBLIC_`, and do not expose it in client
components.

## Local behavior

If `ANTHROPIC_API_KEY` is missing or Claude is unavailable, Mindoku keeps showing the deterministic
coach explanation and displays a friendly fallback message. Free users get 3 AI coaching sessions
per local day via `localStorage`; a future real Pro subscription can replace the demo gating.
