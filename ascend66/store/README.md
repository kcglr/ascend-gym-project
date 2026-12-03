# The App Store kit of Better by Day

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
- **Pictures.** Generated for this app, or drawn in code. Keep the prompt and the job id of every generated
  picture (the Art section of `../README.md`).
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
  translation and that the English text decides. JetBrains Mono is carried in three subsets (latin, latin-ext
  for Turkish and Central European letters, cyrillic), all from `@fontsource-variable/jetbrains-mono` 5.3.0
  under the SIL Open Font License, the same licence and notice as before.
- **Claims.** The listing says what the app does and nothing it does not: the league's rivals are simulated
  and the listing says so, Phone Down cannot block other apps, and the app is not medical advice.
