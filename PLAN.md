# Project Plan

<!-- Claude keeps this file current; see "Keeping PLAN.md" in CLAUDE.md. -->

## The App

A focus app for Hairong's homework (writing lab reports, reviewing). Their main struggle is staying focused once they have started, so the app rewards progress: each task has a count-up timer that adds up across sessions, and finishing a task triggers confetti and an encouraging message. Built mainly for Hairong's own use on their phone, and also on a laptop.

## Done

- 2026-10-11 — Milestone 1: add tasks; start/pause/resume a count-up timer that keeps counting while the page is closed; Done shows confetti and an encouraging message; completed tasks can be reopened; everything survives a refresh (saved in localStorage).
- 2026-10-11 — Restyle: blush colors and rounded cards (option C) with Cormorant Garamond serif (option A's font); matching dark mode; renamed to "Focus Time".
- 2026-10-11 — Delete a task with the × on its card; an Undo bar shows for 5 seconds.
- 2026-10-11 — Recently deleted: deleted tasks are kept 14 days (paused) in a folded section with Restore and two-tap Delete forever, then removed automatically.
- 2026-10-11 — Space bar works as play/pause on a laptop: pauses the running task, or resumes the most recently paused one; ignored while typing. A tip shows on laptops only.
- 2026-10-11 — All text uses the Cormorant Garamond serif (upright; only the title is italic), slightly larger and darker for readability.
- 2026-10-11 — Calendar: every work session is recorded (split at midnight, kept for deleted tasks); a month grid shaded by focus time, a task filter, a per-task breakdown for the tapped day, a month total, and weekly totals.
- 2026-10-11 — Calendar opens from a small calendar icon in the top-right corner (tap again or "‹ Tasks" to go back) instead of tabs.
- 2026-10-11 — Completed and Recently deleted sit at the bottom of the screen when the task list is short, with a larger gap when it's long.
- 2026-10-11 — Appearance panel (paintbrush beside the calendar icon): five color themes with dark versions, and six animated edge decorations (water ripples, clouds, waves, bamboo, tree shadow, snow) or none, with a Calm switch that freezes motion. Choices are remembered.
- 2026-10-11 — Decoration polish: softer snowflakes without a dark ring, waves along the top as well as the bottom, clouds wandering along random paths.
- 2026-10-11 — Bamboo is now a forest with far, middle, and near layers (with a soft mist down the middle for readability); waves are taller; "Leaf shadow" replaces "Tree shadow"; new black-and-white theme, named "Ink".
- 2026-10-11 — Each bamboo stalk sways on its own random rhythm instead of whole sides moving in step; stalks extend past the bottom of the screen so their bases never show.
- 2026-10-11 — Water ripples behave like raindrops: random spots, sizes, ring counts, speeds, and drift each visit.
- 2026-10-11 — Clouds have unique random shapes at three distances (far: small and hazy; near: large and solid) and are shaded as one mass, with lumpy soft bases (no flat oval underneath); cloud banks fill each corner like the view from a plane window. 13 free-floating clouds; clouds in the corner banks sway and billow individually; about half the drifting clouds move mostly up and down, and some start in the middle of the screen.
- 2026-10-11 — Weekly and monthly calendar totals show tenths of a minute (e.g. "2h 05.5m"), rounded down; the day breakdown is unchanged.
- 2026-10-11 — Focus view: Start/Resume (or Space, or tapping a task) opens a full-window view with the task name, a large timer, Pause/Resume and Done; ‹ Tasks returns with the timer still running; a ⤢ button enters browser full screen where supported (not iPhone).
- 2026-10-27 — Task groups: named groups with 6 theme-matched colors (create, rename, recolor, delete); grouped task cards get a colored edge; the calendar shows group dots per day, group totals with each task under them, and a group filter for day/week/month totals.
- 2026-11-03 — YouTube looper removed: no music icon, panel or corner player. Hairong checked that only the brush and calendar icons remain and the timer still works.
- 2026-11-03 — Companion: a little person in the bottom-left corner who switches every 3 minutes between watering plants, baking cookies, reading and working on a laptop (gentle animations, frozen by Calm). In Appearance she can be turned off, and her hair color, hair style (bun, ponytail, loose), hair length, skin tone, outfit color and clothes are changeable.
- 2026-11-03 — Clothes: a dress, a top with pants, or a top with a skirt. Hairong tried each option and saw her clothes change.
- 2026-11-05 — Schedule a task: a Schedule link on each unfinished card opens a small panel (day, start time, length); "Add to Google Calendar" opens Google's new-event page already filled in, and the card shows "Scheduled Thu, Nov 5, 3:00 PM". Remove from plan undoes it; finishing the task clears it. Hairong tried it: "I like this scheduling!!"
- 2026-11-05 — Each hairstyle has its own bangs: side-swept (bun), parted in the middle (ponytail), cut straight across (loose). Found in the say-what-you-saw lesson, when Hairong noticed the bangs never changed; Hairong checked all three.
- 2026-11-05 — Eight more companion hairstyles (11 in all): braids, twin buns, bob, high ponytail, twin tails, curly, half-up bun, and big waves (大波浪, which Hairong asked for), each with its own bangs and a short and long version. Hairong checked them in the brush panel.
- 2026-11-05 — Hairong confirmed in real Chrome that the "Welcome back" box appears after leaving a running task (tested with `?away-minutes=0.1`, switching to another app for ~10 s).
- 2026-11-05 — Hairong confirmed in real Chrome that closing the tab pauses a running task, with a note on reopening.
- 2026-11-05 — Hairong confirmed in real Chrome that the 25-minute celebrations show confetti and a message (tested with `?milestone-seconds=10`).
- 2026-11-05 — 25-minute celebrations reworked: words stay readable for 10 seconds before scattering; tapping Done clears them at once; one emoji only; warmer messages (praise plus what the work is building); each word in one of four muted theme colors; in the task list the message shows inside the running task's box under the timer, and above the task name in the focus view. Hairong tried it and liked the colors.

## Next

1. **Restyle the whole page in a clean, elegant, French-fashion style** (asked 2026-11-05, Hairong liked the new celebration word colors and wants the page to match). Waiting on Hairong's answers before building: how they'll know it's done (which screens), whether to keep and restyle all six themes or replace them, and what must stay (companion, edge decorations, serif font). Then Claude makes three small mockups of the task list (e.g. Parisian boutique, soft Provence, classic couture) for Hairong to pick from.

## Decisions

- **2026-10-06 — Start fresh instead of continuing the calorie-calculator prototype.** Hairong would actually use a focus/anti-procrastination app.
- **2026-10-06 — Count-up timer, no Pomodoro.** Hairong finds 25-minute Pomodoro breaks interrupt them once they are in a flow. Time-mark celebrations (suggested by Claude) encourage without stopping work.
- **2026-10-06 — Tasks accumulate time and can be resumed.** Mostly one-off homework tasks, but Hairong wants to leave a task and come back to it later.
- **2026-10-06 — Web app, mobile-first.** Hairong will use it mostly on their phone but also on a laptop; YouTube embeds work easily in a browser; a classmate can open a link. Alternatives considered: native iOS/Android (would need installation and wouldn't run on a laptop). Known limit: mobile browsers usually stop YouTube audio when the screen locks or the app is in the background.
- **2026-10-06 — TypeScript + Vite, localStorage, GitHub Pages.** Small mainstream stack, no accounts or server needed, free hosting. Suggested by Claude; Hairong can overrule.

- **2026-10-11 — A running timer keeps counting when the page is closed.** Hairong chose this so switching to another app to write a report still counts. Stored as banked time + start timestamp rather than a ticking counter.
- **2026-10-11 — Only one timer runs at a time.** Starting a task pauses others, keeping totals honest. Suggested by Claude.
- **2026-10-06 — Installed Node with nvm** (no Homebrew/Node on the Mac); nvm needs no admin password. Alternative: the nodejs.org installer.
- **2026-10-11 — Style: option C's colors with option A's font.** Hairong wanted the app more elegant and refined (更精致); chose from three mockups (classic serif, quiet minimal, soft and sweet).
- **2026-10-11 — Delete uses Undo, not a confirmation popup.** Hairong preferred this: popups are annoying on a phone, and Undo still protects against mis-taps.
- **2026-10-11 — Keep deleted tasks for 14 days.** Hairong wanted a way to get tasks back later, like a recycle bin; deleting pauses the timer so days in the history don't count as work. Delete forever takes two taps instead of a popup.
- **2026-10-11 — Space = play/pause like a music player.** Hairong chose this over pause-only, so one key steps away from and back into work.
- **2026-10-11 — Calendar records sessions from now on.** Earlier time was saved only as one total per task, so it can't be placed on dates. Deleted tasks' time stays in the calendar because the work really happened (Hairong's call). Weeks start Monday; dates always in English.
- **2026-10-11 — Calendar icon instead of tabs.** Hairong didn't like the Tasks/Calendar tab bar; a corner icon keeps the main screen cleaner.
- **2026-10-11 — Decorations are realistic, soft, and clearly animated.** Hairong found the first outline-style versions too faint and cartoonish ("anime clouds"), wanted bigger shapes and more visible motion, and dropped petals/vines/sparkles in favor of clouds, waves, bamboo, tree shadow, and snow. The paintbrush moved from the top-left (didn't look pretty) to beside the calendar icon.
- **2026-10-11 — Focus view in the app window, plus optional browser full screen.** Hairong wanted the timer full-screen when working on a task. iPhone Safari can't make web pages full screen, so the app view always fills the window and the ⤢ button appears only where the browser supports it. The timer sits at the exact center of the screen, with the task name above and buttons below.
- 2026-10-11 — The Done celebration's emoji and encouraging messages match the chosen theme (e.g. Ocean: 🌊 "Another wave conquered! 🐚").
- 2026-10-11 — Appearance panel lists Theme first, then Edge design and Calm.
- 2026-10-13 — YouTube looper: paste a link from the music-note icon; it plays and loops in a small corner player on every screen (including the focus view); last 5 videos remembered; × stops it. Hairong tried it with their own music.
- 2026-10-13 — The music player can be dragged anywhere by its ⠿ bar (or moved with arrow keys); it stays on screen and remembers its spot.
- 2026-10-13 — Compact music player: a shrink button toggles a quiet 200 × 200 square (the smallest YouTube allows); the choice is remembered.
- 2026-10-13 — The music player's top bar is invisible until the mouse comes near the player (faint on touchscreens); only keyboard focus keeps it shown.
- **2026-10-13 — Music player can be small but never hidden.** Hairong wanted an icon-only player so music doesn't draw attention; YouTube's embed rules forbid hiding or covering the player or making it smaller than 200 × 200, so a compact, quieter 200 × 200 mode was built instead.
- **2026-10-25 — Spotify / Apple Music dropped.** Hairong decided they don't want it after hearing the options (pasted playlist embeds, or account login needing Spotify Premium / a paid Apple developer account).
- **2026-10-25 — Closing pauses; long time away asks.** Hairong found it confusing that the timer kept counting after leaving. Chose: closing the window pauses the task at the moment it closed; returning after 20+ minutes in another app asks "Count that time?" (Keep / Remove). 20 minutes so short app switches don't nag.
- **2026-10-27 — Classmates try it on Hairong's laptop.** GitHub Pages isn't possible (the repo is private in the course org, and Hairong lacks admin rights); Hairong declined Netlify and preferred a local preview on their laptop for classmate testing.
- **2026-10-27 — Task groups first, from Saloni's feedback.** Saloni (classmate, 10/27) asked to group and color-code tasks so the calendar shows a group's total and each task inside it, with colors that follow the theme. Hairong chose it first "because it helps people better track their progress on a certain type of work." Cards keep their order with a colored edge rather than being sorted under headings (Claude's choice, open to change); moving a task into a group also moves its earlier time.
- **2026-10-25 — Celebrate every 25 minutes of focus.** Hairong chose 25 minutes, confetti with words that scatter like confetti, text + emoji, and an off switch.
- **2026-11-03 — YouTube looper dropped.** At the group presentation, classmates said it seemed unnecessary: YouTube has its own loop, and people can play background music there and hide it behind the screen. Hairong took this back as the one change: "Make the looper disappear." Removed for good rather than hidden behind an on/off switch (Claude's suggestion, which Hairong approved), so there is less on screen and less code to maintain. Songs saved earlier stay in the browser, unused.
- **2026-11-03 — A companion to feel accompanied.** Hairong wanted a little person doing her own things on the screen, so users feel accompanied when they look up and see her watering plants, baking cookies, reading or working on a laptop. At the plan stage Hairong added that users should be able to change her hair color, length, style, skin color and clothes. Drawn as simple flat shapes in code, so she follows the theme and needs no image files.
- **2026-11-03 — Changeable clothes.** Hairong didn't want her always in a dress. Done meant the tests pass and Hairong can change her clothes themself.
- **2026-11-05 — Calendar connection by link, for scheduling ahead.** At the 11/03 group presentation, classmates suggested scheduling elements such as connecting to Google Calendar (and a count-down timer, not taken up). Hairong chose the calendar connection as the one change. Claude suggested Google Calendar's pre-filled "add event" link instead of a full sign-in connection, because the latter needs a Google developer project, a sign-in screen and approved test users, the kind of account setup Hairong found messy before; Hairong agreed. Removing a plan in the app does not delete the Google event.
- **2026-11-05 — More hairstyles, Hairong's pick.** Hairong chose all seven styles Claude listed, then asked for big waves too. Hairong left the bangs to Claude; Claude picked them per style (e.g. swept back for the high ponytail, a curly fringe for curly).
- **2026-11-05 — Celebrations last longer, feel warmer, and sit with the task.** Hairong found the old 25-minute message too short, not encouraging enough, and still scattering over the Done celebration. Hairong chose 10 seconds, one emoji, messages in the tone of their examples, colored words, and the message inside the task's box. Hairong first chose a different color per letter, then per word. The first colors (the theme's group colors) didn't match the theme, so each theme got four muted word colors: three from its own color family plus one soft accent, each checked to be readable on its card.
- **2026-11-05 — The app stays in English.** Claude put Hairong's example lines (one in Chinese) into the app as they were; Hairong pointed out the app and its requirements are English and the lines were only examples of tone. They were replaced with new English messages.

## Problems

- **2026-11-05 — The longer celebration ran into the task name in the focus view.** It floated at a fixed spot near the top, so a two-line message covered the name. It now has its own slot just above the name and grows upward. Also, with the `?milestone-seconds=10` test shortcut, each message was replaced just before it would scatter, because messages now hold for 10 seconds; test with `?milestone-seconds=30`.
- **2026-11-05 — Big waves looked cut off from her head.** Hairong said the round head and the wavy hair behind it felt disconnected (割裂). The waves started beside her eyes and bulged out straight away, so the head looked like a ball stuck on a wavy shape. Redrawn to start at the crown as a dome slightly larger than the head, hug her face, and only wave from the chin down; Hairong liked it.
- **2026-10-06 — No Node.js on the Mac.** Installed Node 24 with nvm (no admin password needed). Commands run with `~/.nvm/versions/node/v24.21.0/bin` on the PATH.
- **2026-10-11 — Clouds looked fake.** Shading was applied per puff (looked like balls), and a flat base oval plus darker shade ovals showed as a "saucer" under each cloud. Fixed by one gradient across the whole cloud and a lumpy base of small puffs.
- **2026-10-11 — Panels closed when tapping near their edges.** "Tap outside to close" treated the dialog's own padding as outside. Fixed in `src/dialogs.ts` by checking the click target and position.
- **2026-10-25 — Detecting "closed" and "away" was unreliable.** Tab closes don't always announce themselves (phones especially), so the app notes "still open" every 5 s and treats a gap of 15+ s as closed. Switching apps in Chrome doesn't hide the page and focus signals don't arrive when focus is in the YouTube frame, so the app checks every second whether the page is visible and focused. The Claude preview browser reports neither, so these must be tested in real Chrome.
- **2026-10-13 — Hidden player bar wouldn't hide.** Hovering the YouTube video isn't visible to the page, so the bar now appears when the mouse comes within 30px. It also stayed visible after clicking a bar button because the button kept focus; now only keyboard focus (`:focus-visible`) keeps it shown.
- **2026-10-11 — Stopping music might leave it playing hidden.** The player still reported "playing" right after stop. × now destroys the player entirely; the next song creates a fresh one.
