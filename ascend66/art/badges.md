# League badges

Original paintings made for this app with the Higgsfield connector. No game, show or artist was named in any prompt.

## The league crests (since 4 Dec 2026)

Each league has a hunter's crest in the look of the achievement relics: crisp cel-shaded anime game art on a see-through
background, plain and worn in Bronze and blazing violet with gold in Ascendant. Each division has a crest of its own, and its
wing blades show the step: none in III, one pair in II, two pairs and a small crown in I. Ascendant has no divisions. That makes
16 crests (`assets/lg-<league>-<division>.webp` and `lg-ascendant.webp`), model `gpt_image_2_6`, high, 1k, 1.25 credits each.

They are kept as one atlas of four by four squares of 360, the colour in `src/lg.jpg` and the mask in `src/lg-a.jpg`, in the
order Bronze III, II, I, Silver, Gold, Platinum, Diamond, then Ascendant; `process.py` writes the WebP files. `crest()` in
`src/ui/look.js` draws the crest of the division it is given (a league named without one shows its I crest), with pips under it.

How they were made (4 Dec 2026, 34.75 credits in all):

1. Nine samples, three designs (a hunter crest, a gate seal, a rank crystal) in Bronze, Gold and Ascendant (11.25 credits).
   The crest was picked. Its Gold sample: job `01f16edb-954c-4f8f-be38-ce70d16c37e1`.
2. Six Gold samples with that crest as the reference, two ways to show the division: gems on the top edge, or wing blades that
   grow (7.5 credits). The wings were picked: Gold III, II and I are jobs `4e1356b8-dbc0-4885-86e9-576da4b97a2c`,
   `c362791d-72e4-40df-bf5b-ec640e7f9406` and `9f92f6f3-13e8-4d51-8990-c925a49d5559`. Gold III's prompt:

> Redraw the rank emblem in the reference image: the same pointed shield-shaped hunter crest of polished bright
> gold with fine engraved lines and a glowing amber gem in its heart, the same crisp cel-shaded anime game art,
> seen straight on, perfectly symmetrical, centred and filling most of the frame, a soft golden glow along the
> edges and a few small motes. This is the lowest of three steps: the shield has NO wing blades at its sides at
> all, just the bare shield and its gem. No letters, numbers, runes, symbols, logos or marks anywhere. Transparent
> background, no ground, no cast shadow.

3. The other 13 are edits of the Gold crest of the same division, so every league keeps the same outline (16.25 credits):

> Redraw the rank emblem in the reference image with exactly the same shape, outline, wing blades, crown and
> layout, the same crisp cel-shaded anime game art, seen straight on, perfectly symmetrical, centred and filling
> most of the frame. Change only its material, colours and light: {look} No letters, numbers, runes, symbols,
> logos or marks anywhere. Transparent background, no ground, no cast shadow.

| League | Look | Jobs (III, II, I) |
| --- | --- | --- |
| Bronze | it is the LOWEST league, Bronze: worn dark bronze, a little scuffed and dull, the gem a cloudy amber. Plain and humble, no aura, no sparks, no motes; only a faint warm glint on the edges. | `2cf16edd-d96f-4d3a-9225-158df7dbbf86`, `60c95786-4929-498d-a6e1-c32fb3e4112b`, `64295271-2130-498c-860d-091d300ac3e4` |
| Silver | it is a low league, Silver: clean polished silver steel with fine engraved lines, the gem a pale ice-white crystal. A cool bright sheen on the edges, no aura, no sparks. | `75590204-a60d-4d92-900a-7473376ba079`, `ec9984c2-581b-47a7-bdf0-d044fe03441a`, `8dd62c8d-2bfe-49e5-a570-53dfc9898426` |
| Gold | polished bright gold with fine engraved lines and a glowing amber gem, a soft golden glow along the edges and a few motes (the samples above). | `4e1356b8-dbc0-4885-86e9-576da4b97a2c`, `c362791d-72e4-40df-bf5b-ec640e7f9406`, `9f92f6f3-13e8-4d51-8990-c925a49d5559` |
| Platinum | it is a high league, Platinum: gleaming white platinum with fine engraved lines, the gem a glowing teal-cyan crystal, a soft teal glow along the edges and a faint haze of teal light with a few small teal motes. | `e76967f3-0d29-4428-a49c-b16f9414ee01`, `3a32992f-dcec-4e6e-b7ba-541d2e73b28c`, `903c7e4d-5898-48f7-82e5-d880b601d21f` |
| Diamond | it is a very high league, Diamond: bright silver and pale blue crystal, the gem a brilliant glowing blue diamond, a strong icy blue glow rim-lighting every edge, a cold mist of blue light around it and small sparkling ice shards and motes. | `a5211eb5-26f3-4401-90f2-bf521af66d95`, `165f6dc8-8323-452e-a40e-6a7c6753e68e`, `8ae3df21-17f5-4087-880f-f6c58dbf8832` |
| Ascendant | it is the HIGHEST league, Ascendant, the rarest and most legendary: black obsidian and dark metal inlaid with gleaming gold filigree, the gem blazing violet-magenta, an intense violet aura with smoky mist curling up from beneath, bright rays of violet light bursting out behind it, a ring of floating sparks and small orbiting crystal shards, radiant rim light on every edge. It looks almost alive. | `e9632d92-1109-466d-b6f2-5d10b9a41060` (from the I crest) |

Not kept: the gate seal and the rank crystal of step 1, the Bronze and Ascendant crests of step 1 (the set was redone from the
picked Gold crest), and the three Gold crests with gems. Their prompts and jobs are in the project's art files.

## Before (3 Dec 2026)

Ink paintings (GPT Image 2.6, high, 2k), on black, cut out: job 834044e9-8168-41e4-a800-35b2ab63fbe9. A preview of a lifetime rank E
to S was drawn (job 3554918c-5da7-4f31-8836-8ffaf03d2135); no `rank-*.webp` is shipped.
