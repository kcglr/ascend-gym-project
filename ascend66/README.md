# Logged In

The app was called Ascend 66 until 2 Dec 2026 and Better by Day until 3 Dec 2026. Its folder, its
address (`66/`), its save key (`ascend66.v1`) and the `app` field of its backups keep the first name
on purpose: changing any of them would lose players' saves or old backups. The iPhone app started
afresh under a new identifier, `com.kcglr.betterbyday`, on 2 Dec 2026, and keeps it: a phone treats
another identifier as another app.

The name is always written as two words, "Logged In": never as one word, never with a capital in
the middle, and never set in blue. In the wordmark the first word carries the colour. The build's
own names (the certificate and profile names, the sealed copy's file name and the workflow's
artifacts) still say Better by Day, so that the builds keep finding what earlier builds made.

Ten chapters, ten bosses, one new baseline. A habit program in which your habits are daily quests: you
answer eleven questions, get a rating in five stats, and a program is built from the answers that
starts light and is walked as a road. A kept day (two tasks) is a step; a missed day is no step, and
the road waits. Seven places make a chapter, and the seventh is its boss's: the boss falls on a kept
day there once the chapter's work is done (70%, a little less after every try), and then the goals
climb a rung. When the tenth boss falls the player graduates, then holds what they built or climbs
into a new road. Clearing quests earns XP, levels and a streak. Around that sit a shadow to beat every
day, a monthly league with an oath, friends by code, a card of the day, a journal, an insight screen,
50 achievements and seven small tools.

It started as a study of the 66-day habit apps already on the store and was then given a look of
its own: its own colours and typefaces, beside its own mark, its own paintings and copy, all made for
this app. `store/README.md` holds the rules that keep it so. On 3 Dec 2026 it was given a shape of
its own too: an arc is ten full weeks (70 days, `E66.LEN`), and the app counts it in weeks and
bosses ("Week 2 of 10", "Boss 2 of 10"), never as a number of days. The game already climbed in ten
weekly steps with a boss at the end of each, so the tenth week only became a whole one. A save from
before is carried over by `load()` in `src/engine.js`: an arc begun at 66 days keeps them to its end,
so nothing moves under a player in the middle of one, and the arc after it is ten weeks; the streak
marks a player was paid for at 33, 66 and every 66th day count as the ones at 35, 70 and every 70th.
Friend codes begin with `BBD-`; the older `A66-` ones are still read.

**The road (save format 3, 3 Dec 2026).** The same evening the fixed time period went: an arc is a
road of ten chapters (`E66.CHAPTERS`) of seven places (`E66.PLACES`), and the player's place is
counted from the days they kept, never stored (`road()` in `src/engine.js`). `P.ch` holds the arc day
each chapter began on and each task's `up` the days its goal stepped up, so a goal climbs when a boss
falls (or a chapter ends without Character Mode), never by the calendar. `P.len` is the day the road
would end on if every day from here were kept, so it moves out by one with every day that made no
step. Arc days are still calendar days for the journal, the streak, the pause and the Return. A save
of format 1 or 2 with a running arc becomes a road where it stands: its goals stay on their rung. A
Hold has no road and stays ten calendar weeks. The road's page (`src/ui/road.js`) draws the chapter
as a map running toward the boss's sunrise, and Today shows it as a strip of seven places.

**The places of the road (3 Dec 2026).** With Character Mode, each of the six places before a boss is
one of two the road offers (`offers()`: the first chapter's by hand, the rest shuffled from the
player's seed, so they are the same on every look and never for sale), picked on Today until the
first task of its day (`way()`, `goTo()`; `P.way` holds the picks, `P.got` the day each quiet place
paid). A Shadow falls at three quarters of the day; a Long Shadow only to the whole board, for 40 XP
and a sure piece of gear. The quiet places hold no fight and pay once (`stay()`, `arrive()`): a Cache
gives a card the collection lacks at half the board, a Page 20 XP and a card drawn twice (the rarer
kept) for three lines in the journal, a Camp a rest day for the pack (`P.pack`, at most two, spent by
itself on the next missed day outside Hard Mode, which then neither breaks the streak nor makes a
step), and a Crossroads 25 XP for one habit done a rung above its goal, and five points off the
chapter's boss. From chapter 2 every boss also asks something of its own (`term()`: the whole board
once, three quarters of the board on three days, or the habit done least in the chapter before),
and every second try asks a day less of it. Without Character Mode the road has no places.

**Where it lives: https://kcglr.github.io/ascend-gym-project/66/** The main link of the site
forwards here. The first app of this repository, Ascend: Daily Quest, was the top of the site
until 30 Nov 2026 and is retired; a phone that kept it is moved over (see `moved/` and the main
README). This address stays as it is, because it is the one the app is installed from.

**It is also a native app for iPhone and Android** (`native/`, see [The native app](#the-native-app)):
the same page, carried inside the app, with the phone's own haptics and share sheet. It is built
on GitHub and is not in a store yet.

## What is in it

| Part | What it does |
| --- | --- |
| The opening | A poster, your name, 11 questions, each with the painting of what it asks about (across the top of a phone, in the left half of an open Duo), a rating for Day 1 and what Week 10 can look like, a program suggested from the answers (5, 6 or 8 habits out of 21, or the hero routine of 100 push-ups, 100 sit-ups, 100 squats and a 5 km run), then the two modes. "Look around first" opens a sample Day 14 instead. |
| Today | The player card (the painting of the player's level, a new one every five levels; rating, class, level, name, the way to the next level, and three boxes: streak, XP, achievements), which turns over on a tap or a sideways swipe to Insight (the last two weeks, the five stats, the strongest day, the task that gets away); under it the day (what is next, a bar for each task; on another day how it went), the shadow or boss of the day, the card of the day, and the board: To do, Done, Skipped. A task is ticked, swiped, or opened for its sheet (amounts, the week, skip, edit, its tool). Day 1 opens three tasks and one more joins each day. Goals step up once a week. |
| Streak | Two tasks a day keep it. A missed day still counts if three quarters of the next day's board is done (once a week, not in Hard Mode). 7, 14, 35 and 70 days pay a bonus (the days of the first, second, fifth and last boss), then 100, 365 and every 70th day after 70, each once in a lifetime. A new day starts at 4:00. The streak sheet shows the days of the arc a week to a row, ten rows for ten weeks. Its flame grows with the streak, from small on day 1 to its fullest on day 70, and each of those four days lights another part of it (a white core and side flames, embers, a halo, a ring). |
| Hard Mode | Miss a day and the run starts over at Day 1, with one pass. The program cannot be edited, a skip costs 10 XP, there is no pause and no mending, and it cannot be switched off. |
| After week ten | Keeping the last day of an arc graduates it: a look back over the ten weeks (Day 1 against now, every day, what the days added up to, the hardest week, the first and last journal lines and photos) that ends on a keepsake card to save or share, and the choice. **Hold** keeps every habit at its goal, gives one free rest day a week and has no end day. **Climb** is a new arc of ten weeks whose goals rise up to a quarter, to a ceiling (water, protein, a daily run and the clock habits hold), and lets the bars rise again. Without a choice the next day (Day 71) holds by itself, and for its first week Today still offers the choice. The streak carries across, and "Start over with new questions" stays. |
| Pause and Return | From the streak sheet an arc can be paused for 3, 7 or 14 days (21 per arc, not in Hard Mode): the day, the goals and the streak wait. After three or more days away the app takes those days out of the arc and brings the board back in steps, from the three easiest tasks to the whole board within five days. The window that opens never says a streak was lost. |
| Character Mode | A shadow falls when three quarters of the day is done. A boss looks at its whole chapter: it falls on a kept day at its place once 70% of the chapter's work is done, and one not beaten stays and asks 3 points less after every try (never under 40%). Shadows sometimes drop gear, bosses always do, and gear adds to the rating. |
| Insight | Opens from the back of the player card on Today. It reads as rows, not boxes (5 Dec 2026): what the days say in one gold line (the strongest day and where it slips), the surest habit and the one that gets away, the tasks done against the plan, the week day by day and the time of day most is done, then and now for each habit, suggestions (add a habit, raise a goal) and tips for the weakest side. |
| Journal | A mood and a few lines for today, a photo kept on the device, and the road so far day by day. Earlier arcs stay readable, and the Collection keeps every keepsake card. |
| League | A season is a calendar month. You take an oath, then climb six leagues by the XP you earn. |
| Train and More | The tab bar is Road, Train, Today, League and More (A-125, 10 Dec 2026). Train opens on the rep counter whenever today has something to count (push-ups, sit-ups, squats): the counter stays open after a set is added and moves on to the next exercise not done, and the other tools are one tap away at its top (on a day with nothing to count, Train is the tools). More gathers the Journal, Insight, the Collection, the achievements, all the tools and Settings. One red dot at a time on the tab bar. |
| Tools | Focus timer, guided breathing sessions (read aloud by one of two voices made for the app, Maren or Edmund, in the iPhone app; by the device's own voice elsewhere), workout tracker, rep counter, eight book summaries, Phone Down, and a fuel log. Each one counts toward the task it belongs to. |
| Settings | Grouped like the phone's own settings: a profile card (name, class, this run and the totals), the program (tasks, Character Mode, Hard Mode, earlier runs), sound, vibration and the voice of the guided sessions, backup and restore (as a file, or as text to paste), the small print, starting over, and the Lab, folded at the foot. Each kind of thing has a page of its own. |

**What it does not do, and says so on its screens.** There is no server and there are no accounts,
so the 39 rivals on the league table are simulated on the device, and friends reach each other
with a code that holds a snapshot of where they stand. A web app cannot block other apps, and
the first native build does not do it yet: Phone Down keeps the screen awake where it can and ends
the session if you leave. The fuel log is typed, not read
from a photo. There are no notifications, no widgets and no paywall.

**The Lab** (Settings) moves the app's clock ahead one day at a time, to see what tomorrow asks or
what a missed day costs. It is a sandbox: the save is kept aside before the first skip, Today shows
a bar while the clock is ahead, and "Back to real time" puts everything back.

## Files

| File | What it is |
| --- | --- |
| `src/data.js` | What the app knows (`D66`): the questions, 21 habits, classes, bosses and shadows, gear, 50 quotes from old books with their authors, achievements, league tiers and rivals, sessions, workouts, book summaries, foods. |
| `src/engine.js` | Every rule (`E66`). Pure logic: no DOM and no storage. A function that changes the save takes the moment it happens and returns a list of events (`done`, `clear`, `kill`, `level`, `ach`, `missed`, `reset` ...), which is what the page celebrates. |
| `src/ui/` | The page, as ten files that the build joins into one script in this order: `core` (drawing, sound, the registries), `i18n` (the other languages: every text is exchanged just before it is seen), `look` (shared pieces), `onboard`, `home`, `arcs` (graduating, the look back, the keepsake card, Hold or Climb, the pause), `pages`, `league`, `tools`, `main`. They share one scope, so a name can only be declared once; the build checks that. |
| `src/css/` | The look, in ten files joined in name order. `70-wide.css` is the open iPhone Duo; the last, `80-lang.css`, is the Language page and what a language needs changed (a longer word, another script). |
| `src/l10n.js` | How an English text is looked up in the table of another language (`L66`). Pure logic, like the rules. |
| `lang/` | One table per language, `<id>.json`: each English text of the app and its translation. `ios.json` holds the two sentences iOS shows when it asks for the camera and the photos. See Languages below. |
| `src/shell.html`, `src/artifact.html`, `src/body.html` | The two documents the page is built into, and the fixed layers both share. |
| `src/pwa.js`, `src/sw.js`, `src/manifest.webmanifest` | The shell of the installable app (`window.AppShell`: versions, updates, installing), its service worker and its manifest. |
| `src/native.html`, `src/native.js` | The document and the shell of the native app. This `window.AppShell` has no worker, no manifest and no updates to fetch; it gives the page the phone's haptics and the share sheet, through the bridge the native app puts into the page. |
| `native/` | The native project (Capacitor 8): `ios/` for Xcode, `android/` for Gradle, `capacitor.config.json` with the app's name and identifier, `package.json` with the exact versions of the bridge and its three plugins, and `ci/` with the scripts the build on GitHub runs. |
| `assets/` | The paintings as WebP: 12 scenes, the ten bosses (`boss-*`, each a second time small, `-s`, for the Today tile and the list of bosses), the keepsake painting, the fifty paintings of the cards of the day (`q-01` to `q-50`, one for each line, each a second time small, `-s`, for the Collection), the ten paintings of the level-up card (`lv-*`, in colour, one for every five levels), and the 29 task paintings (`t-*`), one for each of the 21 habits and eight more a player can give a task of their own. Eleven task paintings are there a second time, large and upright (`big-t-*`): the ones the opening shows in the left half of an open Duo. |
| `art/` | `src/` holds the paintings as they were made, `process.py` turns them into `assets/`, `opening.py` makes the large upright ones of the opening from the full-size masters, `card-prompts.md` keeps the prompt and job id of each card picture and of the keepsake, `task-prompts.md` those of the task paintings, `boss-prompts.md` those of the ten bosses, `motion-prompts.md` those of the bosses' loops (made by `loops.py`), `place-prompts.md` those of the places of the road and of a chapter's start and finish, `level-prompts.md` those of the level-up card's ten paintings and of the other heroes a player can pick, `icon.md` says how the app icon was made (`src/icon.png`; `icon-variants.py` makes its dark and tinted versions and the logo in the app), and `icons.js` scales that picture into the home-screen icons and sets it on the 13 iPhone launch pictures, and with `native` into the icons (light, dark and tinted) and launch pictures inside the native project. |
| `voice/` | The two recorded voices of the guided sessions: 44 short MP3 clips (a clip is named for the voice and the line, `f-box-0`) and `voices.json`, which says how they were made and holds every clip's line, length and job. `art/voice-master.sh` levels a take. Only the native app carries them. |
| `motion/` | The bosses' loops: one 4 s HEVC video of each boss's painting (`boss-king.mp4`, no sound) and `motion.json`, which says how they were made and holds every loop's painting, job, prompt and size. Only the native app carries them; the build stops if a boss has none or a loop has a sound track. |
| `fonts/`, `icons/`, `splash/` | Figtree, Dela Gothic One and Literata (SIL Open Font License), the icons and the launch pictures. |
| `build.js` | Builds `dist/site/66/` (the web app), `dist/artifact66/` (the same page as a Claude Artifact) and `dist/native66/` (the folder the native app carries). It stops if the script does not parse, if a picture, an icon or a file is missing or unused, if a token of the look is set twice, or if a voice clip is missing or its line was reworded after it was recorded. |
| `tests/engine.test.js` | 76 rule tests. |
| `tests/ui.test.js` | 45 checks that drive the page in a phone-sized browser with a fixed clock: the opening, the board, sheets, journal, league and friends, tools, a new day arriving, Settings and its pages, the Lab, backup and restore as a file and as text, Hard Mode, graduating on the last day of week ten and the Hold or Climb that follows, a pause, a mended day, a return after days away, every screen at 390 and 320 px and on the iPhone Duo closed and open (with its island at the side, and nothing to tap on the fold outside a window or a toast), the rail and the two halves of the open Duo and its windows and toasts in the middle, the painting of every question on two phones and on the Duo closed and open with nothing to scroll, the card of the day under a finger, and the Artifact form with and without the viewer's file save. `W=320 H=568 node ascend66/tests/ui.test.js` runs all of it on the smallest phone. |
| `tests/pwa.test.js` | 8 checks of the installable app and of the top of the site: install tags and manifest, the offline copy, a new version arriving in use and at launch, the main link forwarding here, and a phone that kept the first app being moved over (both apps kept, the first app left open, this app opened directly) with the first app's worker and copy cleared and both saves kept. |
| `tests/native.test.js` | 14 checks of the page as the native app carries it, with a stand-in for the native side that writes down every call and keeps files: it runs from its own folder with no worker and nothing fetched from outside, its security policy lets in what the app uses and no other script and no fetch, a tick becomes a native haptic on an iPhone and keeps its length on Android, a backup file goes to the share sheet, a closed sheet is not an error, a build without the plugins still works, every save is also written into the app's own files and not more often than needed, the save comes back from there when the phone has cleared web storage, a phone that does not answer does not keep the app from opening, erasing everything erases the copy too, the app says once in the log that it is up, the two recorded voices are in the folder and play (a sample on the Voice page, a line of a session), and a clip that will not play is read by the device's own voice. |
| `tests/l10n.test.js` | The other languages: the lookup's rules, every text of the app's data in every table, and the page walked once in each language that is offered, which fails on a text left in English or a label wider than its box. |
| `tests/gallery.js` | Saves a picture of every screen for looking at the design. |

## Build and test

```
node build.js                          # at the top of the repository: builds everything in dist/
node ascend66/build.js                 # only this one
node ascend66/tests/engine.test.js     # the rules
node ascend66/tests/ui.test.js         # the page in a browser (after a build)
node ascend66/tests/pwa.test.js        # the installable app in a browser (after a build)
node ascend66/tests/native.test.js     # the page as the native app carries it (after a build)
node ascend66/tests/l10n.test.js       # the other languages: the tables, then the page in each one (after a build)
node ascend66/tests/gallery.js [folder] [width] [height] [scale]
node ascend66/art/icons.js [icons|splash|native]
```

The build and the rule tests need only Node. The browser tests, the gallery and the icon script
need Playwright with Chromium. The native app needs `npm ci` in `native/` (Node 22) and is built
on GitHub.

## Languages

The app is written in English and speaks the languages whose table in `lang/` is finished. The first is
Turkish. The list of languages it can speak is in `src/l10n.js` (`LANGS`): English, Turkish, Spanish,
Portuguese (Brazil), French, German, Italian, Russian, Japanese, Korean and Chinese (simplified). A language
is offered, on the Language page of Settings and to a phone set to it, once its table is begun, and the build
only takes a table that is whole: every table holds every text of the first one, `lang/tr.json`. A table may
hold more (the lines of a text another branch has reworded and that is not gathered yet); the build names them
and leaves them out of the page.

**How it works.** The screens, the rules, the save and a friend code stay English. Just before a screen is
compared with the page, every text in it is looked up by its English words and exchanged (`src/ui/i18n.js`),
so nothing in the screens knows about languages. A text is everything inside the first element, from the
top, that holds words of its own: `<b>4</b> quests` is one text and its table entry is `<1>{0}</1> quests`.

| In a table | Means |
| --- | --- |
| `{0}`, `{1}` | A number or a date of the English text, written the language's way (1.250, 2,5, 18 Mar Çar). |
| `{0\|день\|дня\|дней}` | The word that goes with that number: one, few, many (or one, other). |
| `{a}` to `{m}` | An open place whose own text is looked up too (a habit's name inside a sentence). |
| `{n}` to `{z}` | An open place that is kept as it is: what the player typed. |
| `<1>…</1>`, `<1/>` | A part with its own look (bold, a line break). A translation may move it. |
| `"Hold [breath]"` | The same English word with a second meaning. The screen says which with `data-l10n-as="breath"`. |
| `"Today [tab]"` | The same word in a tighter place: the tab under the sun key. A language whose word for today is too wide for a tab names the tab differently (French: Accueil). |

A text that is not found whole is tried as facts joined by ` · `, then sentence by sentence, then as two
things joined by a comma. What the player typed is marked `data-l10n-off` in the screen and never touched.
`L10N.s(text)` translates a finished text that does not go through the page (a share text, a spoken line).

**A new text.** Write it in English in the screen, then add it to `lang/tr.json` and to every other table in
`lang/` (a reworded text: add the new line and leave the old one until the branches have met). The build stops
while a table lacks it, `tests/l10n.test.js` fails while a screen shows English, and with
`localStorage['ascend66.lang.seen']` set the page logs each text it looks up and each one it misses.

**A new language.** Fill `lang/<id>.json` with every key of `lang/tr.json`, add its two sentences to
`lang/ios.json`, run `node ascend66/native/ci/languages.js` (it gives the iPhone project the language's folder,
so iOS asks for the camera in it and the App Store lists it), and add what its script needs to `80-lang.css`.

**Voices.** Maren and Edmund are recorded in English and play only when the app is in English. In another
language the lines of a guided session are read by the phone's own voice for that language, and shown without
a voice when the phone has none.

## The native app

`native/` wraps the page in a real app with [Capacitor](https://capacitorjs.com/) 8. The app
carries `dist/native66/` inside it: one page, its pictures, its fonts and the voice clips. Nothing is loaded
from the web, so it opens without a connection from the first start, and a new version is a new
build of the app.

- **What the page gets from the phone.** `src/native.js` is the shell in the place `pwa.js` has on
  the web. Vibration goes to the phone's haptics (an iPhone gives a web page none), and a backup
  file is written to the app's cache and handed to the share sheet (Save to Files, AirDrop, Mail).
  The calls go through the bridge's own `nativePromise`, so the page carries no library for it,
  and a plugin a build does not have is simply not used.
- **Where progress is kept.** In the web view's storage, as on the web, and a second time in the
  app's own folder. A phone may clear the storage of a web view; the app's folder it leaves alone.
  Every save is written there a moment later (at once when the app leaves the screen), into two
  files in turn, `ascend66-save-a.json` and `ascend66-save-b.json`, each with a number that only
  goes up, so a write the phone stops in the middle of never costs the copy before it. When web storage
  comes up empty at the start, the newer whole copy is put back before the first screen is drawn,
  and the app says `Ascend 66 took its save back from the app's own files` in the log. "Erase
  everything" removes the copies too. Journal photos are not copied: they stay in web storage only.
- **What the page lets in.** `src/native.html` carries a security policy that the build fills in:
  only the page's own two scripts run (named by a hash of their text), code in an attribute does
  not, nothing may be fetched from anywhere, and pictures and fonts come only from the app's own
  folder, with photos the player adds as `data:` and `blob:` pictures. Whatever it refuses, the
  shell writes into the log as an error (`The page's security policy refused ...`), so the
  simulator job fails on it.
- **What it does not do yet.** Reminders, widgets, blocking other apps, Apple Health and purchases
  are not in it. Progress moves between the web app and the native app with a backup.
- **What Apple's upload looks at.** `ios/App/App/PrivacyInfo.xcprivacy` says that the app tracks
  nobody, collects nothing, and reads file dates inside its own folder (the file plugin does).
  `Info.plist` says the app uses no encryption of its own, and why it asks for the camera and
  the photos.
- **Name and identifier.** `capacitor.config.json` says `Logged In` and `com.kcglr.betterbyday`,
  the identifier of the app in the owner's Apple developer account. The identifier is also in
  `ios/App/App.xcodeproj/project.pbxproj` and in `android/app/build.gradle` (`applicationId`; the
  Java package stays `com.kcglr.ascend66`). The first three TestFlight builds were `Ascend 66` under
  `com.kcglr.ascend66`; on 2026-12-02 the owner started afresh with a new app record under the new
  name, so the app moved to this identifier. It stays now: a phone treats another identifier as
  another app, so progress kept under this one would not follow.
- **Versions.** The app is version 0.1.0 (`MARKETING_VERSION` in the Xcode project, `versionName`
  in `android/app/build.gradle`). A TestFlight build gets the date and time as its build number.
- **Icons and launch screens** inside `native/` are drawn by `node ascend66/art/icons.js native`.

**Building it.** `.github/workflows/native.yml` does it on GitHub, because it needs Xcode on a
Mac and the Android SDK:

| Job | When | What it does |
| --- | --- | --- |
| iPhone app, built and opened in a simulator | a pull request that touches the app, or by hand | Builds for the simulator, checks that the app carries its privacy file, starts the app and waits for its line `Ascend 66 is up: version ..., ios, with Haptics, Filesystem, Share`. Then it puts a copy of a save into the app's own folder (`ci/make-copy.js`), starts the app again, and the app must say that it took the save back and write its own copy. Keeps a picture of each start and the logs. |
| Android app, built and opened in an emulator | the same | Builds the test app (`app-debug.apk`, kept with the run and installable on a phone), starts it in an emulator with plain Android 14 and waits for the same line. Then it asks the page itself, through the web view's debugging port, whether the opening screen is laid out, visible, in its fonts and being drawn (`ci/look-android.js`). The second start, with a copy of a save in the app's folder, must open on the board of that journey, which the page is asked about as well. At the end the app must still be in front. Keeps a picture of each start and the log. |
| iPhone app, sent to TestFlight | a merge to main that touches the app, by hand, or a pull request from this repository with the label `testflight` | Builds for real phones, lets Apple sign it and sends it to App Store Connect. Skipped until the repository holds the team id and an App Store Connect key; the top of the workflow file lists the four values. No certificate or profile is stored: the signing is Apple's own for the team. Its first step checks the key (`ci/p8.js`): a key that was pasted without its first and last line, or on one line, is put back into the form of the file, and a value that is no key is refused with a line that says what it looks like and never shows it. Its second step asks App Store Connect (`ci/ask-apple.js`, reading only) whether Apple takes the key, whether the app exists under the identifier, and whether the identifier is the team's, because Xcode's own word for any of these being wrong is "No Account for Team". It also lists the last builds Apple has, with their state (valid, processing, invalid, expired). After Apple has signed the app, the signature is tested the way App Store Connect tests it (`ci/check-signature.js`). Apple's cloud signing writes a team name with letters outside plain English into the signature in other bytes than the certificate has, and App Store Connect refuses that with error 90035. For that case the job can make a certificate and a profile for the one build (`ci/own-certificate.js`), sign with them on the machine and test again. That leaves one certificate and one profile named `Better by Day build ...` in the developer account, which the next build takes away before it makes its own (and those named `Ascend 66 build ...`, from before the new name), all but the newest Ad Hoc one. A build that fails between making them and being sent takes them away again itself. Apple may mark a build whose certificate was taken away as no longer valid, which the list of builds in the next run shows; so nothing should be pushed while a build waits in App Review. After sending, the job makes sure the app has an internal tester group that gets every build, with the account's users in it (`ci/ask-apple.js testers`); a new app has none. Because it changes something in the developer account, it is off until the owner switches it on: the repository variable `BUILD_CERTIFICATE` set to `allowed`, or the label `build-certificate` on one pull request. While it is off, the job stops there and says so. |

**Xcode 27.1 for the phone builds.** The two jobs that build for real phones (TestFlight, and the copy for
the registered iPhones) run on GitHub's Xcode 27 Mac (`xcode-27`, Apple silicon) and pick the newest Xcode
from 27.1 on (`testflight.sh xcode`). Only an app built with the iOS 27.1 SDK or later fills the screens of
the iPhone Duo: the first copy on the owner's Duo, built with Xcode 26.6, sat in a phone-sized window with
a black strip at the right. Apple also takes only builds made with Xcode 27 from April 2027 (warning 90725).
The simulator job stays on an Intel Mac with Xcode 26.6 (`macos-26-intel`), which GitHub had more of on
2026-12-01, when its Apple silicon Macs dropped jobs again and again.

**The copy for the registered iPhones.** While TestFlight's invitations do not reach the owner, a pull request
from this repository with the label `install-link` also builds the app signed for every iPhone registered in
the developer account (Ad Hoc). The `.ipa` carries the iPhone's id and the owner's name, so it is kept among
the run's files for one day, and on a draft release that only those who can push see (the owner deletes old ones), only sealed (`ci/seal.js`:
AES-256-GCM, its key wrapped with RSA-OAEP for the public `ci/delivery-key.pem`); whoever holds the private key
opens it and hands the app to the owner, who puts it
onto the iPhone from a Mac with Apple Configurator. Each such build makes its own certificate and profile
(`Better by Day build ... ad hoc`); an Ad Hoc app stops opening once its certificate is taken away, so the
next build keeps the newest earlier one and takes away only those before it. The copy on the phone works
until its profile runs out, a year after it was made.

Both jobs also write a small copy of their picture into their log, between `BEGIN PICTURE` and
`END PICTURE` (`ci/show-picture.js`), for anyone who can read a log but not fetch the files of a
run. Two settings of the emulator are there for a reason and are explained in the workflow file:
the graphics mode `swangle_indirect` (with the usual one the emulator stops when the web view
draws) and the image without Google's services (with them the app was closed when those services
stopped answering).

On a Mac with Xcode, or a computer with Android Studio:

```
npm run native:sync                    # builds the page and puts it, and the plugins, into both projects
cd ascend66/native
npx cap open ios                       # or: npx cap open android
```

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
- **The look** is "Ink" (A-126, the owner's pick of 10 Dec 2026), with the colour back in its paintings (A-127): warm paper for the ground and near-black ink for
  every word and edge. Figtree sets the text, and Dela Gothic One, one heavy weight, sets the figures and the
  short titles the app writes itself. One red (`--or`) has three jobs and no other: a fill is the one thing to
  press, a line is progress still moving, a dot is something not yet seen. What is chosen or done is filled with
  ink; states are told by marks as well as colour (an empty box, a dashed edge for skipped or off, a crossed
  box in crimson for a miss). Edges are solid lines of 1.5, 2 or 3 points and shadows are hard offsets, never
  blurred: one lead panel a screen has the 3-point edge and the large shadow, keys have the small one, rows
  have none. Where a print would shade the ground, a dot screen does (`--tone`), never under words and never
  on a painting; a word on a painting stands in a paper box. Each stat has an ink of its own, and each league (Rookie, Adept,
  Veteran, Elite, Master, Legend) the ink of its badge. The tokens are at the top of `src/css/00-base.css`.
- **The paintings keep their colour** (A-127, the owner on 11 Dec 2026 about the first Ink build, which printed them
  grey: "the road looks really bad since the colors are gone"). `art/process.py` stores the scenes, the task paintings
  and the welcome picture as light alone, in grey, and the page lays colour over each one (`.pic::after`,
  `mix-blend-mode: color`): `--tint`, a sunrise, for a scene; the stat's own colour for a task's painting; on the rep
  counter a cool tint that warms to sunrise as the day's amount fills. A painting with its own colours (`.pic.own`
  and the hero: the bosses, the cards, the level-up plate, the keepsake) is shown as it is. No filter and no dot
  screen lies on a painting.
- **The black page.** A page is black (`--night`) only where a full-colour painting is its ground: the Road of a
  character (`.road-tab.night`). There the line of progress is gold (the walked way, the chapter's bar, the ring
  round the player's place), the boss's name is gold leaf in the header, never on its painting, and the one thing
  to press stays red. What lies on the page (the quest card, the keys, the bar of tabs) stays paper, with its hard
  shadow cast in dark gold. A road without a character has no painting and stays a paper page.
- **The rep counter is one panel** (`.cpan`, `src/ui/tools.js` `ctStage`): the painting from edge to edge, cut on a
  slant, and the whole of it is the pad. The count of this set is a giant paper figure edged in ink; a column of
  bars is the gauge (paper for what was logged earlier today, red for this set; one bar a rep up to twenty, then
  one every five; ten bars of ten in a free count). A rep moves the figure and lights one bar; the painting never
  flashes.
- **The iPhone Duo.** Closed (466 x 678 points) it is a phone. Open (890 x 626) the screen is two halves with
  the fold between them: on the left a rail with the five tabs and the main pane of the tab (the day, your
  class, today's entry, your league, the tools), on the right the rest of the tab (the board, the charts, the
  road so far, the table). Pages and sheets open in the right half, as a detail opens beside
  its list; a page opened from the left half takes the place of the one there, and another tab closes them.
  Each half scrolls on its own, and nothing that is tapped comes within 16 points of the fold. Notices are
  the exception, by the owner's rule of 3 Dec 2026: every window that tells the player something (the program
  has started, the card of the day, a level, a cleared board) and every toast stands in the middle of the
  whole screen, as the phone's own alerts do; two keys side by side in a window still keep 16 points from
  the fold. The tabs mark
  their two halves with `panes()` (in `src/ui/look.js`); on a phone the panes are `display: contents`, so the
  blocks stand in one column in the same order. Any screen at least 700 wide and 460 tall gets the two
  halves (`wide` in `src/ui/core.js`, the media query in `70-wide.css`). The island sits at the side of both
  screens, so every edge takes its own safe area. The installed app is built with the iOS 27.1 SDK, without
  which iOS shows it in a phone-sized window on both screens.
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

All the paintings were generated for this app with the Higgsfield connector. Thirteen scenes came
first (model `z_image`, 1.95 credits in total); one of them was a single picture shared by every boss, and
it is no longer in the app. Every card of the day has a painting of its own since 3 Dec 2026, made for the line
it carries (model `seedream_5_0_flash`, 0.5 credits each, sixty-three made and fifty kept);
`art/card-prompts.md` holds the shared prompt, each scene and job id, what was dropped and why, and the record of
the ten pictures the cards shared before (1 Dec 2026, model `z_image`). The keepsake painting, the dawn at the
end of the look back, was made on 1 Dec 2026 (model `z_image`, four drafts, 0.6 credits). Every prompt describes a scene and a palette and never names a game, a
show, an app or an artist. The app icon, the hunter's face with one gold eye in a band of light, was generated
on 4 Dec 2026 (model `gpt_image_2_6`, 1.25 credits a draft); `art/icon.md` holds its prompt, its job id, how
the dark and tinted versions are made and what it was compared with. The 29 task paintings were made on 2 Dec 2026
(models `gpt_image_2_6` and `nano_banana_pro`, 2 credits each: each drew two drafts of every scene
and the best of the four was kept):
one for each habit, so no two tasks in a list share a picture, and eight more for tasks a player
writes; `art/task-prompts.md` holds the shared prompt, each scene and each job id. The eleven large paintings of the opening
(`big-t-*`, 3 Dec 2026) are the same task paintings, cut from their full-size masters by `art/opening.py`: nothing was
generated for them and they cost nothing. The ten bosses of Character Mode each have a painting of their own
since 3 Dec 2026, and since 4 Dec in the look of a modern hunter anime (model `gpt_image_2_6`, high, 2k, each an
edit of its earlier painting, 2 credits each): beings of shadow smoke under a rift in the sky, each in a colour of its
own and with a silhouette that shows its name; `art/boss-prompts.md` holds the shared prompt, each boss, its colour,
each job id, what was dropped and why, and what every kept painting was checked for.
In the iPhone app the bosses move since 4 Dec 2026: `motion/` holds a 4 s loop of each boss's painting (HEVC, 960 × 1280,
no sound), made with a video model (`seedance_2_5`, 480p, 5 s, the painting given as its first and its last frame, 15
credits each) and fitted onto the sharp painting by `art/loops.py` with no seam: where only light and smoke move, only
the change is added to the painting; where shapes move, the clip itself is shown, tinted to it. `art/motion-prompts.md`
holds each motion prompt, each job id, each loop's method and what every loop was checked for. Elsewhere the sky over
the painting is drawn by the page.
On the open iPhone Duo, where the road runs across the whole screen, each boss has a wide painting and a wide loop since
5 Dec 2026 (`assets/<boss>-w.webp` and `motion/<boss>-w.mp4`, 1600 × 1280): the painting widened to the left by an
outpaint (2 credits each), and a 16:9 clip of it (`seedance_2_5`, 480p or 720p) fitted onto it the same way by
`art/loops.py wide-…`. The widening is recorded in `art/boss-prompts.md`, the loops in `art/motion-prompts.md`.
The places of the road are seven bold game items on glowing diamond plinths in the colour of their kind
(`assets/pl-<kind>.webp`, 4 Dec 2026, `gpt_image_2_6`, all seven drawn together on one sheet, 2 credits), in the look of the
achievement icons; `art/place-prompts.md` holds the prompt and the job id. A chapter's road begins at a stone waymarker with a
lit lantern and ends at a sword set in stone at the boss's feet (`pl-start.webp`, `pl-finish.webp`, 5 Dec 2026, the same
model and drawing, 2 credits), and the boss's name is the Road's own title in its header, so nothing lies on the painting.
The ten paintings of the level-up card (`lv-*`, 3 Dec 2026, the two models
of the task paintings, 2 credits a draft, three drafts a scene) show the same young man at night, one for every five levels;
`art/level-prompts.md` holds the shared prompt, each scene and each job id. The logo inside the app, the small icons,
the shadows are drawn as SVG in the code. The six league badges were drawn by the owner himself (`art/badges.md`). The back every card shares is a painting since 4 Dec 2026
(a softly glowing violet crystal in a frame of dark steel, model `nano_banana_pro`, 2k; `art/card-prompts.md`). Each of the 50 achievements has an icon
of its own since 3 Dec 2026; since the night of 4 Dec it is a bold game item with a thick outline over a ring of light in
its family's colour, plain for a Common one and blazing with gold and rays for a Mythic one (model `gpt_image_2_6`, high, 2k,
twelve to a sheet on a see-through background, 2 credits a sheet):
`art/emblem-prompts.md` holds the shared prompt, each item, each job id, what was painted again and why; `art/process.py`
joins them from two atlases of colour and mask.
