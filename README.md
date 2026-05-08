# Prompt Golf

A daily web game where you compete to generate a target output using the
**shortest possible prompt**. Inspired by Wordle's daily-puzzle loop and
golf's "fewest strokes wins" scoring.

> **Lower scores win.** A 9-character prompt that hits the target 3/3 beats a
> 14-character prompt that only hits it 2/3.

## Stack

- **Frontend:** Vite + React + Tailwind CSS + Framer Motion
- **Backend:** Supabase (Auth, Postgres, Edge Functions)
- **LLM:** Claude or OpenAI, called from the `verify-prompt` edge function

## Quick start

```bash
npm install
npm run dev
```

Without a Supabase project the app runs in **mock mode** — the simulator uses
a deterministic-with-noise local stub so you can play with the UI offline.

To wire up the real backend:

```bash
cp .env.example .env.local
# fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
```

## Backend

```bash
supabase db push                                   # apply migrations
supabase db query < supabase/seed.sql              # seed challenges
supabase secrets set ANTHROPIC_API_KEY=...
supabase functions deploy verify-prompt
```

## How scoring works

Every "Run Simulation" sends your prompt to the LLM **3 times**:

| Band     | Passes | Leaderboard? |
| -------- | ------ | ------------ |
| 🟩 Green  | 3/3   | ✅ qualifies |
| 🟨 Yellow | 1–2/3 | ❌ "lucky"   |
| 🟥 Red    | 0/3   | ❌            |

Only Green runs count. Within the Green pool, fewer characters = better rank.

## Project layout

```
src/
  components/    UI primitives (CharCounter, PromptInput, ShareCard, …)
  pages/         Route-level views (DailyHole, Leaderboard, About)
  hooks/         useCharCount — high-priority grapheme-aware counter
  lib/           validation, scoring, supabase client, mock simulator
  data/          mock challenge fixtures
supabase/
  functions/verify-prompt/   Edge function: 3× LLM run + judge
  migrations/                SQL schema + leaderboard view
```
