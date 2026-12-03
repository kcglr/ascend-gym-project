# Better by Day

The app was called Ascend 66 until 2 Dec 2026. Its folder, its address (`66/`), its save key
(`ascend66.v1`) and the `app` field of its backups keep the old name on purpose: changing any of
them would lose players' saves or old backups. The iPhone app started afresh under a new identifier,
`com.kcglr.betterbyday`, on the same day.

Sixty-six days, one new baseline. A habit program in which your habits are daily quests: you answer
eleven questions, get a rating in five stats, and a program is built from the answers that starts
light and climbs once a week to Day 66. Clearing quests earns XP, levels and a streak. After Day 66
the player graduates, then holds what they built or climbs into a harder arc of 66 days. Around that
sit a shadow to beat every day and a boss every week, a monthly league with an oath, friends by
code, a card of the day, a journal, an insight screen, 50 achievements and seven small tools.

It started as a study of the 66-day habit apps already on the store and was then given a look of
its own: its own colours and typefaces, beside its own mark, 53 paintings and copy, all made for
this app. `store/README.md` holds the rules that keep it so.

**Where it lives: https://kcglr.github.io/ascend-gym-project/66/** The main link of the site
forwards here. The first app of this repository, Ascend: Daily Quest, was the top of the site
until 30 Nov 2026 and is retired; a phone that kept it is moved over (see `moved/` and the main
README). This address stays as it is, because it is the one the app is installed from.

## What is in it

| Part | What it does |
| --- | --- |
| The opening | A poster, your name, 11 questions, a rating for Day 1 and what Day 66 can look like, a program suggested from the answers (5, 6 or 8 habits out of 21, or the hero routine of 100 push-ups, 100 sit-ups, 100 squats and a 5 km run), then the two modes. "Look around first" opens a sample Day 14 instead. |
| Today | The sunrise dial (one tick for every day of the arc, the sun on today, a tap on a tick goes to that day) with the day counter inside it, four stones (streak, level, XP, achievements), the shadow or boss of the day, the card of the day, and the board: To do, Done, Skipped. A task is ticked, swiped, or opened for its sheet (amounts, the week, skip, edit, its tool). Day 1 opens three tasks and one more joins each day. Goals step up once a week. |
| Streak | Two tasks a day keep it. A missed day still counts if three quarters of the next day's board is done (once a week, not in Hard Mode). 7, 14, 33 and 66 days pay a bonus, then 100, 365 and every 66th day after 66, each once in a lifetime. A new day starts at 4:00. The flame of the streak sheet grows with it, from small on day 1 to its fullest on day 66, and each of those four days lights another part of it (a white core and side flames, embers, a halo, a ring). |
| Hard Mode | Miss a day and the run starts over at Day 1, with one pass. The program cannot be edited, a skip costs 10 XP, there is no pause and no mending, and it cannot be switched off. |
| After Day 66 | Keeping the last day of an arc graduates it: a look back over the 66 days (Day 1 against now, every day, what the days added up to, the hardest week, the first and last journal lines and photos) that ends on a keepsake card to save or share, and the choice. **Hold** keeps every habit at its goal, gives one free rest day a week and has no end day. **Climb** is a new arc of 66 days whose goals rise up to a quarter, to a ceiling (water, protein, a daily run and the clock habits hold), and lets the bars rise again. Without a choice Day 67 holds by itself, and for its first week Today still offers the choice. The streak carries across, and "Start over with new questions" stays. |
| Pause and Return | From the streak sheet an arc can be paused for 3, 7 or 14 days (21 per arc, not in Hard Mode): the day, the goals and the streak wait. After three or more days away the app takes those days out of the arc and brings the board back in steps, from the three easiest tasks to the whole board within five days. The window that opens never says a streak was lost. |
| Character Mode | A shadow falls when three quarters of the day is done. A boss looks at the whole week and needs its last hit on its own day. Shadows sometimes drop gear, bosses always do, and gear adds to the rating. |
| Insight | Your class, the five stats now and at Day 66, XP by day, how each habit is holding, and suggestions (add a habit, raise a goal). |
| Journal | A mood and a few lines for today, a photo kept on the device, and the road so far day by day. Earlier arcs stay readable, and the Collection keeps every keepsake card. |
| League | A season is a calendar month. You take an oath, then climb six leagues by the XP you earn. |
| Tools | Focus timer, guided breathing sessions, workout tracker, rep counter, eight book summaries, Phone Down, and a fuel log. Each one counts toward the task it belongs to. |
| Settings | The program and its tasks, sound, vibration and voice, backup and restore (as a file, or as text to paste), the app version, and the Lab. |

**What it does not do, and says so on its screens.** There is no server and there are no accounts,
so the 39 rivals on the league table are simulated on the device, and friends reach each other
with a code that holds a snapshot of where they stand. A web app cannot block other apps: Phone
Down keeps the screen awake and ends the session if you leave. The fuel log is typed, not read
from a photo. There are no notifications, no widgets and no paywall.

**The Lab** (Settings) moves the app's clock ahead one day at a time, to see what tomorrow asks or
what a missed day costs. It is a sandbox: the save is kept aside before the first skip, Today shows
a bar while the clock is ahead, and "Back to real time" puts everything back.

## Files

| File | What it is |
| --- | --- |
| `src/data.js` | What the app knows (`D66`): the questions, 21 habits, classes, bosses and shadows, gear, 50 quotes from old books with their authors, achievements, league tiers and rivals, sessions, workouts, book summaries, foods. |
| `src/engine.js` | Every rule (`E66`). Pure logic: no DOM and no storage. A function that changes the save takes the moment it happens and returns a list of events (`done`, `clear`, `kill`, `level`, `ach`, `missed`, `reset` ...), which is what the page celebrates. |
| `src/ui/` | The page, as nine files that the build joins into one script in this order: `core` (drawing, sound, the registries), `look` (shared pieces), `onboard`, `home`, `arcs` (graduating, the look back, the keepsake card, Hold or Climb, the pause), `pages`, `league`, `tools`, `main`. They share one scope, so a name can only be declared once; the build checks that. |
| `src/css/` | The look, in nine files joined in name order. The last, `70-wide.css`, is the open iPhone Duo. |
| `src/shell.html`, `src/artifact.html`, `src/body.html` | The two documents the page is built into, and the fixed layers both share. |
| `src/pwa.js`, `src/sw.js`, `src/manifest.webmanifest` | The shell of the installable app (`window.AppShell`: versions, updates, installing), its service worker and its manifest. |
| `assets/` | The 53 paintings as WebP: 13 scenes, the keepsake painting, the ten pictures on the cards of the day, two per stat, and the 29 task paintings (`t-*`), one for each of the 21 habits and eight more a player can give a task of their own. |
| `art/` | `src/` holds the paintings as they were made, `process.py` turns them into `assets/`, `card-prompts.md` keeps the prompt and job id of each card picture and of the keepsake, `task-prompts.md` those of the task paintings, `icon.md` says how the app icon was made (`src/icon.png`, recoloured by `icon-colour.py`), and `icons.js` scales that picture into the home-screen icons and sets it on the 13 iPhone launch pictures. |
| `fonts/`, `icons/`, `splash/` | Saira, Figtree and JetBrains Mono (SIL Open Font License), the icons and the launch pictures. |
| `build.js` | Builds `dist/site/66/` (the web app) and `dist/artifact66/` (the same page as a Claude Artifact). It stops if the script does not parse, if a picture, an icon or a file is missing or unused, or if a token of the look is set twice. |
| `tests/engine.test.js` | 76 rule tests. |
| `tests/ui.test.js` | 37 checks that drive the page in a phone-sized browser with a fixed clock: the opening, the board, sheets, journal, league and friends, tools, a new day arriving, the Lab, backup and restore as a file and as text, Hard Mode, graduating on Day 66 and the Hold or Climb that follows, a pause, a mended day, a return after days away, every screen at 390 and 320 px and on the iPhone Duo closed and open (with its island at the side, and nothing to tap on the fold), the rail and the two halves of the open Duo, and the Artifact form with and without the viewer's file save. `W=320 H=568 node ascend66/tests/ui.test.js` runs all of it on the smallest phone. |
| `tests/pwa.test.js` | 8 checks of the installable app and of the top of the site: install tags and manifest, the offline copy, a new version arriving in use and at launch, the main link forwarding here, and a phone that kept the first app being moved over (both apps kept, the first app left open, this app opened directly) with the first app's worker and copy cleared and both saves kept. |
| `tests/gallery.js` | Saves a picture of every screen for looking at the design. |

## Build and test

```
node build.js                          # at the top of the repository: builds everything in dist/
node ascend66/build.js                 # only this one
node ascend66/tests/engine.test.js     # the rules
node ascend66/tests/ui.test.js         # the page in a browser (after a build)
node ascend66/tests/pwa.test.js        # the installable app in a browser (after a build)
node ascend66/tests/gallery.js [folder] [width] [height] [scale]
node ascend66/art/icons.js [icons|splash]
```

The build and the rule tests need only Node. The browser tests, the gallery and the icon script
need Playwright with Chromium.

## How it is made

- **Days.** A day runs from 4:00 to 4:00. `settle()` closes the days that passed while the app was
  shut: it marks what was missed, lets shadows get away, applies Hard Mode, ends a season at the
  turn of a month, takes days away out of the arc, and after the last day of an arc starts the next one
  (a Hold, unless the player chose). The page calls it when it opens and when
  a new day arrives while it is open.
- **The save** is one JSON object in `localStorage` under `ascend66.v1` (journal photos are in
  IndexedDB). A backup is that object in a small wrapper, saved as a file or copied as text, and it
  comes back from a file or from pasted text. While the Lab's clock is ahead, a backup holds the save
  that was kept aside. `load()` brings an older save up to date and refuses anything that is not one.
- **Drawing.** Every screen is described as HTML from the save and patched into the page by key
  and position, so what stays on screen stays the same element and keeps its scroll, focus and
  running transition. Buttons carry `data-act="name:argument"`, and one listener runs them.
- **The look** is "Dawn": a warm plum dusk for the ground and warm white ink, with Saira set at its regular
  width or very narrow for display. Everything earned or lit (XP, the streak, levels, a cleared day) is first
  light: the big moments shimmer from sunrise gold through coral to lilac (`--sheen`), the small marks are
  apricot (`--or`), and the main button is a sunrise. These are a handful of tokens at the top of
  `src/css/00-base.css`, where the night look they replaced is written down too. Gold stays only where it is
  the name of the thing: the Gold and Ascendant leagues, mythic cards, the top three ranks. Each stat has a
  hue, each league a colour. Glows are kept for what matters now: the day, the primary button, a reward.
- **The paintings carry no colour of their own.** `art/process.py` keeps the scenes, the task paintings, the
  welcome picture and the boss as light alone, in grey, and the app lays the theme's `--tint` over them, so
  a new set of colours never needs new paintings. The cards and the keepsake are collected for their colours
  and keep them; the originals in `art/src/` keep theirs too.
- **The iPhone Duo.** Closed (466 x 678 points) it is a phone. Open (890 x 626) the screen is two halves with
  the fold between them: on the left a rail with the five tabs and the main pane of the tab (the day, your
  class, today's entry, your league, the tools), on the right the rest of the tab (the board, the charts, the
  road so far, the table). Pages, sheets and the big moments open in the right half, as a detail opens beside
  its list; a page opened from the left half takes the place of the one there, and another tab closes them.
  Each half scrolls on its own, and nothing that is tapped comes within 16 points of the fold. The tabs mark
  their two halves with `panes()` (in `src/ui/look.js`); on a phone the panes are `display: contents`, so the
  blocks stand in one column in the same order. Any screen at least 700 wide and 460 tall gets the two
  halves (`wide` in `src/ui/core.js`, the media query in `70-wide.css`). The island sits at the side of both
  screens, so every edge takes its own safe area. The installed app fills the open screen only once it is
  built with the iOS 27.1 SDK; until then iOS shows it there at phone size.
- **Layout rules.** A column of blocks is a grid with `minmax(0, 1fr)`, so a long word or a wide
  button never widens the page. Class names are shared across all the files, so a short name that
  also means a state (`.xp`, `.foe`) is scoped to its parent. The browser tests fail if anything
  is wider than the screen.
- **Sound and vibration** are made in the page (no audio files) and wait for the first touch.
- **Browsers.** Written for current phones: Safari 16.4 or Chrome 111 and later. Tints are mixed with
  `color-mix()`, and an older browser would show the app without them.
- **As a Claude Artifact** the same page runs without the installable shell. A page there cannot
  start a download, so a backup file goes through the viewer's own save (the `downloads`
  capability, declared when the page is published) and is only offered where the viewer answers.
  The backup as text is always there, and where copying is refused the text is shown to be copied
  by hand. Progress is kept in the browser the page is opened in. Its side gutters follow the
  phone's safe areas.
- **After the first app.** A phone that kept the first app still has that app's service worker,
  whose scope covers this folder too and which passes its requests through to the network. This
  app registers its own worker for `66/`, with its own cache names, and only counts that one as
  its offline copy. The worker in `moved/` then removes the old one.

## Art

All 53 paintings were generated for this app with the Higgsfield connector. The 13 scenes came
first (model `z_image`, 1.95 credits in total). The ten pictures on the cards of the day, two per
stat, were made on 1 Dec 2026 in the same look (model `z_image` again, 0.15 credits each);
`art/card-prompts.md` holds their prompts and job ids. The keepsake painting, the dawn at the
end of the look back, was made the same day the same way (four drafts, 0.6 credits). Every prompt describes a scene and a palette and never names a game, a
show, an app or an artist. The app icon, two chevrons of sunrise glass on a cream tile (and on plum in dark mode), was generated
on 2 Dec 2026 (model `gpt_image_2_6`, 1.25 credits); `art/icon.md` holds its prompt, its job id, how
the dark version is made and what it was compared with. The 29 task paintings were made on 2 Dec 2026
(models `gpt_image_2_6` and `nano_banana_pro`, 2 credits each: each drew two drafts of every scene
and the best of the four was kept):
one for each habit, so no two tasks in a list share a picture, and eight more for tasks a player
writes; `art/task-prompts.md` holds the shared prompt, each scene and each job id. The logo inside the app, the small icons,
the shadows, the crests, the card backs and the achievement emblems are drawn as SVG in the code.
