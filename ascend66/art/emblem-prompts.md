# The icons of the 50 achievements

Every achievement has an icon of its own: one relic, a piece of dungeon loot floating alone in its own light. kadir asked
for icons on 3 Dec 2026 ("we need icons for each achievement too"), wanted them "more creative and anime styled", and chose
relics. Two relic sets came before this one: anime relics in a blazing aura (3 Dec, sheets of nine) and a darker set in
the worn look of dark fantasy games (night of 3 to 4 Dec), which he found did not fit the game at all although he liked
their quality. So on 4 Dec 2026 he asked for the relics again in the feel of a modern hunter anime, the kind of story where
hunters clear dungeon gates and are ranked by the light of their power. Only the traits of that genre are used: loot as
polished anime game art, dark steel and obsidian with veins of glowing energy, shadowy violet mist, a rank shown only by
colour. Its items, characters, screens and marks are not described or copied, and no prompt names a show, a book, a game,
an app, an artist or a person.

He was shown four looks on two items each (A, the item alone in its aura; B, the item in an empty glowing game window;
C, the item rising out of shadow; D, the item in a reward slot) and picked **A**. They were generated on 4 Dec 2026 with
the Higgsfield connector: model `gpt_image_2_6`, quality high, 1k (1024 x 1024), one relic a picture on a see-through
background, 1.25 credits each. The samples cost 10 credits (8 pictures; two of look A, Ten Down and New Baseline, are kept
in the set) and the other 48 relics 60.

Each relic was cropped to its own shape, scaled so its longest side is nine tenths of a 320 square and set in the middle.
The 50 are stored five by five in two atlases: the colour in `src/hu-1.jpg` and `src/hu-2.jpg`, the see-through mask in
`src/hu-1-a.jpg` and `src/hu-2-a.jpg` (white is solid). `process.py` joins colour and mask into `a-<id>.webp`
(320 x 320); the order of the cells is `ICONS` there, and the build stops when an achievement has no icon. New Baseline
came back with a faint haze across its whole square; its mask was cut off below a fifth of full strength, which removed
the haze and kept the mist.

## The rank colours

The tier of an achievement is the rank of its relic, shown only by the colour of its light: Common is cold white-blue,
Rare bright electric blue, Epic vivid violet, Mythic royal purple and gold.

## The shared prompt

> A single item icon from a modern dark fantasy anime game about hunters who clear dungeon gates: (the relic). It floats
> alone, centred, filling most of the frame at a slight dynamic angle. Crisp, polished anime game illustration: clean
> sharp edges, cel-shaded forms with rich painted detail, dark steel and black obsidian surfaces with thin lines of
> glowing (rank colour) energy running through them like veins. Wisps of shadowy purple-black mist curl up from beneath
> it, small glowing motes drift around it, and a strong (rank colour) light rim-lights every edge. Cool palette of deep
> navy, black, electric blue and violet; the item feels powerful, rare and newly earned. Its rank is shown only by the
> colour of its light. No letters, numbers, runes, symbols, logos or marks anywhere. Transparent background, no ground,
> no cast shadow.

## The relics

Each achievement keeps the idea of its relic before, turned into loot.

| File | Achievement | Tier | The relic | Atlas, cell | Job |
| --- | --- | --- | --- | --- | --- |
| `a-first` | First Light | Common | A plain dark steel hunter's tag on a short ball chain, blank on both faces | `hu-1`, 1 | `fca5598c-ef4d-417e-84c7-64ce580c182c` |
| `a-t10` | Ten Down | Common | A short curved hunter's dagger with a black blade and a wrapped grip | `hu-1`, 2 | `b00a70ba-345f-4e42-bf8e-396bb352c84e` |
| `a-t25` | Finding Rhythm | Common | A pair of short black daggers crossed over each other | `hu-1`, 3 | `3615c3e5-1ede-4f1e-9ca1-64d2da9b6c57` |
| `a-t50` | Half a Hundred | Rare | A black longsword drawn halfway out of its dark steel scabbard | `hu-1`, 4 | `7c8b43e8-c0ce-4494-8747-d3699e5fdae4` |
| `a-t100` | Centurion | Rare | A dark steel helm with a narrow eye slit and two short swept-back horns | `hu-1`, 5 | `6b840287-be1a-43ca-8c84-29f6053ac0af` |
| `a-t200` | Two Hundred Strong | Epic | A tall tower shield of black steel plates seen from the front, dented and scarred, bare of any emblem | `hu-1`, 6 | `21f3d636-8407-43e3-ab2b-ceb7e70bd584` |
| `a-t300` | Relentless | Epic | A heavy black battle axe with a single wide crescent blade and a long haft bound in steel | `hu-1`, 7 | `01dbb557-7eb5-4113-abfd-6b19df05e646` |
| `a-t400` | The Long Road | Mythic | A huge black greatsword, longer than a man, with a jagged edge | `hu-1`, 8 | `57e47a25-5e0d-4d5c-a7f5-4c126ad49360` |
| `a-s3` | Spark | Common | A small crackling orb of lightning held in a dark steel claw | `hu-1`, 9 | `dbb99380-44a4-427b-9b91-1473297f8824` |
| `a-s7` | Iron Week | Common | A rough dark iron ingot freshly forged, its cracks glowing from inside | `hu-1`, 10 | `57d2b272-dc4c-4798-abb2-2daa7d3ef93f` |
| `a-s14` | Fortnight Fire | Rare | A squat dark steel brazier on three clawed feet holding a living flame | `hu-1`, 11 | `8b425028-6550-4ca5-93b0-5a76e4978007` |
| `a-s21` | Twenty-One | Rare | A black iron torch burning with a tall flame | `hu-1`, 12 | `f946e6fd-b6ed-46b5-ae91-8bf3e7d22895` |
| `a-s33` | Halfway Blaze | Epic | A caged dark steel lantern with a single flame floating inside it | `hu-1`, 13 | `59fa6348-b865-4376-9504-df2a7afa1265` |
| `a-s50` | Unbroken Fifty | Epic | A closed ring of heavy black chain links | `hu-1`, 14 | `ef6071c5-304e-459d-a6ff-9597028c4c49` |
| `a-s66` | Sixty-Six | Mythic | A long black feather of shadow whose tip burns with living flame | `hu-1`, 15 | `4b7f29b3-d711-4741-b512-a52bfcc05fd1` |
| `a-p1` | Clean Sweep | Common | A slim sealed glass vial of pure clean light with a dark steel cap | `hu-1`, 16 | `f43dd9e6-0d5a-47dc-96b2-2d3d5cf425f2` |
| `a-p3` | Hat Trick | Common | Three small smooth magic stones stacked on top of each other | `hu-1`, 17 | `b8096687-0706-4bc3-a995-6ca729d3d6e9` |
| `a-p7` | Spotless Week | Rare | A round dark steel hand mirror whose clean glass shines | `hu-1`, 18 | `880bc0dc-46e3-43c7-92e0-cc9685dde569` |
| `a-p14` | No Loose Ends | Epic | A large faceted magic crystal core, the heart of a slain dungeon beast, set in a cage of dark steel | `hu-1`, 19 | `18f39873-9e91-4f5f-a62c-4de052e14fcc` |
| `a-p30` | Immaculate | Mythic | A flawless cut gemstone held in a black steel claw setting | `hu-1`, 20 | `060c77ec-51ea-4571-a934-59132e1711c5` |
| `a-d7` | The Initiation | Common | A small black steel key with a plain ring bow | `hu-1`, 21 | `2b4cbc92-34c8-4d08-a517-ed08440548ce` |
| `a-d14` | Two Weeks In | Common | A sapling of glowing crystal with two leaves growing out of a cracked stone | `hu-1`, 22 | `e7cc1d75-995e-4fb9-bbf6-f67f8a7aa374` |
| `a-d33` | The Turning Point | Rare | A dark steel hourglass with glowing sand running through it | `hu-1`, 23 | `d49cc8a3-9a98-421c-97c8-5a9eda94618f` |
| `a-d50` | Deep Water | Epic | A heavy black steel ship's anchor | `hu-1`, 24 | `82b0307e-3cd9-4f7c-a743-1a895ecf3404` |
| `a-d66` | New Baseline | Mythic | A large ornate key of black crystal and dark steel, the key to a dungeon gate, its bow shaped like a jagged portal ring | `hu-1`, 25 | `423efbd8-359d-4c9d-8fbd-df7937ed3a5e` |
| `a-l5` | Warming Up | Common | A thin dark steel circlet with one small gem at the brow | `hu-2`, 1 | `24ee1c8c-c3a5-4a71-8e8a-88d2273d87d6` |
| `a-l10` | Double Digits | Rare | A dark steel pendant shaped as two folded wings with a stone between them | `hu-2`, 2 | `b3c67f62-2421-44eb-b7f1-56c9b62b93a8` |
| `a-l20` | Seasoned | Epic | A heavy horned crown of black steel | `hu-2`, 3 | `fa39a89b-c41f-41a1-a87c-4152ef4942d3` |
| `a-l30` | Ascendant | Mythic | A tall jagged crown of black steel and obsidian with two great wings of shadow rising from its sides | `hu-2`, 4 | `36cae0be-d232-4787-ba26-0e224e8f6f15` |
| `a-hwake` | Dawn Patrol | Rare | A dark steel hand bell giving off rings of light as it rings | `hu-2`, 5 | `536ae8e6-6937-4286-9b1d-d49f0f72c688` |
| `a-hwater` | Well Watered | Rare | A small round glass potion flask with a dark steel cap, full of glowing liquid | `hu-2`, 6 | `5554da5e-cf91-4af1-a0bf-9a2868fef88a` |
| `a-hrun` | Road Worn | Rare | A single sleek armoured boot of dark steel with light streaming from its heel | `hu-2`, 7 | `7430eca2-8616-4593-9173-7fab2f521093` |
| `a-hpush` | Floor Work | Rare | A pair of dark steel gauntlets with short claws, clenched into fists | `hu-2`, 8 | `d11df644-ebbf-4d05-8e5e-d3d2861ce990` |
| `a-hmed` | Still Water | Rare | A dark stone bowl of perfectly still glowing water with one drop falling into it | `hu-2`, 9 | `0705444d-568f-4c52-b130-54bffa7d2654` |
| `a-hread` | Page Turner | Rare | An open spellbook bound in black leather with steel corners, its pages blank and glowing | `hu-2`, 10 | `2615da88-fd12-42ed-bc4c-1555134ad836` |
| `a-hscreen` | Signal Lost | Rare | A dark scrying orb on a steel claw stand, its glass gone dark, one last thin wisp of light rising from it | `hu-2`, 11 | `bcb67ebf-509c-40bb-b6aa-e79239884c2b` |
| `a-hcold` | Cold Blooded | Epic | A dagger of clear ice with frost creeping along its blade | `hu-2`, 12 | `196c67cd-117c-4cb3-9977-b122dc271d4a` |
| `a-hsleep` | Lights Out | Rare | A dark steel candle holder with a finger loop, its candle just snuffed out, a thin curl of smoke rising | `hu-2`, 13 | `c6eed5b0-4f72-49e7-a2e0-e59107ed2c53` |
| `a-j1` | Dear Diary | Common | A small closed journal bound in black leather with a steel clasp | `hu-2`, 14 | `69b2af97-7315-4f10-ae12-cda3889d742b` |
| `a-j7` | On the Record | Rare | A rolled scroll tied with dark cord and a plain round seal | `hu-2`, 15 | `5f96040c-5d86-44e9-80a8-38fab51d3455` |
| `a-j30` | The Chronicler | Epic | A black stone inkwell with a long dark quill standing in it | `hu-2`, 16 | `6c381dcb-dbff-432d-afd2-e9c5d0647e22` |
| `a-m7` | Weather Report | Common | A small glass globe on a dark steel stand with a tiny sun and a tiny rain cloud inside it | `hu-2`, 17 | `8326e094-6f33-4755-ba2f-64463f612375` |
| `a-f1` | Tunnel Vision | Common | A dark steel spyglass extended to full length | `hu-2`, 18 | `ee4168e8-df7f-492b-a0de-d3672f977804` |
| `a-f10` | Deep Diver | Rare | A round dark steel deep-diving helmet with one round glowing window | `hu-2`, 19 | `0a211f32-934c-44d4-89fb-aa36d4c35b88` |
| `a-c1` | First Breath | Common | A glass bell jar on a dark steel base with a glowing moth inside | `hu-2`, 20 | `92e69f37-8f6c-4fea-a05d-3cdc61d52d04` |
| `a-w1` | Logged and Loaded | Common | A heavy black iron kettlebell | `hu-2`, 21 | `9ebd5f37-2761-4bce-ad45-3c335863f993` |
| `a-b1` | Five Ideas | Common | A small closed book bound in black leather with five small gems set in one straight row along its top edge, nothing else on the cover | `hu-2`, 22 | `a21926f8-84b6-4427-87c9-8994fe2eb9ac` |
| `a-k1` | First Blood | Common | A plain short sword standing point up | `hu-2`, 23 | `28aa3d2f-46ea-4d46-bf8c-84e3b3356ade` |
| `a-kb` | Giant Slayer | Epic | A short black sword driven down through a cracked black crown | `hu-2`, 24 | `22856fb0-fe33-42c9-90dd-b778f356a5b7` |
| `a-q5` | Collector | Rare | A fan of five blank dark cards edged in light | `hu-2`, 25 | `ebcae50f-e698-4dc2-bb52-ead1f532442d` |

## The samples not used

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
