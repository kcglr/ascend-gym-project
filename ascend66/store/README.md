# The App Store kit of Logged In

What the listing in App Store Connect is filled in from, and the rules that keep the app free of other
people's work.

| File | What it is |
| --- | --- |
| `listing.json` | The words of the listing: name, subtitle, promotional text, keywords, description, categories, the three URLs and the notes for App Review. Each field is inside Apple's length limit (name and subtitle 30, promotional text 170, keywords 100, description 4000). |
| `captions.json` | The line over each screenshot, and which screen it sits on. |
| `shots.js` | Makes the screenshots from the built app: a sample journey on Day 14 with a fixed clock, each screen under its caption on the app's own background, at 1320 x 2868 (the 6.9 inch iPhone size). `node build.js && node ascend66/store/shots.js [folder]`, by default into `dist/store66/`. Needs Playwright with Chromium. |
| `../legal.js` | Writes `privacy.html` and `support.html` beside the app on the site, from `D66.LEGAL` in `src/data.js`. The same text is shown in the app under Settings, About, so the two cannot drift apart. `build.js` calls it. |

The addresses the listing uses, once this is on `main`:

- Privacy Policy URL: https://kcglr.github.io/ascend-gym-project/66/privacy.html
- Support URL: https://kcglr.github.io/ascend-gym-project/66/support.html
- Marketing URL: https://kcglr.github.io/ascend-gym-project/66/

The app is iPhone only, so App Store Connect needs one set of screenshots (6.9 inch) and no iPad set.

## Rules for what goes into the app and the listing

- **Nothing from another app, show, game or publisher.** No names, characters, logos, screenshots or lines of
  text, in the app, in the listing, in the keywords or in a prompt for a picture. Describe, never name.
- **Quotes.** A card may quote a book only if its author died more than 70 years ago, and it may name a
  translator only if the translator did too. Otherwise the line is translated from the original for this app
  and no translator is named. `tests/engine.test.js` holds the list of translators that pass.
- **Food numbers.** The fuel log's table (`D66.FOODDB` in `../src/data.js`) holds typical values rounded from the
  public-domain FoodData Central of the U.S. Department of Agriculture and, for Turkish dishes, typical home recipes. No
  brand, product or restaurant item is named in it. The credits in Settings say so.
- **Pictures.** Generated for this app, drawn in code, or drawn by the owner himself (the six league badges, `../art/badges.md`
  says how they were handed over and what was changed in them). Keep the prompt and the job id of every generated
  picture, in the same change that adds it (`../art/card-prompts.md`, `task-prompts.md`, `boss-prompts.md`, `emblem-prompts.md`,
  `badges.md`, `icon.md`, `motion-prompts.md`, `place-prompts.md`, `level-prompts.md`; the Art section of `../README.md` says which is which). A prompt describes a scene,
  a palette and a way of drawing, and names nothing and nobody.
- **Moving paintings** are made only from this app's own paintings. Their motion prompt describes motion and
  nothing else, their sound is removed, they are screened in motion as well as still, and a watermark is never
  cut out: a loop that carries one is made again (`../art/motion-prompts.md`, `../motion/motion.json`).
- **Before a new picture is kept** it is looked at in full size, and dropped on the first of these:
  - *Marks.* A shape that reads as a mark or a patch on shoes, chest, sleeve, cap, bag, the back of a phone, the
    lid of a laptop, headphones, cans, vehicles, shop fronts or screens. Screens are blank light.
  - *Text.* A letter, a numeral or pretend-writing anywhere, including pages, signs, coins, banners and hulls.
    Clock faces have ticks only.
  - *People and places.* A portrait, bust, statue or coin-face of a person; a real landmark, flag, uniform or map.
  - *Religion.* A sage figure, a shrine gate, a halo or a symbol of a faith.
  - *Weapons and blood.* Blood, a wound or a body on the ground. A blade is clean and never points at a figure;
    no guns. The player never hits a human and is never hit by one.
  - *Rating.* A bottle, drink, cigarette, pill or syringe; playing-card suits, dice or chips; a roof edge, a leap,
    a rope or a rail track.
  - *Dignity.* A boss is a creature or a thing, never a person's body made fun of; a crowd wears the dress of no
    real people or faith; no chains and nobody bound.
  - *Likeness.* Anything a viewer could take for a character or a well-known scene of an existing work. An emblem
    is also looked at small, in its tier's colour, and dropped if a company's mark comes to mind.

  The record of a set says what was dropped and why.
- **Fonts and code.** Only under a licence that allows shipping in a paid or free app, with its notice in
  Settings, About, Credits and licences (`D66.LEGAL.credits`).
- **Sounds** are made by the app as it runs, with one exception: the two voices of the guided sessions.
- **Voices.** Maren and Edmund are synthetic speech made for this app on 2026-12-03 with Higgsfield (model
  `seed_audio_1_5`), each from one of the tool's own preset voices and a written description of the delivery.
  No person was recorded, no voice was cloned, and no existing voice, character or performer was named or
  imitated. `../voice/voices.json` holds, for every clip, the line, its length and the job that made it, and
  for each voice the preset and the description; `../art/voice-master.sh` is how a take is levelled. The build
  stops if a clip is missing, if a line was reworded after it was recorded, or if a closing line or a cue word
  is too long for its place. Only the iPhone app carries the clips (`dist/native66/voice/`); the web page reads
  the lines with the device's own voice. Both voices were recorded twice on that day: the owner heard samples
  of other presets and chose a different one for each, with the same descriptions; the first pair's record is
  in this file's history.
- **Translations.** Every text of the app in another language (`../lang/`) was translated for this app from
  its own English, the quotes on the cards and the book summaries included: no published translation of any
  book was copied, and no translator is named. The privacy page says in each language that it is a
  translation and that the English text decides.
- **Dela Gothic One**, the display face of the Ink look (added 11 Dec 2026, A-126), sets the figures and the
  short titles the app writes. It is carried in three subsets (latin, latin-ext for Turkish and Central
  European letters, cyrillic) from `@fontsource/dela-gothic-one` 5.3.1, under the SIL Open Font License 1.1,
  © 2020 The Dela Gothic Project Authors; its notice is in `../fonts/LICENSE.txt` and in the app's credits.
  Saira and JetBrains Mono, which the earlier looks used, left the app with it: their files and notices are
  gone from `../fonts/`, and the credits name the fonts the app carries now.
- **Literata**, the reading face of the Journal and the book summaries (added 5 Dec 2026), is carried in six
  files (latin, latin-ext and cyrillic, each upright and italic) from `@fontsource-variable/literata` 5.3.0, under the
  SIL Open Font License 1.1; its notice is in `../fonts/LICENSE.txt` and in the app's credits.
- **Claims.** The listing says what the app does and nothing it does not: the league's rivals are simulated
  and the listing says so, Phone Down cannot block other apps, and the app is not medical advice.
