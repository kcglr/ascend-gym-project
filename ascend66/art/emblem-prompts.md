# The icons of the 50 achievements

Every achievement has an icon of its own: a relic, one worn object from a lost age, painted in the dark, candlelit look of a
dark fantasy action game's item art. kadir asked for icons on 3 Dec 2026 ("we need icons for each achievement too"), wanted them
"more creative and anime styled", asked for relics ("For the achievements can we do relic style as well"), and on 4 Dec
2026 asked for the relics in the style of a dark fantasy action game. He picked the candlelit sample (D1) and asked for them to be well
made, closer to the genre's relics, and drawn with GPT Image 2.6. They were generated on 4 Dec 2026 with the Higgsfield
connector: model `gpt_image_2_6`, quality high, 1:1 at 1k, on a see-through background, one relic a picture at 1.25
credits; 54 pictures for the 50 (four were painted again, below).

`src/so-1.jpg` and `src/so-2.jpg` hold the colour of 25 relics each, five by five in squares of 320, and `so-1-a.jpg` and
`so-2-a.jpg` their see-through masks. Each relic is already centred with its longest side at nine tenths of its square.
`process.py` joins colour and mask into `a-<id>.webp` (320 x 320); its list `ICONS` gives the order and the build stops
when an achievement has no icon. The full 1024 pictures stay in the Higgsfield library under the job ids below.

What the genre's item art does, and what the prompt asks for: one object alone, filling the frame at a slight angle;
realistic, finely painted surfaces that show centuries of handling; light from one cold source with crisp highlights on
worn edges and a deep fall into darkness; a palette of ash, iron, bone, dull bronze and old gold; one small glow as the
only colour, in the colour of the achievement's tier (pale ashen silver, cold pale blue, dim violet, deep old gold). No
prompt names a game, a show, an app, an artist or a person, and no prompt describes an existing object.

## What every prompt shares

> A single inventory item icon from a dark fantasy action role-playing game: (the relic). The object is alone,
> centred, filling most of the frame, seen from a slight three-quarter angle. Painted with realistic, finely detailed
> surfaces, like a master painter's still life: it has been handled for centuries, with tarnish, pitting, verdigris,
> soot, chipped edges, frayed cord and dust in every crevice; ornate craftsmanship from a lost age, worn down and
> still precious. Low-key lighting from one cold source above and to the left, crisp highlights on worn edges, deep
> shadows falling away into darkness. A muted palette of ash grey, dark iron, bone, dull bronze and old gold. The only
> colour is one small, restrained glow, (where its glow is), in (the colour of its tier). Melancholy and solemn. No
> aura, no sparkles, no smoke trails, no outlines, nothing cartoonish, nothing shiny or new. No letters, numbers,
> runes, symbols or marks on any surface. Transparent background, no shadow on the ground, no frame.

The four that were painted again add: "Nothing behind the object: no backdrop, no plate, no square."

## The relics

| File | Achievement | Tier | The relic | Job |
| --- | --- | --- | --- | --- |
| `a-first` | First Light | Common | An iron hanging lantern with soot-blackened glass and a bent ring handle; its glow: a single small flame newly lit inside it | `d136cdbd-5131-4a8d-8a8d-beb4e16c5b73` |
| `a-t10` | Ten Down | Common | A short notched iron dagger, its grip wrapped in old leather cord; its glow: a dull gem in its pommel | `1177d55d-aed8-4d26-a3bd-da99157e198b` |
| `a-t25` | Finding Rhythm | Common | A small round war drum of cracked hide, two worn drumsticks tied to its rim with twine; its glow: a faint warmth deep in the hide | `3596fede-21a8-430c-809e-3066837fc172` |
| `a-t50` | Half a Hundred | Rare | A longsword drawn halfway from a battered scabbard; its glow: the drawn half of the blade, faintly lit from within | `ebe2ce0a-4fc0-46c6-96c0-8959755fbd5f` |
| `a-t100` | Centurion | Rare | A dented great helm with a narrow eye slit and a torn crest of horsehair; its glow: a cold light behind the eye slit | `fdd73285-8bbf-415c-88ec-644910e045fd` |
| `a-t200` | Two Hundred Strong | Epic | A tall tower shield of riveted plate steel seen straight from the front, its face dented and scarred by many blows, bare of any emblem; its glow: one gem set at its centre | `aaef046d-064b-41fa-84be-a59143a84093` |
| `a-t300` | Relentless | Epic | A heavy bearded battle axe with a long haft bound in iron bands; its glow: a thin seam of light along its edge | `941a78e8-b0da-44c3-a60f-a743fd96e9ec` |
| `a-t400` | The Long Road | Mythic | A huge ancient greatsword driven point-down into a broken stone, its blade chipped and long; its glow: a deep glow where the blade meets the stone | `93aed19b-b4f7-4ff5-bd14-bfc3ca81efd8` |
| `a-s3` | Spark | Common | A rough grey flint stone and a C-shaped iron fire striker lying crossed together, bound with frayed cord; its glow: three tiny sparks leaping between them | `e9212562-ef31-4db7-a6a5-8ec646ec5aa2` |
| `a-s7` | Iron Week | Common | A small blacksmith's anvil, pitted and black, a rough iron ingot resting on it; its glow: the ingot still glowing from the fire | `56c53f2d-5257-469f-8455-8d07e8a6521c` |
| `a-s14` | Fortnight Fire | Rare | A squat bronze brazier on three clawed feet, green with verdigris; its glow: a low steady flame in its bowl | `a2e15a3d-f9e3-4a79-a998-95f26bd67a3c` |
| `a-s21` | Twenty-One | Rare | A cast iron torch sconce with a wrapped wooden torch, the cloth charred; its glow: its flame | `012e9db4-c6bd-47ae-ad0c-0686044c64a0` |
| `a-s33` | Halfway Blaze | Epic | A caged iron lantern hanging from a short length of chain; its glow: an ember suspended inside the cage | `c0b4b4b3-e7e6-4d0f-91fb-a78000637eae` |
| `a-s50` | Unbroken Fifty | Epic | A closed ring of heavy forged chain links, black with age; its glow: a small ember resting at its centre | `9055dc56-6e07-433b-831c-2a7a789778a8` |
| `a-s66` | Ten Weeks Unbroken | Mythic | A long dark feather, charred and brittle along its vanes; its glow: its tip, still smouldering with a living ember | `589d0a8d-56ae-4caf-9478-c795d11f1375` |
| `a-p1` | Clean Sweep | Common | A ceremonial broom of bound straw on a carved bone handle; its glow: pale dust motes caught in its bristles | `9138fdc7-8879-46fa-9cd7-caff3cfdf3fd` |
| `a-p3` | Hat Trick | Common | Three small orbs of clouded crystal stacked on a tarnished silver stand; its glow: a faint light inside the top orb | `9e5bb07c-97e4-423d-a291-1dee0735f2a1` |
| `a-p7` | Spotless Week | Rare | A small silver hand mirror with a worn ornate frame, its dark glass unbroken; its glow: a cold point of light caught in the glass | `d38a1cf5-2f42-401a-bc93-607f975a3169` |
| `a-p14` | No Loose Ends | Epic | A knot of old silver wire, endless and closed on itself, without a loose end; its glow: a faint shine along the wire | `e31f9d74-27b5-4e9f-a487-1c2122b63c04` |
| `a-p30` | Immaculate | Mythic | A flawless cut gemstone held in a small claw setting of worn gold; its glow: the gem itself | `dd24f5d3-417e-44f5-a81f-404286e28505` |
| `a-d7` | The Initiation | Common | A large old iron key with a plain ring bow and a square bit, rough with rust; its glow: a faint light along its shaft | `4a129062-19a9-43c5-a945-a34d61dbfc74` |
| `a-d14` | Two Weeks In | Common | A small cracked clay pot bound with a silver band, a sapling with two leaves rising from it; its glow: the two leaves | `e350bc76-d05d-4914-b6bb-c8d9393582c4` |
| `a-d33` | The Turning Point | Rare | An hourglass in a tarnished bronze frame, lying on its side; its glow: the sand inside it | `75003869-2966-44c9-983f-173700ca477b` |
| `a-d50` | Deep Water | Epic | A heavy ship's anchor of black iron wrapped in dried kelp and barnacles; its glow: a cold glimmer in the kelp | `76645e90-3a88-4efd-8f77-3d1b630cba74` |
| `a-d66` | New Baseline | Mythic | A tarnished brass pocket compass with its lid open, the face blank and worn smooth; its glow: its needle, a sliver of light | `dcfa3685-dac6-4461-b5d2-48ea7944574f` |
| `a-l5` | Warming Up | Common | A thin circlet of hammered silver, bent and scratched; its glow: one tiny gem at its brow | `0d6a5cf8-1c4a-47ad-86df-71f2e4286c70` |
| `a-l10` | Double Digits | Rare | A silver amulet on a broken chain, shaped as two small folded wings; its glow: a small stone between the wings | `e77a3bc7-4418-483b-b45c-2e1806a05944` |
| `a-l20` | Seasoned | Epic | A heavy crown of blackened iron with tall jagged points; its glow: the dull gems set around it | `b7517944-66c9-4435-a7de-5e8a538ac404` |
| `a-l30` | Ascendant | Mythic | A tall crown of worn gold with two great wings of beaten metal rising from its sides; its glow: a small star of light above it | `dd03da8f-00d4-4f53-b4d4-e89a1db75280` |
| `a-hwake` | Dawn Patrol | Rare | A heavy brass hand bell with a wooden handle, worn smooth by use; its glow: a faint light inside its mouth | `8ea1149a-faa6-48e0-b1ed-e3aab38fd588` |
| `a-hwater` | Well Watered | Rare | A stoppered flask of thick old glass in a leather harness; its glow: the water inside it | `8fd72948-127a-48d1-b679-d7238d77eb94` |
| `a-hrun` | Road Worn | Rare | A single worn leather boot, cracked and mud-stained, its laces frayed; its glow: a pale wisp of wind at its heel | `883385af-b4dd-476e-a158-7eedd1ee7cce` |
| `a-hpush` | Floor Work | Rare | A pair of riveted iron gauntlets clenched into fists, worn at the knuckles; its glow: a faint light between the fingers | `3b3fca2e-dd0e-4e4d-a719-1ece78f738e3` |
| `a-hmed` | Still Water | Rare | A small bronze offering bowl full of still water; its glow: one drop falling into it | `55dddda8-ee31-45b1-a5d4-24972c5829c5` |
| `a-hread` | Page Turner | Rare | An ancient tome bound in cracked leather and brass corners, lying open, a frayed ribbon trailing; its glow: its blank pages | `bf05ba1d-bc4c-42d0-a533-6a0eef82646f` |
| `a-hscreen` | Signal Lost | Rare | A crystal ball on a bronze claw stand, the glass gone dark and clouded; its glow: one thin last wisp of light rising from it | `a882ad66-de64-48dc-a206-dd07f997468a` |
| `a-hcold` | Cold Blooded | Epic | A dagger of clear blue ice, frost creeping along its blade; its glow: the ice itself, faintly | `3af47163-4f13-4a39-aaff-5cad1b5acd4d` |
| `a-hsleep` | Lights Out | Rare | A pewter candle holder with a finger loop, its candle just snuffed out, wax drips down its side; its glow: a curl of pale smoke from the wick | `bdfe666a-2686-4c45-8ae5-fe01bd981811` |
| `a-j1` | Dear Diary | Common | A small closed diary in a plain worn leather cover with a brass clasp; its glow: a faint light at the edge of its pages | `d248e246-6c1f-4ab6-bf85-330ff6b72e2d` |
| `a-j7` | On the Record | Rare | A rolled scroll of yellowed parchment tied with cord and a plain round wax seal; its glow: the seal | `f934d43e-731b-40e0-a47f-7ca739c1e639` |
| `a-j30` | The Chronicler | Epic | A stone inkwell with a long grey quill standing in it, ink dried down its side; its glow: the ink | `761bb484-bfb8-4eeb-96d1-b1cf3a05f120` |
| `a-m7` | Weather Report | Common | A small glass globe on a tarnished silver stand; its glow: a tiny sun and a tiny rain cloud inside it | `5495b680-f882-4c72-a6d9-c9baf6fa9d3a` |
| `a-f1` | Tunnel Vision | Common | A long brass spyglass, dented, extended to full length; its glow: its lens | `2f829b5f-6a92-47a4-886b-aa4c07546047` |
| `a-f10` | Deep Diver | Rare | An old round brass diving helmet, green with verdigris, its bolts rusted; its glow: its small round window | `7eba136c-7dce-494e-94ce-289c208461de` |
| `a-c1` | First Breath | Common | A glass bell jar on a worn wooden base, a pale moth resting inside; its glow: the moth's wings | `f57a2884-8727-4558-990f-7c557b42eefe` |
| `a-w1` | Logged and Loaded | Common | A heavy iron kettlebell, pitted and dusted with chalk; its glow: a faint warmth in its handle | `2ec9c938-8e7c-4ced-beaa-9b1f1346fab9` |
| `a-b1` | Five Ideas | Common | A small closed book in a worn leather cover with exactly five dull gems set in one straight row along its top edge, nothing else on the cover; its glow: the five gems | `196d862c-102b-4121-801a-ee174d6e1a8c` |
| `a-k1` | First Blood | Common | A plain short sword with a nicked blade, held point up; its glow: its tip | `46eb9c07-01ae-4e3d-80ab-a0bbcbf5f24d` |
| `a-kb` | Giant Slayer | Epic | A short sword driven down through a cracked iron crown; its glow: the crack in the crown | `11afe4c4-cfec-4aca-8383-0a955ab54eb6` |
| `a-q5` | Collector | Rare | A fan of five blank, worn playing cards held in a tarnished silver clip; its glow: the edge of the front card | `deedfe19-33b8-4f13-af38-bd951a0ccf2f` |

## Not used, and why

- The first takes of four: the tower shield of Two Hundred Strong read as a cabinet; the flint and striker of Spark read
  as a hook and a rock; the five gems on the book of Five Ideas made a cross, a faith's sign; and the snuffed candle of
  Lights Out came with a dark square behind it. Jobs `12428595-84e0-45cd-bfb4-a5c3baacf5f5`, `97923280-3287-476f-8c2b-7b41b7712315`, `644ce100-2763-4fbe-8130-b1310ddc33b3` and `c2220349-7593-4195-9f14-642470f63f71`.
- Two samples in the same look made with `seedream_5_0_flash` on sheets of nine (candlelit and ghost-lit), and one GPT
  sheet of nine (job `3f3f6fd7-00af-4d32-b313-b01c015d5a3c`): darker and less finely made than one relic a picture.
- The relics before these (anime relics in a blazing aura, seven sheets) and the guardian spirits before them are kept
  in the project's own files, outside this repository.

## What every icon was checked for

All 54 pictures were looked at in full size, and all 50 kept again on the Achievements screen at the size of a tile,
earned and locked. An icon was to be dropped for: letters, numerals, runes or a mark anywhere (the books, the diary, the
scroll and the cards are blank, the compass has no letters); an object that could be taken for a famous object of an
existing work or for a company's mark at small size; a real person; a faith's symbol (the book above). The list of
look-alikes is kept outside this repository.
