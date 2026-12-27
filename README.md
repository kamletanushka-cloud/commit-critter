# 🥚 Commit Critter

[![CI](https://github.com/kamletanushka-cloud/commit-critter/actions/workflows/ci.yml/badge.svg)](https://github.com/kamletanushka-cloud/commit-critter/actions/workflows/ci.yml)

**Your GitHub has a pet now.** Enter any GitHub username and hatch a pixel critter that
lives off public activity: it eats commits, grows with stars and followers, gets hungry
on quiet days, sleeps after two weeks away, and evolves from egg to legend.

🔗 **Live demo:** https://commit-critter-nu.vercel.app

## Screenshots

| Studio | Evolution |
| --- | --- |
| ![Studio](screenshots/s1-studio.png) | ![Evolution](screenshots/s2-evolution.png) |
| **Saved critters** | **How it works** |
| ![Saved](screenshots/s3-saved.png) | ![How it works](screenshots/s4-how-it-works.png) |

## Features

- **Live hatching** — fetches `api.github.com/users/:u`, repos and public events client-side, no token needed
- **Pet stats** — XP and level from followers, repos, stars, forks, recent events, streak and account age
- **Hunger & mood** — fullness decays 12 points per quiet day; moods from ecstatic to sleepy
- **Evolution** — egg → hatchling → critter → beast → legend at 100 / 400 / 1200 / 3000 XP
- **Language accent** — the critter's colours come from your most-starred language
- **Personality traits** — Polyglot, Star collector, Professional napper and friends
- **Profile README card** — `/api/pet?username=you` returns a cacheable SVG card; copy-paste markdown included
- **Demo mode + honest fallback** — sample data (labelled demo) when offline or GitHub rate-limits
- **Saved critters** — a localStorage collection with re-hatch and release

## Pages

- `/` — pet studio in a handheld-console frame
- `/evolution` — all five stages and moods
- `/saved` — your saved critter box
- `/how-it-works` — scoring explained, API limits stated honestly
- `/api/pet?username=` — shareable SVG card endpoint

## Tech stack

Next.js (App Router) · TypeScript · Tailwind CSS · Vitest · GitHub Actions CI · GitHub REST API

Pure pet logic (XP curve, hunger decay, streaks, evolution, traits, rate-limit detection)
lives in `lib/pet.ts` with unit tests covering new users, inactive accounts and fallback shapes.

## Run locally

```bash
npm install --legacy-peer-deps
npm run dev
```

No environment variables required. Tests: `npm test` · Build: `npm run build`

## Honest limits

Unauthenticated GitHub API = 60 requests/hour per IP (3 per hatch). Only public activity
feeds the critter. Saved critters live in your browser.

## Future ideas

- Private-contribution feeding via optional token
- Accessories unlocked by achievements
- Critter-vs-critter battles
