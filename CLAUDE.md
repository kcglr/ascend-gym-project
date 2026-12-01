# Working in this repository

Every Claude Code session that opens this repository reads this file. It holds where the
project's list of work lives, the owner's standing rules, and how the team of specialists is
used. The code is described in `README.md` and `ascend66/README.md`.

## First: the backlog

The owner must never have to ask for something twice. Every request he makes, and every finding
of the team, is one row in the backlog:

    /mnt/project-files/backlog/BACKLOG.md

It lives in the private files of the owner's Claude project and not in this repository, for two
reasons. This repository is public and the list holds things that must not be (risks that are
still open, prices, plans). And a file in here changes only through a merge, so it would always
be behind.

- **Read it before you plan any work**: its rules, what is waiting for the owner, and his asks.
- **When the owner asks for something, write the row in the same turn**, before you start, in
  his own words and with the date. A request that exists only in a chat will be lost when the
  chat grows.
- **When work starts, stops or ends, change the row's status in the same turn.** A row is done
  only when the change is merged or delivered and the owner has seen it. Rows are never deleted.
- The file's first section says how it is kept. Follow it.
- **If the folder is not there** (a session outside the project), say so in your reply and list
  there what should have been written, so the next session can add it.

## The owner's standing rules

1. **iPhone only, for now.** The product is the iPhone app: the page in `ascend66/src/` running
   inside the native shell. No work goes into Android, the installable web app's own shell or
   PC layouts. What is there stays as it is.
2. **Change only what is a real risk.** Common words and features stay. Add on top to make the
   app richer. Never rename the five stats (Discipline, Focus, Strength, Confidence, Wisdom),
   Hard Mode, Character Mode or the rating's wording.
3. **Cleaner, never duller.** The glows, lit frames and rich colour stay. "Cleaner" means less
   to take in at one look: order, grouping, nothing shown twice.
4. **Everything is our own.** Art, words, sounds and fonts are original or openly licensed, and
   the source of each is written down (`ascend66/store/README.md`). No show, game, app or artist
   is ever named in a prompt, in the app or in the store text.
5. **A merge into `main` needs the owner's own word, every time.** A merge publishes the site
   and, once the native app is merged, sends a build to Apple. An earlier yes is not a standing
   yes.
6. **This repository, its history and its build logs are public.** Never print a secret, a
   token or the name on a certificate; print shapes and yes or no. Never handle the owner's Apple
   or store credentials: he adds them himself.
7. **The app's identifier is final.** A phone treats another identifier as another app.
8. **Nothing is spent without a quote first**, and the owner is told what was spent.
9. **Long runs go to GitHub.** The full browser suites and long builds run in the checks of a
   pushed branch, and the session reads the results there.

## The team

Fourteen specialists are defined in `.claude/agents/`. `docs/TEAM.md` says who they are, which
question each one answers, the rules they all follow and what a finding looks like. They review
and advise; the session that calls them builds.

- **Before you build something that changes what a player sees, hears, reads or pays, or what
  data the app handles, ask the specialists whose area it touches.** That is usually one to
  three of them. Start them together, in the background, and give each one the change, the
  files and the screens to look at.
- **Check what they say against the code yourself.** A specialist can be wrong, and a wrong
  finding costs more than a missing one. What is worth doing goes into the backlog as rows.
- **Say in the pull request which specialists looked at the change** and what was changed
  because of them.
- A review by all fourteen is a large run. Start one only when the owner asks for it.
