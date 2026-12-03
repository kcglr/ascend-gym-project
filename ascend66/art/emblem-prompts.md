# The icons of the 50 achievements

Every achievement has an icon of its own: one relic, a piece of dungeon loot floating alone in its own light. kadir asked
for icons on 3 Dec 2026 ("we need icons for each achievement too"), wanted them "more creative and anime styled", and chose
relics. Two relic sets came before this one: anime relics in a blazing aura (3 Dec, sheets of nine) and a darker set in
the worn look of dark fantasy games (night of 3 to 4 Dec), which he found did not fit the game at all although he liked
their quality. So on 4 Dec 2026 he asked for the relics again in the feel of a modern hunter anime, the kind of story where
hunters clear dungeon gates and are ranked by the light of their power. Only the traits of that genre are used: loot as
polished anime game art, dark steel and obsidian with veins of glowing energy, smoky mist, items in many colours of
light. Its items, characters, screens and marks are not described or copied, and no prompt names a show, a book, a game,
an app, an artist or a person.

He was shown four looks on two items each (A, the item alone in its aura; B, the item in an empty glowing game window;
C, the item rising out of shadow; D, the item in a reward slot) and picked **A**. The first set in that look was all blue
and violet; he found the colours "way to similar", and of three ways to vary them he picked **a colour for each family**.
So the weapons and the workout glow crimson, the streak burns amber, the perfect days are ice, the days emerald, the
levels and First Light gold, the journal sepia bronze, the fights red-orange, and each habit and tool has its own colour.
The tile's frame still shows the rank. They were generated on 4 Dec 2026 with the Higgsfield connector: model
`gpt_image_2_6`, quality high, 1k (1024 x 1024), one relic a picture on a see-through background, 1.25 credits each.
The blue set and its samples cost 70 credits; six samples of the family colours 7.5, and the other 44 relics 55.

Each relic was cropped to its own shape, scaled so its longest side is nine tenths of a 320 square and set in the middle.
The 50 are stored five by five in two atlases: the colour in `src/hu-1.jpg` and `src/hu-2.jpg`, the see-through mask in
`src/hu-1-a.jpg` and `src/hu-2-a.jpg` (white is solid). `process.py` joins colour and mask into `a-<id>.webp`
(320 x 320); the order of the cells is `ICONS` there, and the build stops when an achievement has no icon. Immaculate
came back with a faint haze across its whole square; its mask was cut off below a fifth of full strength, which removed
the haze and kept the mist.

## The shared prompt

> A single item icon from a modern dark fantasy anime game about hunters who clear dungeon gates: (the relic). It floats
> alone, centred, filling most of the frame at a slight dynamic angle. Crisp, polished anime game illustration: clean
> sharp edges, cel-shaded forms with rich painted detail, dark steel and black obsidian surfaces with thin lines of
> glowing (its colour) energy running through them like veins. Wisps of dark smoky mist tinged with (its colour) curl up
> from beneath it, small (its colour) motes drift around it, and a strong (its colour) light rim-lights every edge.
> Palette of black, dark steel and (its colour) only; no blue or purple light unless named here. The item feels powerful,
> rare and newly earned. No letters, numbers, runes, symbols, logos or marks anywhere. Transparent background, no
> ground, no cast shadow.

## The relics

Each achievement keeps the idea of its relic before, turned into loot.

| File | Achievement | Tier | Colour | The relic | Atlas, cell | Job |
| --- | --- | --- | --- | --- | --- | --- |
| `a-first` | First Light | Common | radiant gold | A plain dark steel hunter's tag on a short ball chain, blank on both faces | `hu-1`, 1 | `c544e7fa-858f-4c67-bd2d-053ceb79d60d` |
| `a-t10` | Ten Down | Common | crimson red | A short curved hunter's dagger with a black blade and a wrapped grip | `hu-1`, 2 | `ebf4d991-98fd-4e36-947f-e2c5da5596a0` |
| `a-t25` | Finding Rhythm | Common | crimson red | A pair of short black daggers crossed over each other | `hu-1`, 3 | `441be88d-bc13-417f-9676-db9d58caeb09` |
| `a-t50` | Half a Hundred | Rare | crimson red | A black longsword drawn halfway out of its dark steel scabbard | `hu-1`, 4 | `0dd1faa2-aa5d-4e85-b2b7-44b0d7d97828` |
| `a-t100` | Centurion | Rare | crimson red | A dark steel helm with a narrow eye slit and two short swept-back horns | `hu-1`, 5 | `d4b7fdd8-e906-4124-a2df-0418d1762502` |
| `a-t200` | Two Hundred Strong | Epic | crimson red | A tall tower shield of black steel plates seen from the front, dented and scarred, bare of any emblem | `hu-1`, 6 | `7f087648-038b-4241-95d5-e6edc3d8964e` |
| `a-t300` | Relentless | Epic | crimson red | A heavy black battle axe with a single wide crescent blade and a long haft bound in steel | `hu-1`, 7 | `bccabb03-5300-435b-85e7-f2902a5af65b` |
| `a-t400` | The Long Road | Mythic | crimson red | A huge black greatsword, longer than a man, with a jagged edge | `hu-1`, 8 | `8262f3f6-2be4-43b2-b4ca-74c159e9be3f` |
| `a-s3` | Spark | Common | blazing amber and orange | A small crackling orb of lightning held in a dark steel claw | `hu-1`, 9 | `7431362d-008e-4382-9e7f-e198284162d7` |
| `a-s7` | Iron Week | Common | blazing amber and orange | A rough dark iron ingot freshly forged, its cracks glowing from inside | `hu-1`, 10 | `7f3acacb-0c21-4179-b46a-95ad794dc20a` |
| `a-s14` | Fortnight Fire | Rare | blazing amber and orange | A squat dark steel brazier on three clawed feet holding a living flame | `hu-1`, 11 | `fafc616e-0595-4200-a378-994b5aa2d386` |
| `a-s21` | Twenty-One | Rare | blazing amber and orange | A black iron torch burning with a tall flame | `hu-1`, 12 | `77999ca4-7f5a-4a4c-b58a-c1022db4cddd` |
| `a-s33` | Halfway Blaze | Epic | blazing amber and orange | A caged dark steel lantern with a single flame floating inside it | `hu-1`, 13 | `e88a5387-f190-4818-a6d5-b6edfaf226c6` |
| `a-s50` | Unbroken Fifty | Epic | blazing amber and orange | A closed ring of heavy black chain links | `hu-1`, 14 | `208c6f8f-2594-4d19-8b37-06a31bb12e99` |
| `a-s66` | Sixty-Six | Mythic | blazing amber and orange | A long black feather of shadow whose tip burns with living flame | `hu-1`, 15 | `9119bd8c-5055-4e1d-82e4-97de882ee584` |
| `a-p1` | Clean Sweep | Common | icy white and pale cyan | A slim sealed glass vial of pure clean light with a dark steel cap | `hu-1`, 16 | `7d177938-2481-4a3e-b195-3399732c73be` |
| `a-p3` | Hat Trick | Common | icy white and pale cyan | Three small smooth magic stones stacked on top of each other | `hu-1`, 17 | `72fd5415-2c47-477f-9062-464217fee4b1` |
| `a-p7` | Spotless Week | Rare | icy white and pale cyan | A round dark steel hand mirror whose clean glass shines | `hu-1`, 18 | `74c6b01e-335c-49ba-bc5b-812aa0c7a291` |
| `a-p14` | No Loose Ends | Epic | icy white and pale cyan | A large faceted magic crystal core, the heart of a slain dungeon beast, set in a cage of dark steel | `hu-1`, 19 | `2aed0290-1167-4a96-850f-6b8836b269c7` |
| `a-p30` | Immaculate | Mythic | icy white and pale cyan | A flawless cut gemstone held in a black steel claw setting | `hu-1`, 20 | `c38f410c-2edf-40b4-86fb-b0b153588a06` |
| `a-d7` | The Initiation | Common | emerald green | A small black steel key with a plain ring bow | `hu-1`, 21 | `4277dfc2-78b6-423d-9832-d5be10041c8a` |
| `a-d14` | Two Weeks In | Common | emerald green | A sapling of glowing crystal with two leaves growing out of a cracked stone | `hu-1`, 22 | `69746f3e-8429-400e-9ad8-8b3d0cc50672` |
| `a-d33` | The Turning Point | Rare | emerald green | A dark steel hourglass with glowing sand running through it | `hu-1`, 23 | `65cec3f8-b822-4323-a6d2-792971ba0ce6` |
| `a-d50` | Deep Water | Epic | emerald green | A heavy black steel ship's anchor | `hu-1`, 24 | `68729656-51a2-4575-bfbd-924f4c9fe244` |
| `a-d66` | New Baseline | Mythic | emerald green | A large ornate key of black crystal and dark steel, the key to a dungeon gate, its bow shaped like a jagged portal ring | `hu-1`, 25 | `c5756797-7d85-460e-b191-72775a6858d5` |
| `a-l5` | Warming Up | Common | radiant gold | A thin dark steel circlet with one small gem at the brow | `hu-2`, 1 | `0d66db94-9a2d-4f9e-988e-eaf8d438e3e8` |
| `a-l10` | Double Digits | Rare | radiant gold | A dark steel pendant shaped as two folded wings with a stone between them | `hu-2`, 2 | `2cd9c90c-4359-415f-a388-b4ef66711cee` |
| `a-l20` | Seasoned | Epic | radiant gold | A heavy horned crown of black steel | `hu-2`, 3 | `dcc0c3a8-cced-4509-8c37-b041c4ccee39` |
| `a-l30` | Ascendant | Mythic | radiant gold | A tall jagged crown of black steel and obsidian with two great wings of shadow rising from its sides | `hu-2`, 4 | `02ddfa1e-314a-4fe1-bec5-9c0f21453491` |
| `a-hwake` | Dawn Patrol | Rare | sunrise rose pink | A dark steel hand bell giving off rings of light as it rings | `hu-2`, 5 | `781b8479-7a4c-4010-bbdb-14f8a472683e` |
| `a-hwater` | Well Watered | Rare | aqua teal | A small round glass potion flask with a dark steel cap, full of glowing liquid | `hu-2`, 6 | `c0bb602e-f07e-4542-a062-5684c7cc47f5` |
| `a-hrun` | Road Worn | Rare | electric lime green | A single sleek armoured boot of dark steel with light streaming from its heel | `hu-2`, 7 | `fc6cf319-7856-413a-a63f-1f96891f6824` |
| `a-hpush` | Floor Work | Rare | molten copper | A pair of dark steel gauntlets with short claws, clenched into fists | `hu-2`, 8 | `604aa49f-469b-400b-9a9f-771dc4f69cfa` |
| `a-hmed` | Still Water | Rare | soft jade green | A dark stone bowl of perfectly still glowing water with one drop falling into it | `hu-2`, 9 | `3e735d03-d489-43ea-bb12-d4887366d91c` |
| `a-hread` | Page Turner | Rare | warm candle cream | An open spellbook bound in black leather with steel corners, its pages blank and glowing | `hu-2`, 10 | `95202874-2d83-452c-8529-c0d51a23e317` |
| `a-hscreen` | Signal Lost | Rare | hot magenta | A dark scrying orb on a steel claw stand, its glass gone dark, one last thin wisp of light rising from it | `hu-2`, 11 | `006a952a-150d-41a1-82d1-7952e39aa865` |
| `a-hcold` | Cold Blooded | Epic | frost blue | A dagger of clear ice with frost creeping along its blade | `hu-2`, 12 | `17c8e1a7-108a-4617-8266-ae1b7c01eb8d` |
| `a-hsleep` | Lights Out | Rare | deep indigo and silver moonlight | A dark steel candle holder with a finger loop, its candle just snuffed out, a thin curl of smoke rising | `hu-2`, 13 | `95da1382-8c9e-4eb2-923d-9921a4fe1ee6` |
| `a-j1` | Dear Diary | Common | sepia bronze | A small closed journal bound in black leather with a steel clasp | `hu-2`, 14 | `405b7dd9-a6e3-456d-9c5f-1eb91bd29842` |
| `a-j7` | On the Record | Rare | sepia bronze | A rolled scroll tied with dark cord and a plain round seal | `hu-2`, 15 | `9261b982-a6ff-4253-8081-4d7b0723e040` |
| `a-j30` | The Chronicler | Epic | sepia bronze | A black stone inkwell with a long dark quill standing in it | `hu-2`, 16 | `8347e5a2-9605-492a-8fb0-2262f126a841` |
| `a-m7` | Weather Report | Common | sky blue and sunny yellow | A small glass globe on a dark steel stand with a tiny sun and a tiny rain cloud inside it | `hu-2`, 17 | `bcd7e8ac-4283-45c3-a391-d2ba9b93894c` |
| `a-f1` | Tunnel Vision | Common | bright cyan | A dark steel spyglass extended to full length | `hu-2`, 18 | `68be06ce-ab71-4748-bf6d-16a8a1a7a2db` |
| `a-f10` | Deep Diver | Rare | bright cyan | A round dark steel deep-diving helmet with one round glowing window | `hu-2`, 19 | `d180c696-5235-4d26-8e15-5753593d8f21` |
| `a-c1` | First Breath | Common | pale mint | A glass bell jar on a dark steel base with a glowing moth inside | `hu-2`, 20 | `71587ec1-b41a-430c-8aee-cf6cb4036740` |
| `a-w1` | Logged and Loaded | Common | crimson red | A heavy black iron kettlebell | `hu-2`, 21 | `c97d0fac-4cff-4298-b48f-8f4c4b0dc2e6` |
| `a-b1` | Five Ideas | Common | royal violet | A small closed book bound in black leather with five small gems set in one straight row along its top edge, nothing else on the cover | `hu-2`, 22 | `308739d5-e4e1-47d5-bc6b-738a251d6a52` |
| `a-k1` | First Blood | Common | fiery red-orange | A plain short sword standing point up | `hu-2`, 23 | `5a9c4134-f508-476e-aa4e-be2dc7a26260` |
| `a-kb` | Giant Slayer | Epic | fiery red-orange | A short black sword driven down through a cracked black crown | `hu-2`, 24 | `dd3be79c-43d6-4da0-87f0-ca3f7eae550b` |
| `a-q5` | Collector | Rare | shifting prism rainbow | A fan of five blank dark cards edged in light | `hu-2`, 25 | `38153963-65b6-469f-b873-78a5460b3c2a` |

## The samples not used

The first set, all in blue and violet (job ids in the history of this file), and these samples of the other looks:

| Look | Relic | Job |
| --- | --- | --- |
| B, in an empty game window | Ten Down | `cfa83ab9-30b6-4488-9892-969c5f10fae1` |
| B, in an empty game window | New Baseline | `acb26524-d846-4f11-bc2a-1f763f8b9d92` |
| C, out of shadow | Well Watered | `73202230-fdd4-4a26-ad61-64e499e25a61` |
| C, out of shadow | Ascendant | `798ac042-88df-4e53-937f-14e236d699d2` |
| D, in a reward slot | Floor Work | `8c3d3bcf-63b7-40bb-9a41-3b4a7f371a0a` |
| D, in a reward slot | No Loose Ends | `86f78e80-ab78-41c1-a801-3222cec3bb1e` |

The earlier sets (the blazing anime relics, the guardian spirits and the dark fantasy relics) are kept in the project's
own files, outside this repository, and are not in the app.

## What every icon was checked for

Each relic was looked at in full size before it went into an atlas, its mask was checked for haze and boxes, and all 50
again on the Achievements screen at the size of a tile, earned and locked. An icon was to be dropped for: letters,
numerals, runes or a mark anywhere (the tag, the books, the scroll and the cards are blank); an object that could be
taken for a famous object of an existing work or for a company's mark at small size; a real person; a faith's symbol.
None of the 50 had to be painted again. The list of look-alikes is kept outside this repository.
