# The icons of the 50 achievements

Every achievement has an icon of its own: a guardian spirit, a creature in full colour. kadir asked for icons on
3 Dec 2026 ("we need icons for each achievement too"), found the first two styles too plain ("go more creative and anime
styled") and picked this one of three on the same evening. They were generated on 3 Dec 2026 with the Higgsfield
connector: model `seedream_5_0_flash`, 1:1 at 2k (2048 x 2048), nine creatures on a sheet, 0.5 credits a sheet. Seven
sheets are used (3.5 credits): the sample sheet of the pick, five sheets for the rest, and one sheet of second takes.
Each sheet is saved at 1536 x 1536 in `src/em-<n>.jpg`. `process.py` finds the nine shapes of a sheet, cuts each creature
out with a soft edge and writes `a-<id>.webp` (320 x 320, see-through around the creature). The list of which cell holds
which achievement is `ICONS` in `process.py`; the build stops when an achievement has no icon.

The families: the tasks are a lion growing up, the streak is creatures of flame from an ember fox to a phoenix, the
perfect days are white birds and light, the days are the stag's road, the levels are a dragon growing up, and each
habit, tool and fight has one creature. A creature is painted in the colour of its achievement's tier (silver white and
pale lilac, electric blue and cyan, violet and magenta, gold and amber). Two keep a fire of their own colour, as kadir
saw them on the samples: the ember fox of Spark and the rooster's flames.

No prompt names a game, a show, an app, an artist or a person. Before these, the achievements shared twenty small line
icons inside a hexagon.

## What every prompt shares

> A contact sheet of nine separate game achievement emblems in a clean 3 by 3 grid on a pure black background. Each
> emblem is centred in its own cell with a wide black margin around it; no borders between cells, no dividing lines, no
> text, no letters, no numbers. Each emblem is the crest of a mythical guardian beast, drawn as a modern Japanese anime
> illustration: clean sharp linework, bold cel shading in two tones, fierce bright eyes, a mane or trail of flame, wind,
> water or lightning that curls round the beast so the whole emblem is one compact, chunky, nearly round silhouette that
> stays readable at very small size. White-hot highlights, a soft glow, a few sparks. Fierce and noble, not cute. Each
> emblem has a single colour scheme of its own, given below, with white highlights and deep shadows. The same scale and
> line weight for all nine, like one matching set. The nine emblems, left to right, top to bottom: (nine creatures, each
> followed by "in" and the colours of its tier).

A creature of flame also got: "The whole creature and its flames are painted only in this colour scheme, with no red and
no orange anywhere."

## The creatures

| File | Achievement | Tier | The creature | Sheet, cell |
| --- | --- | --- | --- | --- |
| `a-first` | First Light | Common | A newborn sun bird breaking out of an egg of light, wings half open | `em-0`, 1 |
| `a-t10` | Ten Down | Common | A small lion cub sitting up proudly with its chest out, its tiny first tuft of mane made of sparks | `em-6`, 4 |
| `a-t25` | Finding Rhythm | Common | A young lion running in an even stride, its mane rippling behind it in regular waves of wind | `em-1`, 2 |
| `a-t50` | Half a Hundred | Rare | The head of a lion seen from the front, one half of its mane blazing with light and the other half still dark | `em-1`, 3 |
| `a-t100` | Centurion | Rare | A roaring lion wearing a crested war helmet | `em-0`, 2 |
| `a-t200` | Two Hundred Strong | Epic | A lion in heavy plate armour standing square like a fortress, a plain round shield without any mark at its side | `em-1`, 4 |
| `a-t300` | Relentless | Epic | A lion charging head-on through a storm, lightning trailing from its mane and claws | `em-1`, 5 |
| `a-t400` | The Long Road | Mythic | A great old lion with a mane like a blazing sun, lying calm on a mountain top, a long road winding away below it | `em-1`, 6 |
| `a-s3` | Spark | Common | A small fox made of embers, three sparks flying from the tip of its tail | `em-0`, 3 |
| `a-s7` | Iron Week | Common | A ram with great curled horns of forged iron glowing at their edges, standing on a rock shaped like an anvil | `em-1`, 8 |
| `a-s14` | Fortnight Fire | Rare | A fire salamander coiled round a tall steady flame | `em-1`, 9 |
| `a-s21` | Twenty-One | Rare | A stallion rearing, its mane and tail one tall torch of flame | `em-2`, 1 |
| `a-s33` | Halfway Blaze | Epic | A tiger made of blazing flame in mid leap, a long comet tail of fire behind it | `em-2`, 2 |
| `a-s50` | Unbroken Fifty | Epic | A fire serpent curled into one unbroken ring around a small flame, its head resting on its own tail | `em-2`, 3 |
| `a-s66` | Sixty-Six | Mythic | A phoenix rising from flames with its wings spread wide | `em-2`, 4 |
| `a-p1` | Clean Sweep | Common | A crane sweeping one wing in a crescent of wind | `em-0`, 4 |
| `a-p3` | Hat Trick | Common | A white hare in mid leap, three small stars trailing behind it | `em-2`, 5 |
| `a-p7` | Spotless Week | Rare | A swan with arched wings gliding on water as still as a mirror, its reflection perfect | `em-2`, 6 |
| `a-p14` | No Loose Ends | Epic | A great moth with spread wings whose pattern is a perfect finished web of fine lines, not one thread loose | `em-2`, 7 |
| `a-p30` | Immaculate | Mythic | A white peacock with its tail fanned into a full radiant circle | `em-2`, 8 |
| `a-d7` | The Initiation | Common | A young deer with its first small antlers stepping out through a round archway of light | `em-6`, 8 |
| `a-d14` | Two Weeks In | Common | A young stag whose antlers are two sprouting branches, a pair of leaves on each tip | `em-3`, 1 |
| `a-d33` | The Turning Point | Rare | A stag on a mountain pass turning its head to look back, its antlers branching like paths | `em-0`, 5 |
| `a-d50` | Deep Water | Epic | A great sea turtle swimming in deep water, carrying a small island with a single tree on its shell | `em-3`, 2 |
| `a-d66` | New Baseline | Mythic | A great stag standing on a summit, its antlers spreading wide like the rays of a rising sun | `em-3`, 3 |
| `a-l5` | Warming Up | Common | A dragon hatchling puffing its very first small flame, its eggshell still under its feet | `em-3`, 4 |
| `a-l10` | Double Digits | Rare | Two young twin dragons circling each other nose to tail | `em-3`, 5 |
| `a-l20` | Seasoned | Epic | A full-grown horned dragon coiled round an old tree with a broad crown and strong roots | `em-3`, 6 |
| `a-l30` | Ascendant | Mythic | A great dragon rising straight up in a tight spiral toward a small star, its wings spread wide | `em-6`, 9 |
| `a-hwake` | Dawn Patrol | Rare | A crowing rooster, its comb and tail blazing like flames at sunrise | `em-5`, 9 |
| `a-hwater` | Well Watered | Rare | An elephant spraying a high arc of water from its raised trunk | `em-3`, 9 |
| `a-hrun` | Road Worn | Rare | A cheetah at full sprint with its legs gathered under it, a trail of dust and wind behind | `em-4`, 1 |
| `a-hpush` | Floor Work | Rare | A mountain gorilla braced on its knuckles, its huge shoulders and arms tensed | `em-4`, 2 |
| `a-hmed` | Still Water | Rare | A koi circling in still water under one wide ripple ring | `em-0`, 7 |
| `a-hread` | Page Turner | Rare | A lynx with tufted ears lying over an open book with blank pages, one paw turning a page | `em-4`, 3 |
| `a-hscreen` | Signal Lost | Rare | A bat hanging upside down, wrapped tight in its own wings with its eyes closed, a single broken signal wave fading beside it | `em-4`, 4 |
| `a-hcold` | Cold Blooded | Epic | A snow leopard breathing out a cloud of frost, ice crystals forming on its fur | `em-4`, 5 |
| `a-hsleep` | Lights Out | Rare | A cat with deep blue and silver fur curled asleep into a perfect circle with its tail over its nose, a small crescent moon above it | `em-6`, 6 |
| `a-j1` | Dear Diary | Common | A wren perched on a closed diary with a clasp, a single feather quill in its beak | `em-4`, 7 |
| `a-j7` | On the Record | Rare | A raven with a quill in its beak, a blank scroll unrolling under its claws | `em-4`, 8 |
| `a-j30` | The Chronicler | Epic | A great old raven with spread wings, a long blank scroll streaming round it like a ribbon, an inkwell at its feet | `em-4`, 9 |
| `a-m7` | Weather Report | Common | A swallow with a long forked tail soaring in front of one big cloud, half of the cloud lit by a bright sun and the other half raining three large drops | `em-6`, 5 |
| `a-f1` | Tunnel Vision | Common | A falcon in a steep dive with its wings folded tight, eyes locked straight ahead, speed lines converging on its beak | `em-5`, 2 |
| `a-f10` | Deep Diver | Rare | A whale diving straight down with its tail raised, a trail of bubbles rising behind it | `em-5`, 3 |
| `a-c1` | First Breath | Common | A butterfly just out of its chrysalis, opening its wings for the first time | `em-5`, 4 |
| `a-w1` | Logged and Loaded | Common | A bull with massive shoulders, head lowered, pawing the ground, a heavy wooden yoke across its neck | `em-5`, 5 |
| `a-b1` | Five Ideas | Common | An old tortoise seen from the side whose shell carries exactly five large glowing gems, one in the middle and four around it, and no other gems | `em-6`, 1 |
| `a-k1` | First Blood | Common | A wolf pup baring its first fangs, a single claw slash of light in the air behind it | `em-5`, 7 |
| `a-kb` | Giant Slayer | Epic | A wolf howling on top of a colossal cracked crown | `em-0`, 8 |
| `a-q5` | Collector | Rare | An owl with spread wings holding a fan of five glowing blank cards in its talons | `em-0`, 9 |

## The sheets

| Sheet | Job | What it is |
| --- | --- | --- |
| `em-0` | `277a106c-b157-4ca9-829b-426a774c8913` | The sample sheet kadir picked the style from; eight of its nine are used |
| `em-1` | `8cb215fe-268c-415b-ab3f-846954ad7fe7` | Tasks and the first of the streak |
| `em-2` | `776c04fe-268d-49d7-9100-848eea07a8d5` | Streak, perfect days, the first of the days |
| `em-3` | `a51929bb-3ccc-494c-a2da-8f05d928676f` | Days, levels, two habits |
| `em-4` | `2b0a582c-d50d-40b1-8372-16add38a5ec1` | Habits and the journal |
| `em-5` | `f17de6a3-8488-4340-9f5e-7db2fb388f54` | Mood, tools, the first fight, and second takes of the fox and the rooster |
| `em-6` | `63406dbc-f636-4563-bae0-ab758c42292e` | Second takes: six of its nine are used |

## Not used, and why

- `em-0`, cell 6 (a rooster all in red and orange): the second take on `em-5` is in its tier's blue.
- `em-1`, cell 1 (a lion cub that read as a grown lion) and `em-2`, cell 9 (the deer in a square doorway): replaced by
  the second takes on `em-6`, a cub that sits and a round archway.
- `em-1`, cell 7, `em-5`, cell 8 and `em-6`, cell 7 (three more foxes): the fox of the sample sheet is the one kadir saw.
- `em-3`, cell 7 (a dragon that sits) and cell 8 (a rooster half red): the dragon of `em-6` rises, the rooster of `em-5`
  is bluer.
- `em-4`, cell 6 (a brown cat) and `em-5`, cell 1 (a thin swallow) and cell 6 (a tortoise with eight gems for "Five
  Ideas"): replaced on `em-6` by a blue cat, a bolder swallow and a tortoise with five gems.
- `em-6`, cells 2 and 3 (a tortoise with seven gems, a second cub).

Sample sheets in four other styles (glass objects, ink and seal, key-art medallions, legendary objects) were shown
to kadir and are not in the app.

## What every icon was checked for

Each sheet was looked at in full size before a creature was cut, and all 50 again on the Achievements screen at the
size of a tile, earned and locked. An icon was to be dropped for: letters, numerals or a mark anywhere (the book, the
diary and the scrolls are blank); a creature that could be taken for a character of an existing work or for a company's
mark at small size; a real person; a faith's symbol. None of the 50 kept was dropped for these. The list of look-alikes
is kept outside this repository.
