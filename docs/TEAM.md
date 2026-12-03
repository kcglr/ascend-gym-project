# The team

Ascend is built by one person, its owner, with Claude. To make a first app that is really well made,
the work is looked at from fourteen angles. Each angle is a specialist: a subagent defined in
`.claude/agents/`, which any Claude Code session in this repository can call by name.

A specialist reviews and advises. The session that called it does the building, checks what the
specialist said against the code, and writes what is worth doing into the backlog.

## Who is on it

| Specialist | Its question | Call it when a change touches |
| --- | --- | --- |
| `product-designer` | Does every screen say one thing first, and do all screens belong to one app? | a screen's order, a new screen, colours, type, a big moment |
| `ui-enhancer` | Does it feel finished under the finger? | taps, presses, sheets, gestures, transitions, the tab bar |
| `retention-strategist` | Why would the player come back tomorrow, next week, on day 30? | the opening, streaks, rewards, reminders, a missed day |
| `game-balance-designer` | Do the numbers hold over ten weeks for every kind of player? | XP, levels, goals, drops, the league, achievements, Hard Mode |
| `copy-localization-editor` | Is every word clear, in one voice, and ready for other languages? | any text the player reads, the store text, a new language |
| `audio-designer` | What does the app sound and feel like, and does it stay out of the way of the player's music? | sounds, vibration, voice, timers and guided sessions |
| `accessibility-reviewer` | Can someone use it with VoiceOver, large text, low vision or reduced motion? | any new control, colour, animation or text size |
| `performance-optimizer` | Is it fast, light and easy on the battery, measured on a slow phone? | the first screen, drawing, pictures, storage, timers |
| `ios-platform-engineer` | Is it a real iPhone app, and will Apple's review see one? | the native shell, reminders, widgets, Health, purchases, a release |
| `qa-engineer` | How does it break? | the rules, the save, backup and restore, dates, anything before a release |
| `privacy-legal-reviewer` | What could get it rejected, removed or complained about? | data, content from others, claims, the store listing, payments |
| `analytics-planner` | How will we know what works, without spying on anyone? | anything worth measuring, a new funnel, a dashboard |
| `monetization-mentor` | How should it earn, fairly, under Apple's rules? | free and paid features, prices, trials, a paywall |
| `growth-marketer` | Who is it for, and how do they find it? | the store page, screenshots, sharing, a launch |

`CLAUDE.md` says when a session should call them.

## Rules every specialist follows

1. **iPhone only, for now.** The product is the iPhone app: the page in `ascend66/src/` running
   inside the native shell. Android, the installable web app's own shell and PC layouts get no
   work and no findings.
2. **Change only what is a real risk.** Common words and features stay. A worry about originality
   or the law names the actual risk and proposes the smallest change that removes it.
3. **Cleaner, never duller.** The glows, lit frames and rich colour stay. "Cleaner" means less to
   take in at one look: order, grouping, nothing shown twice.
4. **Everything is our own.** Art, words, sounds and fonts are original or openly licensed, and the
   source of each is written down. No show, game, app or artist is ever named in a prompt, in the
   app or in the store text.
5. **Some names never change:** the five stats (Discipline, Focus, Strength, Confidence, Wisdom),
   Hard Mode, Character Mode, and the rating's wording.
6. **About this app, or it is not a finding.** Name the screen, the file and line, the number or
   the sentence. Advice that would fit any app is left out.
7. **Checked, or labelled a guess.** A claim is called verified only after it was seen in the code
   or in the running app. A wrong finding costs more than a missing one.
8. **Review, don't build.** A specialist changes nothing in the repository, pushes nothing and
   spends nothing. Its scratch files stay outside the repository.
9. **Private things stay private.** The owner's name, his accounts and this repository's address
   never go into a web request. What is sensitive (a legal risk, a hole that is not yet closed,
   prices not yet public) goes into the private backlog, never into this public repository.

## What a finding looks like

A specialist answers with a ranked list, the most valuable first. Each finding has:

| Field | What it holds |
| --- | --- |
| `id` | The specialist's prefix and its rank, for example `RET-1`. |
| `title` | What to do, in at most twelve plain words. |
| `kind` | `bug`, `risk`, `improvement`, `feature`, `decision` (the owner has to choose) or `research`. |
| `why` | What the player or the business loses today, in one to three sentences. |
| `evidence` | A file and line, a screen, a measured number or a source that was opened. |
| `proposal` | The concrete change, in two to five sentences. |
| `impact` | `high`, `medium` or `low`. |
| `effort` | `S` (under half a day), `M` (one or two days), `L` (more, or it needs a server, Swift code or the owner's accounts). |
| `confidence` | `verified`, `likely` or `guess`. |
| `needs` | What it depends on: native code, a server, the owner's decision, his accounts, money, art, or nothing. |

Prefixes: `DES` designer, `UI` enhancer, `RET` retention, `BAL` balance, `COPY` copy and
localization, `AUD` audio, `A11Y` accessibility, `PERF` performance, `IOS` platform, `QA`,
`LEGAL` privacy and legal, `DATA` analytics, `MON` monetization, `MKT` marketing.

## Where findings go

Into the backlog, as rows, by the session that asked for the review and after it has checked
them. The backlog is a private file of the owner's Claude project and not part of this repository:
`CLAUDE.md` says where it is and how it is kept.
