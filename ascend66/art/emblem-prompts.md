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
The tile's frame still shows the rank. Then he found that a common relic looked as rich as a mythic one ("there is no way to see the difference between common and mythic"), so how rich each relic is now follows its tier: a **Common** relic is a plain, worn, everyday thing of grey iron, wood, leather or stone with no glow; a **Rare** one is polished with a soft glow of its colour; an **Epic** one has the full look of veins of light, mist and motes; a **Mythic** one is inlaid with gold and gems and blazes with rays and orbiting shards. Each family keeps its colour. All 50 were painted again that way (eight samples, 10 credits, then the other 42, 52.5). They were generated on 4 Dec 2026 with the Higgsfield connector: model
`gpt_image_2_6`, quality high, 1k (1024 x 1024), one relic a picture on a see-through background, 1.25 credits each.
The blue set and its samples cost 70 credits; six samples of the family colours 7.5, and the other 44 relics 55.

Each relic was cropped to its own shape, scaled so its longest side is nine tenths of a 320 square and set in the middle.
The 50 are stored five by five in two atlases: the colour in `src/hu-1.jpg` and `src/hu-2.jpg`, the see-through mask in
`src/hu-1-a.jpg` and `src/hu-2-a.jpg` (white is solid). `process.py` joins colour and mask into `a-<id>.webp`
(320 x 320); the order of the cells is `ICONS` there, and the build stops when an achievement has no icon. In the
family-colour set Immaculate came back with a faint haze across its whole square and its mask was cut off below a fifth
of full strength; none of the rarity paintings had one.

## The shared prompt (since the rarity looks)

> A single item icon from a modern dark fantasy anime game about hunters who clear dungeon gates: (the relic). It floats
> alone, centred, filling most of the frame at a slight angle. Crisp anime game illustration with clean edges and
> cel-shaded forms. (The look of its tier, below.) No letters, numbers, runes, symbols, logos or marks anywhere.
> Transparent background, no ground, no cast shadow.

- **Common:** This is a COMMON item, the plain kind a beginner finds on the first day: made of worn grey iron, rough wood,
  old leather or chipped stone, simple in shape with no decoration, dull and matte, a little scuffed and used. No glow, no
  aura, no energy veins, no mist, no sparks, no gems. Only one small detail is tinted (its colour). Soft, even, flat
  lighting. It looks ordinary and humble.
- **Rare:** This is a RARE item: well made and polished, clean dark steel with a few fine (its colour) accents, a soft
  (its colour) glow along its edges and a faint haze of (its colour) light around it, a few small (its colour) motes.
  Restrained: no strong aura, no light rays.
- **Epic:** This is an EPIC item: dark steel and black obsidian, ornate, with a few cut gems and thin lines of glowing (its
  colour) energy running through it like veins; wisps of smoky mist tinged with (its colour) curl up from beneath it, (its
  colour) motes drift around it and a strong (its colour) light rim-lights every edge.
- **Mythic:** This is a MYTHIC item, the rarest and most legendary in the game: ornate dark metal inlaid with gleaming gold
  filigree and large glowing gems, blazing with an intense (its colour) aura, bright rays of (its colour) light bursting
  out behind it, a ring of floating sparks and small orbiting crystal shards around it, radiant rim light on every edge. It
  looks priceless, ancient and almost alive.

The Job column below holds the jobs of these rarity paintings. The family-colour set before them used one prompt for every
tier:

## The family-colour prompt (replaced 4 Dec)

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
| `a-first` | First Light | Common | radiant gold | A plain dark steel hunter's tag on a short ball chain, blank on both faces | `hu-1`, 1 | `e44555f9-b7fc-4140-bcbe-2efcec5f75af` |
| `a-t10` | Ten Down | Common | crimson red | A short curved hunter's dagger with a black blade and a wrapped grip | `hu-1`, 2 | `e2af44be-dfcd-419c-9891-5528ac6844c0` |
| `a-t25` | Finding Rhythm | Common | crimson red | A pair of short black daggers crossed over each other | `hu-1`, 3 | `e89a8366-8288-47ee-808f-852f3d662d48` |
| `a-t50` | Half a Hundred | Rare | crimson red | A black longsword drawn halfway out of its dark steel scabbard | `hu-1`, 4 | `ec4d85d1-6981-47be-93e7-46fe0e7bb1fe` |
| `a-t100` | Centurion | Rare | crimson red | A dark steel helm with a narrow eye slit and two short swept-back horns | `hu-1`, 5 | `17deec6a-1d0e-4356-bdd3-0f916a5bf1f5` |
| `a-t200` | Two Hundred Strong | Epic | crimson red | A tall tower shield of black steel plates seen from the front, dented and scarred, bare of any emblem | `hu-1`, 6 | `e8a227cd-7505-4312-9483-0e1bdbc62eeb` |
| `a-t300` | Relentless | Epic | crimson red | A heavy black battle axe with a single wide crescent blade and a long haft bound in steel | `hu-1`, 7 | `e050c148-b0c2-4e6b-89ba-fb615a851e5f` |
| `a-t400` | The Long Road | Mythic | crimson red | A huge black greatsword, longer than a man, with a jagged edge | `hu-1`, 8 | `f6221e1b-37d5-4ccf-8fc2-6837dda6997a` |
| `a-s3` | Spark | Common | blazing amber and orange | A small crackling orb of lightning held in a dark steel claw | `hu-1`, 9 | `d6bc1d65-01af-4b05-a3cd-eb4ce45fded0` |
| `a-s7` | Iron Week | Common | blazing amber and orange | A rough dark iron ingot freshly forged, its cracks glowing from inside | `hu-1`, 10 | `e7f9237f-0144-4001-acfa-57b52a0c210c` |
| `a-s14` | Fortnight Fire | Rare | blazing amber and orange | A squat dark steel brazier on three clawed feet holding a living flame | `hu-1`, 11 | `7e013daf-32fd-4d1a-93af-598666aef723` |
| `a-s21` | Twenty-One | Rare | blazing amber and orange | A black iron torch burning with a tall flame | `hu-1`, 12 | `ade96c2d-894c-4cc2-bdd4-551281d4c9fd` |
| `a-s33` | Halfway Blaze | Epic | blazing amber and orange | A caged dark steel lantern with a single flame floating inside it | `hu-1`, 13 | `c4ee1948-a206-4bc6-894a-f04b460c85b3` |
| `a-s50` | Unbroken Fifty | Epic | blazing amber and orange | A closed ring of heavy black chain links | `hu-1`, 14 | `922a8f77-b5ef-44af-a284-1c2914202933` |
| `a-s66` | Sixty-Six | Mythic | blazing amber and orange | A long black feather of shadow whose tip burns with living flame | `hu-1`, 15 | `569fee91-c3d5-4b30-bdea-19452d987c39` |
| `a-p1` | Clean Sweep | Common | icy white and pale cyan | A slim sealed glass vial of pure clean light with a dark steel cap | `hu-1`, 16 | `c99e075e-49e8-4b5a-bbcd-5e9265e75e55` |
| `a-p3` | Hat Trick | Common | icy white and pale cyan | Three small smooth magic stones stacked on top of each other | `hu-1`, 17 | `6942292d-51c7-4879-acd8-028bb784608b` |
| `a-p7` | Spotless Week | Rare | icy white and pale cyan | A round dark steel hand mirror whose clean glass shines | `hu-1`, 18 | `fa845e61-3f23-4aa6-8a9a-9be8b826e741` |
| `a-p14` | No Loose Ends | Epic | icy white and pale cyan | A large faceted magic crystal core, the heart of a slain dungeon beast, set in a cage of dark steel | `hu-1`, 19 | `4bf2ec2d-650c-466d-8a70-baffe64e4778` |
| `a-p30` | Immaculate | Mythic | icy white and pale cyan | A flawless cut gemstone held in a black steel claw setting | `hu-1`, 20 | `d0f72de5-8402-4e3b-9604-c0fbc26a1ed6` |
| `a-d7` | The Initiation | Common | emerald green | A small black steel key with a plain ring bow | `hu-1`, 21 | `afc55f11-e6e0-4255-9d53-df8f10386251` |
| `a-d14` | Two Weeks In | Common | emerald green | A sapling of glowing crystal with two leaves growing out of a cracked stone | `hu-1`, 22 | `0860c104-f1b9-4f0b-a633-28cb4eed0a61` |
| `a-d33` | The Turning Point | Rare | emerald green | A dark steel hourglass with glowing sand running through it | `hu-1`, 23 | `122d315a-ddca-4d35-b05b-364f027316aa` |
| `a-d50` | Deep Water | Epic | emerald green | A heavy black steel ship's anchor | `hu-1`, 24 | `1bc3cb77-b7a8-4b50-9f48-351bcfc2812d` |
| `a-d66` | New Baseline | Mythic | emerald green | A large ornate key of black crystal and dark steel, the key to a dungeon gate, its bow shaped like a jagged portal ring | `hu-1`, 25 | `aa34128b-f60d-4bdc-a9ff-6e5b4f5e74be` |
| `a-l5` | Warming Up | Common | radiant gold | A thin dark steel circlet with one small gem at the brow | `hu-2`, 1 | `46b58c87-3bd3-4b53-9923-77060dcbd607` |
| `a-l10` | Double Digits | Rare | radiant gold | A dark steel pendant shaped as two folded wings with a stone between them | `hu-2`, 2 | `f491264a-550a-4312-92d1-693baea60caf` |
| `a-l20` | Seasoned | Epic | radiant gold | A heavy horned crown of black steel | `hu-2`, 3 | `3ca3eb68-46df-4aeb-8b5e-fddfed495c1b` |
| `a-l30` | Ascendant | Mythic | radiant gold | A tall jagged crown of black steel and obsidian with two great wings of shadow rising from its sides | `hu-2`, 4 | `0f3cf8fa-25fd-4c5a-b5ea-8e5b44846794` |
| `a-hwake` | Dawn Patrol | Rare | sunrise rose pink | A dark steel hand bell giving off rings of light as it rings | `hu-2`, 5 | `5f9aed2a-87ea-4e48-8ce9-4f0a4326cc8f` |
| `a-hwater` | Well Watered | Rare | aqua teal | A small round glass potion flask with a dark steel cap, full of glowing liquid | `hu-2`, 6 | `ddbfba30-7a0f-4a7e-a24a-098767448032` |
| `a-hrun` | Road Worn | Rare | electric lime green | A single sleek armoured boot of dark steel with light streaming from its heel | `hu-2`, 7 | `6fde8950-d0cf-4a33-9098-49a98b2dc90e` |
| `a-hpush` | Floor Work | Rare | molten copper | A pair of dark steel gauntlets with short claws, clenched into fists | `hu-2`, 8 | `9d75ee28-2f61-4a82-aa69-b1cdcca94205` |
| `a-hmed` | Still Water | Rare | soft jade green | A dark stone bowl of perfectly still glowing water with one drop falling into it | `hu-2`, 9 | `ae8e7a0b-dc15-47df-a2e6-a8906f9c1354` |
| `a-hread` | Page Turner | Rare | warm candle cream | An open spellbook bound in black leather with steel corners, its pages blank and glowing | `hu-2`, 10 | `a8deb451-3775-406b-a920-c0d365911551` |
| `a-hscreen` | Signal Lost | Rare | hot magenta | A dark scrying orb on a steel claw stand, its glass gone dark, one last thin wisp of light rising from it | `hu-2`, 11 | `61c6ea7f-95b8-438f-9374-672eafe8b5fe` |
| `a-hcold` | Cold Blooded | Epic | frost blue | A dagger of clear ice with frost creeping along its blade | `hu-2`, 12 | `e93bd117-2ee5-4136-9905-a049b7a6a49a` |
| `a-hsleep` | Lights Out | Rare | deep indigo and silver moonlight | A dark steel candle holder with a finger loop, its candle just snuffed out, a thin curl of smoke rising | `hu-2`, 13 | `5dfeb3b4-903f-4eca-9080-707af5dc2a77` |
| `a-j1` | Dear Diary | Common | sepia bronze | A small closed journal bound in black leather with a steel clasp | `hu-2`, 14 | `2400e163-9eeb-48dc-b213-a5d05d560a86` |
| `a-j7` | On the Record | Rare | sepia bronze | A rolled scroll tied with dark cord and a plain round seal | `hu-2`, 15 | `5dcc0a8e-6dfc-44e6-8e2f-0b984420ae0e` |
| `a-j30` | The Chronicler | Epic | sepia bronze | A black stone inkwell with a long dark quill standing in it | `hu-2`, 16 | `5311e283-59c3-4497-a149-6c20a12e167c` |
| `a-m7` | Weather Report | Common | sky blue and sunny yellow | A small glass globe on a dark steel stand with a tiny sun and a tiny rain cloud inside it | `hu-2`, 17 | `52313974-1ffb-4c3b-b3ac-97646b7da551` |
| `a-f1` | Tunnel Vision | Common | bright cyan | A dark steel spyglass extended to full length | `hu-2`, 18 | `028dcefe-be29-41fd-844b-bf2e73dc591f` |
| `a-f10` | Deep Diver | Rare | bright cyan | A round dark steel deep-diving helmet with one round glowing window | `hu-2`, 19 | `866f12fe-d3a5-484a-86c2-9ddb56b1e118` |
| `a-c1` | First Breath | Common | pale mint | A glass bell jar on a dark steel base with a glowing moth inside | `hu-2`, 20 | `7f4b2632-2893-4edc-b219-0c6897ed4354` |
| `a-w1` | Logged and Loaded | Common | crimson red | A heavy black iron kettlebell | `hu-2`, 21 | `5f9c81ef-f66c-432d-b1eb-dfa8f4e7451b` |
| `a-b1` | Five Ideas | Common | royal violet | A small closed book bound in black leather with five small gems set in one straight row along its top edge, nothing else on the cover | `hu-2`, 22 | `b974973d-1ebe-4681-ac72-141287d36da1` |
| `a-k1` | First Blood | Common | fiery red-orange | A plain short sword standing point up | `hu-2`, 23 | `9090574a-2d1b-49b6-a737-85c2ddcd7820` |
| `a-kb` | Giant Slayer | Epic | fiery red-orange | A short black sword driven down through a cracked black crown | `hu-2`, 24 | `20dafd86-1ddd-4db6-88a6-aab242835959` |
| `a-q5` | Collector | Rare | shifting prism rainbow | A fan of five blank dark cards edged in light | `hu-2`, 25 | `157059df-543f-493a-b7b8-662ed8bc2c15` |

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
