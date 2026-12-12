# Focus Time

Notes for Claude Code when working on this repository.

## The app

A focus app for homework (lab reports, reviewing) that helps you stay on a task once you have started it.

- Each task has a count-up timer with no forced Pomodoro breaks. Time adds up across sessions, so a task can be paused and resumed later.
- Finishing a task gives positive feedback: confetti, an encouraging message, small animations. Gentle, non-interrupting celebrations also appear every 25 minutes.
- Other features: task groups, delete with Undo and a 14-day Recently deleted list, Space to play/pause, a focus calendar with weekly stats, color themes and animated edge decorations, a focus view, a customizable companion, scheduling tasks into Google Calendar, and art styles (Classic, Surrealism, Art Nouveau, Pop art, Cubism, Art Deco, Impressionism, Ink wash, Ukiyo-e), each with its own celebration.

`PLAN.md` holds the running plan, decisions and history. Read it before starting work and keep it up to date.

## Stack

- TypeScript + Vite, no framework. Tests with Vitest (jsdom).
- Data lives in the browser's `localStorage`; there is no server.
- Hosted on GitHub Pages. `.github/workflows/deploy.yml` tests, builds and deploys on every push to `main`.
- Mobile first, since it is mostly used on a phone, but it must also work well on a laptop.

## Commands

```bash
npm install      # install dependencies
npm run dev      # dev server (also reachable from a phone on the same Wi-Fi)
npm test         # run the tests
npm run build    # type check and build into dist/
```

## Conventions

- Before making a change, agree on what "done" looks like: what to do in the app and what should appear.
- If a fix has a known side effect, say so before making it, or choose the fix that removes the cause. Never leave a known problem to be discovered later.
- Build and run the tests before each commit. Keep commits small, with messages that explain why.
- When fixing a bug, add a test that would have caught it. Test what users see, not internals.
- Every screen handles its empty and error states, and every action gives visible feedback.
- Follow the standard TypeScript style. Treat compiler warnings as bugs, and remove dead code.
- Never commit secrets (keys, tokens, `.env` files) or build output.
- Images taken from elsewhere must be credited in `README.md` with their source and license.
