# Project Plan

<!-- Claude keeps this file current; see "Keeping PLAN.md" in CLAUDE.md. -->

## The App

A focus app for Hairong's homework (writing lab reports, reviewing). Their main struggle is staying focused once they have started, so the app rewards progress: each task has a count-up timer that adds up across sessions, and finishing a task triggers confetti and an encouraging message. Later it will also loop music from a pasted YouTube link while they work. Built mainly for Hairong's own use on their phone, and also on a laptop.

## Done

## Next

1. **Milestone 1:** add a task; start, pause, and resume its timer with a running total; Done shows confetti and an encouraging message; tasks and times survive a page refresh.
2. Gentle celebrations at time marks (e.g. every 15 minutes) that appear in a corner and fade out without interrupting.
3. YouTube looper: paste a link, video/music repeats while working.
4. Host on GitHub Pages so a classmate can open it from a link.

## Decisions

- **2026-10-06 — Start fresh instead of continuing the calorie-calculator prototype.** Hairong would actually use a focus/anti-procrastination app.
- **2026-10-06 — Count-up timer, no Pomodoro.** Hairong finds 25-minute Pomodoro breaks interrupt them once they are in a flow. Time-mark celebrations (suggested by Claude) encourage without stopping work.
- **2026-10-06 — Tasks accumulate time and can be resumed.** Mostly one-off homework tasks, but Hairong wants to leave a task and come back to it later.
- **2026-10-06 — Web app, mobile-first.** Hairong will use it mostly on their phone but also on a laptop; YouTube embeds work easily in a browser; a classmate can open a link. Alternatives considered: native iOS/Android (would need installation and wouldn't run on a laptop). Known limit: mobile browsers usually stop YouTube audio when the screen locks or the app is in the background.
- **2026-10-06 — TypeScript + Vite, localStorage, GitHub Pages.** Small mainstream stack, no accounts or server needed, free hosting. Suggested by Claude; Hairong can overrule.

## Problems
