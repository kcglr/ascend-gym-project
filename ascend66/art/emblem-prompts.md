# The icons of the 50 achievements

Every achievement has an icon of its own: one bold game item, drawn in a few large simple shapes with a thick dark outline and
cel shading, floating over a small ring of light in its family's colour. How rich the item is tells its rank: a Common one is
plain grey steel, stone, wood or leather with no glow, a Rare one is polished and glows softly, an Epic one has veins of light and
a strong aura, and a Mythic one is inlaid with gold and gems in a blazing aura with rays. Each family keeps its colour (the
weapons and the workout crimson, the streak amber, the perfect days ice, the days emerald, the levels and First Light gold, the
journal bronze, the fights red-orange, each habit and tool its own).

kadir asked for icons on 3 Dec 2026 ("we need icons for each achievement too"). Three sets of relics came before this one; on
4 Dec 2026 he found them, with the places of the road, not right for the app ("the road icons i didnt like same as the
achievemnts go hissggield use credits and guve me good samples that would fit the app"). This time each set was drawn whole, in
one picture, so its icons were designed together: three looks (A round chrome medals with a neon line, B glowing neon
symbols, C bold items), two takes each, for the achievements and for the road (12 sheets, 24 credits), shown on the real screens.
He picked **C, bold items** (11:21 PM Istanbul). The relic sets are described in this file's history.

## How they were made

Model `gpt_image_2_6`, quality high, 2k, 4:3, see-through background, 2 credits a sheet. Four sheets of twelve and a fifth for
the last two and four retakes, 10 credits. Every sheet was given the sample sheet he chose as its reference picture (job
`6c4c7285-8f8d-482a-b453-ed6b0640f280`, its prompt below), for its drawing and not its items. Each achievement keeps the idea of
its relic before, drawn as a bold item; the families he saw on the sample (flames, blades, stars growing to a crown) keep their
growth.

Each icon was cut out of its sheet by its own shape: every pixel belongs to the nearest icon, and where two icons' glows meet
the edge fades over 24 px. It was scaled so that its longest side is 80 % of a 320 square for a Common icon, 86 % for a Rare,
92 % for an Epic and 98 % for a Mythic, and set in the middle. The 50 are kept five by five in two atlases: the colour in
`src/hu-1.jpg` and `src/hu-2.jpg`, the mask in `src/hu-1-a.jpg` and `src/hu-2-a.jpg` (white is solid), in the order of `ICONS` in
`process.py`, which joins them into `assets/a-<id>.webp`.

Every icon was looked at in full size and at tile size against the rules of `../store/README.md`. Four were painted again on the
fifth sheet, twice each, and the first take kept: Clean Sweep's corked vial and Well Watered's flask read as bottles (now a
broom and a drop of water), Dear Diary's journal read as a wallet (now a notebook with a ribbon), and Road Worn's boot came out
with a heel (now a flat armoured boot). Nothing else was dropped.

A second check by the privacy and legal reviewer passed all fifty. Unbroken Fifty's ring of chain was kept: the rule "no chains
and nobody bound" is about people, and this chain binds no one. Centurion's horned helm and Signal Lost's crystal ball are never
used on the road (`place-prompts.md`).

## The shared prompt

> A sheet of twelve achievement icons for a mobile game, in exactly the drawing style of the reference sheet: chunky, stylised game items made of a few large simple shapes, a thick dark outline, cel shading with one crisp highlight, each floating above a small glowing ring in its colour. Draw only the items listed here, not the items of the reference. Three rows of four, read left to right then top to bottom: (the twelve items, each as "item, colour, rank"). How rich an item is follows its rank: common is plain grey steel, stone, wood or leather with no glow; rare is polished, with a soft glow; epic is glowing veins of light and a strong aura; mythic is inlaid with gold and gems in a blazing aura with light rays. All twelve share the same line weight, lighting and size: bold shapes that read clearly at forty pixels on a phone, no fine engraving, no tiny ornaments. Each item centred in its cell, evenly spaced with generous empty space between them, none touching. No faces, no eyes, no figures. No letters, numbers, runes, symbols of any faith, logos, labels or marks anywhere. Transparent background, no ground, no cast shadow.

## The reference sheet (the sample he picked)

Job `6c4c7285-8f8d-482a-b453-ed6b0640f280`, same model and settings, no reference:

> A sheet of twelve achievement icons for a mobile game, designed together as one matching family. Three rows of four. Top row, amber orange: a flame, growing from a small spark to a tall blazing fire. Middle row, crimson red: a blade drawn diagonally, growing from a short dagger to a long sword to two crossed swords to a great sword. Bottom row, warm gold: a star, growing from a small four-pointed star to a crown. Each icon is the object itself as a chunky, stylised mobile game item: a few large simple shapes, a thick dark outline, cel shading with one crisp highlight, floating above a small glowing ring in the row colour. It grows with the column: first plain steel, stone or wood with no glow; second polished with a soft glow; third glowing veins of light and a strong aura; fourth inlaid with gold and gems in a blazing aura with light rays. All icons share the same drawing style, line weight, lighting and size: bold, simple shapes that read clearly at forty pixels on a phone, no fine engraving, no tiny ornaments. Each icon seen straight on and centred in its cell, evenly spaced with generous empty space between them, none touching. No faces, no eyes, no figures. No letters, numbers, runes, symbols of any faith, logos, labels or marks anywhere. Transparent background, no ground, no cast shadow.

## The icons

| File | Achievement | Tier | Colour | The item | Sheet, cell | Job |
| --- | --- | --- | --- | --- | --- | --- |
| `a-first` | First Light | Common | warm gold | A small four-pointed star | 1, cell 8 | `a80ad937-af8f-435b-84d1-feeffff17fad` |
| `a-t10` | Ten Down | Common | crimson | A short dagger | 1, cell 1 | `a80ad937-af8f-435b-84d1-feeffff17fad` |
| `a-t25` | Finding Rhythm | Common | crimson | Two short daggers crossed | 1, cell 2 | `a80ad937-af8f-435b-84d1-feeffff17fad` |
| `a-t50` | Half a Hundred | Rare | crimson | A longsword drawn diagonally | 1, cell 3 | `a80ad937-af8f-435b-84d1-feeffff17fad` |
| `a-t100` | Centurion | Rare | crimson | A knight helm with a narrow visor slit and two short swept horns | 1, cell 4 | `a80ad937-af8f-435b-84d1-feeffff17fad` |
| `a-t200` | Two Hundred Strong | Epic | crimson | Two crossed swords | 1, cell 5 | `a80ad937-af8f-435b-84d1-feeffff17fad` |
| `a-t300` | Relentless | Epic | crimson | A battle axe with one wide crescent blade | 1, cell 6 | `a80ad937-af8f-435b-84d1-feeffff17fad` |
| `a-t400` | The Long Road | Mythic | crimson | A great sword drawn diagonally | 1, cell 7 | `a80ad937-af8f-435b-84d1-feeffff17fad` |
| `a-s3` | Spark | Common | amber orange | A tiny flame | 2, cell 1 | `78cbbc68-679f-4a56-8f9e-008d77e7428d` |
| `a-s7` | Iron Week | Common | amber orange | A rough iron ingot with one small ember in a crack | 2, cell 2 | `78cbbc68-679f-4a56-8f9e-008d77e7428d` |
| `a-s14` | Fortnight Fire | Rare | amber orange | A squat brazier on three feet holding a flame | 2, cell 3 | `78cbbc68-679f-4a56-8f9e-008d77e7428d` |
| `a-s21` | Twenty-One | Rare | amber orange | A burning torch | 2, cell 4 | `78cbbc68-679f-4a56-8f9e-008d77e7428d` |
| `a-s33` | Halfway Blaze | Epic | amber orange | A big blazing flame | 2, cell 5 | `78cbbc68-679f-4a56-8f9e-008d77e7428d` |
| `a-s50` | Unbroken Fifty | Epic | amber orange | A closed ring of heavy chain links wrapped in fire | 2, cell 6 | `78cbbc68-679f-4a56-8f9e-008d77e7428d` |
| `a-s66` | Ten Weeks Unbroken | Mythic | amber orange | A towering flame with a crown of gold and gems at its base | 2, cell 7 | `78cbbc68-679f-4a56-8f9e-008d77e7428d` |
| `a-p1` | Clean Sweep | Common | icy pale cyan | A small broom with a short wooden handle and a neat straw head | 5, cell 3 | `3e7447d2-f0d1-41f9-8966-751d9507ead5` |
| `a-p3` | Hat Trick | Common | icy pale cyan | Three smooth round stones stacked | 2, cell 9 | `78cbbc68-679f-4a56-8f9e-008d77e7428d` |
| `a-p7` | Spotless Week | Rare | icy pale cyan | A round hand mirror whose glass shines | 2, cell 10 | `78cbbc68-679f-4a56-8f9e-008d77e7428d` |
| `a-p14` | No Loose Ends | Epic | icy pale cyan | A large faceted crystal held in a cage of dark steel | 2, cell 11 | `78cbbc68-679f-4a56-8f9e-008d77e7428d` |
| `a-p30` | Immaculate | Mythic | icy pale cyan | A flawless cut diamond in a gold claw setting | 2, cell 12 | `78cbbc68-679f-4a56-8f9e-008d77e7428d` |
| `a-d7` | The Initiation | Common | emerald green | A small plain key | 3, cell 1 | `4219bf84-4bb2-463f-824c-2b6cce362ba9` |
| `a-d14` | Two Weeks In | Common | emerald green | A small sapling with two leaves growing from a cracked stone | 3, cell 2 | `4219bf84-4bb2-463f-824c-2b6cce362ba9` |
| `a-d33` | The Turning Point | Rare | emerald green | An hourglass with glowing green sand | 3, cell 3 | `4219bf84-4bb2-463f-824c-2b6cce362ba9` |
| `a-d50` | Deep Water | Epic | emerald green | A heavy ship's anchor | 3, cell 4 | `4219bf84-4bb2-463f-824c-2b6cce362ba9` |
| `a-d66` | New Baseline | Mythic | emerald green | A large ornate key whose bow is a jagged ring | 3, cell 5 | `4219bf84-4bb2-463f-824c-2b6cce362ba9` |
| `a-l5` | Warming Up | Common | warm gold | A thin plain circlet with one small stone at the front | 1, cell 9 | `a80ad937-af8f-435b-84d1-feeffff17fad` |
| `a-l10` | Double Digits | Rare | warm gold | A five-pointed star with two small wings | 1, cell 10 | `a80ad937-af8f-435b-84d1-feeffff17fad` |
| `a-l20` | Seasoned | Epic | warm gold | A heavy crown with tall points | 1, cell 11 | `a80ad937-af8f-435b-84d1-feeffff17fad` |
| `a-l30` | Ascendant | Mythic | warm gold | A tall crown with two great wings rising from its sides | 1, cell 12 | `a80ad937-af8f-435b-84d1-feeffff17fad` |
| `a-hwake` | Dawn Patrol | Rare | rose pink | A hand bell ringing, with rings of light around it | 4, cell 1 | `7e52f220-e6fe-4da0-8137-53fef816518d` |
| `a-hwater` | Well Watered | Rare | aqua teal | One big drop of water with a small splash ring below it | 5, cell 4 | `3e7447d2-f0d1-41f9-8966-751d9507ead5` |
| `a-hrun` | Road Worn | Rare | lime green | A sleek armoured running boot with a flat sole and no heel, speed lines of light streaming behind it, plain, without stripes or marks | 5, cell 6 | `3e7447d2-f0d1-41f9-8966-751d9507ead5` |
| `a-hpush` | Floor Work | Rare | copper | A pair of armoured gauntlets clenched into fists | 4, cell 4 | `7e52f220-e6fe-4da0-8137-53fef816518d` |
| `a-hmed` | Still Water | Rare | jade green | A stone bowl of perfectly still water with one drop falling into it | 4, cell 5 | `7e52f220-e6fe-4da0-8137-53fef816518d` |
| `a-hread` | Page Turner | Rare | warm cream | An open book with blank glowing pages | 4, cell 6 | `7e52f220-e6fe-4da0-8137-53fef816518d` |
| `a-hscreen` | Signal Lost | Rare | magenta | A dark glass orb on a small stand, gone dark, one thin wisp of light rising from it | 4, cell 7 | `7e52f220-e6fe-4da0-8137-53fef816518d` |
| `a-hcold` | Cold Blooded | Epic | frost blue | A dagger of clear ice with frost along its blade | 4, cell 8 | `7e52f220-e6fe-4da0-8137-53fef816518d` |
| `a-hsleep` | Lights Out | Rare | indigo and silver | A candle holder with its candle just snuffed out and a curl of smoke rising | 4, cell 9 | `7e52f220-e6fe-4da0-8137-53fef816518d` |
| `a-j1` | Dear Diary | Common | bronze | A small closed notebook with a ribbon bookmark hanging out of its pages | 5, cell 5 | `3e7447d2-f0d1-41f9-8966-751d9507ead5` |
| `a-j7` | On the Record | Rare | bronze | A rolled scroll tied with a cord and a plain round seal | 3, cell 7 | `4219bf84-4bb2-463f-824c-2b6cce362ba9` |
| `a-j30` | The Chronicler | Epic | bronze | An inkwell with a long quill standing in it | 3, cell 8 | `4219bf84-4bb2-463f-824c-2b6cce362ba9` |
| `a-m7` | Weather Report | Common | sky blue | A small glass globe on a stand with a tiny sun and a tiny rain cloud inside | 4, cell 10 | `7e52f220-e6fe-4da0-8137-53fef816518d` |
| `a-f1` | Tunnel Vision | Common | bright cyan | A spyglass extended to full length | 4, cell 11 | `7e52f220-e6fe-4da0-8137-53fef816518d` |
| `a-f10` | Deep Diver | Rare | bright cyan | A round deep-sea diving helmet with one round glowing window | 4, cell 12 | `7e52f220-e6fe-4da0-8137-53fef816518d` |
| `a-c1` | First Breath | Common | pale mint | A glass bell jar with a small pale moth inside | 5, cell 1 | `3e7447d2-f0d1-41f9-8966-751d9507ead5` |
| `a-w1` | Logged and Loaded | Common | crimson | A heavy iron kettlebell | 3, cell 12 | `4219bf84-4bb2-463f-824c-2b6cce362ba9` |
| `a-b1` | Five Ideas | Common | royal violet | A small closed book with five small gems in one straight row along its top edge | 5, cell 2 | `3e7447d2-f0d1-41f9-8966-751d9507ead5` |
| `a-k1` | First Blood | Common | fiery red-orange | A plain short sword lying diagonally | 3, cell 9 | `4219bf84-4bb2-463f-824c-2b6cce362ba9` |
| `a-kb` | Giant Slayer | Epic | fiery red-orange | A short sword driven down through a cracked crown | 3, cell 10 | `4219bf84-4bb2-463f-824c-2b6cce362ba9` |
| `a-q5` | Collector | Rare | rainbow prism | A fan of five blank cards edged in light | 3, cell 11 | `4219bf84-4bb2-463f-824c-2b6cce362ba9` |
