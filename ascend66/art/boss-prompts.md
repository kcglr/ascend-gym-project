# The paintings of the ten bosses

Ten paintings, one for each boss of Character Mode. Each is saved at 960 x 1280 in `src/boss-<name>.jpg`; `process.py`
writes the WebP the app shows and a small copy (`boss-<name>-s.webp`, 180 x 240) for the Today tile and the list of
bosses. The name of a boss's picture is its `art` in `D66.BOSSES` (`../src/data.js`), so a boss can move to another day
without its painting changing.

**Since 4 Dec 2026 the bosses are in the look of a modern hunter anime**, like the achievement relics
(`emblem-prompts.md`): a being of black shadow smoke with thin veins of glowing light, burning eyes, a jagged rift of a
dungeon gate open in the sky behind it, motes of light in the air, crisp key-visual linework and strong backlight. The
owner asked for this on 4 Dec ("more like cohesive to the app", "i still like the dropped first draft the best") and
then gave each boss a colour of its own ("colors dont need to be the same they can have their unique colorings"). Only
genre traits are written: no prompt names a game, a show, an app, an artist or a person.

Eight of the ten are edits of the boss's earlier painting, and the Halfway Wall and the Mirror are new designs (below) (model `gpt_image_2_6`, high, 2k, 3:4, the earlier job as
the image reference, 2 credits each), so the composition, the boss's silhouette and the one who faces it stay as they
were. For the Hollow Crowd, the Tomorrow Engine and the Bored God the reference is their first draft, the one he liked
best, with the fixes that had made those drafts be dropped written into the prompt. Twenty were painted and ten kept
(40 credits): three restyles in blue-violet, seven in their own colours, then a retake of the Quiet Quitter, the
Crowd and the Engine recoloured, The One You Were recoloured from teal, too close to the Crowd's cyan, and six new takes of three bosses, of which the
Wall and the Mirror were kept.

## The prompt every boss shares

> Restyle this painting and keep its composition, camera angle, scale and drama: the boss towering in the same place
> and pose, and the small young person in a black hooded jacket with thin orange-gold trim in the foreground,
> unchanged. Change the look to a modern dark fantasy anime about hunters who clear dungeon gates: the boss is made of
> black shadow smoke with thin veins of glowing (colour) light, its eyes burn an intense (colour), wisps of shadow mist
> curl off it, a tall jagged rift of a dungeon gate glowing (colour) opens in the sky behind it, small motes of
> (colour) light drift in the air, and the sky and the light of the whole scene take its colour: (colour) against deep
> shadow. Crisp polished anime key visual, clean sharp linework, cel shading, strong backlight. No text, letters,
> numbers, symbols or logos anywhere. No blood.

The three first restyles used the same prompt in blue-violet, with a navy and violet sky, and a fix of their own
(below). The Crowd, the Engine and The One You Were were then recoloured with (for the last: every teal and cyan glow, and no teal, cyan or green anywhere):

> Keep this painting exactly as it is, every shape, figure, pose and detail unchanged. Change only the colour of the
> light: every blue and violet glow, vein, eye, rift, mote and sky tint becomes (colour), against deep shadow. No text,
> letters, numbers, symbols or logos anywhere. No blood.

## The bosses

| File | Boss | Colour | Reference painting | What was added to the prompt | Job |
| --- | --- | --- | --- | --- | --- |
| `boss-king` | The Comfort King | royal gold | `b0c328a5-2051-46bf-b883-4029a673dca2` | nothing | `20e91caa-e9da-4705-bd4c-4204ced7ed3d` |
| `boss-crowd` | The Hollow Crowd | ghostly cyan | first draft `c23c64d3-f711-4fd8-b0e9-3972bf4667ed`, restyled (`05b1b9fd-6cde-4938-82b0-2b36726c0c1d`), then recoloured | the giant's head is a dense knot of many small faceless shadow figures, not a smooth bald head; exactly two arms; no steam, no skin, no exposed muscle | `1039032a-9128-4d88-9641-672add2d5d42` |
| `boss-engine` | The Tomorrow Engine | molten orange | first draft `852b287b-0ba0-401c-b6a0-9d358f8bc3ba`, restyled (`3673c9f0-3921-4f06-9b7b-575897a65f09`), then recoloured | no railway at all: a wide empty cracked street, no rails, tracks, sleepers or signals; no wheels, it crouches on four short clawed iron legs like a beast; clock faces without numerals, blank pages | `2f1ad810-3d8a-474a-b4f0-fd2f80a04ea0` |
| `boss-quitter` | The Quiet Quitter | faded rose pink | `f3fcb803-809a-4cd8-8b18-f3282f0e5d15` | very thin and long-limbed like a tall stretched shadow: not muscular, no skin, no bald head, a hood of smoke with only the eyes | `b4148f10-d748-406f-9d71-707697d8f9c3` |
| `boss-wall` | The Halfway Wall | crimson red | a new design (below) | a colossal gatekeeper of black stone and shadow smoke, kneeling on one knee across a long straight road, its body growing out of a towering fortress wall behind it, its two huge stone arms spread wide from side to side to block the way, its head a jagged stone helm with no face, only two burning eyes, crimson cracks across its stone plates | `135359e5-d52a-4b74-ae7d-63bb1413896f` |
| `boss-appetite` | The Old Appetite | toxic acid green | `f89d2763-af1a-4b86-98ab-bd80aec31013` | nothing | `c2324d57-c763-4d6e-b451-d8e8aa2e834b` |
| `boss-god` | The Bored God | blue-violet | first draft `234a2d83-e39e-41b3-86f7-208518bb7bf7` | no ring of light behind the head, no halo, circle or disc; a body of smoke and storm cloud, no robe or cloth; exactly two arms; an invented being that belongs to no real culture or faith | `43f3e8bc-f1ea-4e95-a80b-b516fe564e93` |
| `boss-mirror` | The Mirror | electric blue and silver | a new design (below) | a towering slender figure made of black shadow and countless sharp shards of broken mirror glass, its face one smooth oval mirror with no features that shows a tiny reflection of the young person, long arms ending in fingers of glass shards, a slow ring of floating mirror shards orbiting it, two eyes glowing above the mirror face | `31c1298d-1047-42a1-a40e-9de83a6c6bc1` |
| `boss-doubt` | The Last Doubt | pale icy white | `fb838f86-a21d-4088-8f98-1bf46e9ea6e9` | nothing | `bf44e048-2f03-4869-8eec-89d4c1597659` |
| `boss-self` | The One You Were | hot magenta | `3957a9e7-7377-486e-882d-1f797b32148c`, restyled in deep teal (`df56b359-8e7a-439d-aa95-b373d9cd8c20`), then recoloured | nothing | `a264bfc0-601d-4dfd-92fa-5a683d108457` |

**New designs (4 Dec, 9:40 AM):** the owner did not like the restyled Halfway Wall and Mirror, so each got two new
designs, painted from a text prompt with the kept Comfort King (`20e91caa-e9da-4705-bd4c-4204ced7ed3d`) as the reference
for style only; he picked the first of each. The prompt, with the boss and its colour in place:

> Use the reference image only for its art style, line quality, lighting and the small figure in the foreground; do not
> copy its boss, its setting or its colours. Paint a new scene in a modern dark fantasy anime about hunters who clear
> dungeon gates. (The boss.) Thin veins of glowing (colour) light run through it, its eyes burn an intense (colour),
> wisps of shadow mist curl off it, a tall jagged rift of a dungeon gate glowing (colour) opens in the sky behind it,
> small motes of (colour) light drift in the air, and the sky and the light of the whole scene take its colour:
> (colour) against deep shadow. At the bottom centre, small and seen from behind, stands a young person with messy black
> hair in a black hooded jacket with thin orange-gold trim, feet planted, facing it, empty hands. Crisp polished anime
> key visual, clean sharp linework, cel shading, strong backlight, 3:4 portrait. No weapons. No text, letters,
> numbers, symbols or logos anywhere. No blood.

Not kept from that round: a brick titan pressing its palms forward (`a81635ca-c6fd-4d86-9465-0676f51ea0e8`), a giant
hooded double climbing out of a mirror frame (`b5ffefc9-3b5e-4fad-a61d-755bc6c9697b`), and two takes of the Bored God as
a woman (`4ac7a75c-2bd7-4d75-8588-2a9e82c2dfec`, `8ba1e4c1-1ff7-4f43-a3d8-123533a3c60a`): he kept the god as it was.
The two restyles they replace were `90194360-6775-424e-8c6b-891a359de8f6` (Wall) and
`f03f57a0-e09b-4d51-9c2a-875a6f4ed78e` (Mirror).

**Made and not kept (4 Dec):** the Quiet Quitter's first restyle (`4386ef5f-cc70-4cf1-8b23-a4ff00bad0eb`) came back as a
muscled bald giant, a picture the screening drops, and was painted again with the fix above; the blue-violet restyles
of the Crowd and the Engine and the teal one of The One You Were were recoloured.

## The wide paintings of the open iPhone Duo (`<boss>-w`, 5 Dec 2026)

On the open Duo the road runs across the whole screen (A-105), and the owner asked for the bosses to go on into its
left half (A-109; 5 Dec 2026: "for duo we should have a extended version of the images so the left side wont look as
empty", then "yes widen the boss painintgs and make them animated all of them use credits"). Each kept painting above
was widened with Higgsfield's outpaint (`outpaint_image`, aspect 16:9, no prompt at all: the model only carries the
painting's own scene on outward), 2 credits each, 20 in all. The outpaint paints the whole picture again at 2752 x 1536
with the painting in its middle; its left 1924 x 1536 is kept, so the boss stands at 72% of the width, under its gold
title on the open Duo, and the scene goes on to the left. Stored at 1600 x 1280 (`src/<boss>-w.jpg`,
`../assets/<boss>-w.webp`, `process.py`). Their moving loops are in `motion-prompts.md`.

| File | Outpaint job (from the kept painting above) |
| --- | --- |
| `boss-king-w` | `2dfca78c-2290-4129-a12d-2df1d33329a9` |
| `boss-crowd-w` | `0fea0396-4520-463b-875d-e7f564168ed7` |
| `boss-engine-w` | `aeaf530c-60c9-492c-887e-6a106e710c60` |
| `boss-quitter-w` | `11119748-cf02-4907-b16b-e493ba255ee5` |
| `boss-wall-w` | `864e74b9-038d-46fe-82eb-6fb967904185` |
| `boss-appetite-w` | `e6b94d03-69ed-420d-aff2-8dac0ad1af70` |
| `boss-god-w` | `9a89be12-5596-47c5-96a9-89d379832b51` |
| `boss-mirror-w` | `e6498374-4ab3-4967-984b-b4c53ca77808` |
| `boss-doubt-w` | `97ddf24a-b5a6-48f2-9f9d-6dd62d01c91e` |
| `boss-self-w` | `908b2fb6-a9a7-452b-badf-e5eaeaafa9f5` |

Checked at full size like every kept painting (below). The new parts brought a street's small things, and those that
could read as letters were smoothed flat, nothing added (the boxes are `WFIX` in `loops.py`, applied by
`python3 loops.py still`; the Old Appetite's first two were smoothed already on the outpaint, at its size): a name plate
on a garden wall (the Comfort King); the badges of two parked cars, a bus stop's lit panel and a meter's face (the
Hollow Crowd); four shop signs or marks and a leaning board (the Old Appetite); three lit street signs (the Bored God).
The Tomorrow Engine's loose pages came out blank. Pasting the sharp original back into the middle was tried and dropped:
the outpaint draws the middle again a little differently, and the seam showed.

# The earlier paintings (3 Dec 2026)

The paintings the new ones were made from, generated on 3 Dec 2026 with model `seedream_5_0_flash`, 3:4 at 2k, 0.5
credits each (seventeen made, ten kept, 8.5 credits): beings of black smoke and ash with ember cracks and glowing orange
eyes under a pale dusty sky. They are kept here because each prompt says what its boss is. The one painting they
replaced (`boss`, 28 Nov 2026) was a single picture shared by all ten bosses.

## What every earlier prompt shared

> Anime film still, modern Japanese animation, flat muted colours, clean linework, simple cel shading, soft haze, fine
> film grain. Dramatic low camera angle from the street. (The boss, below.) It (stands where, below) and fills the upper
> two thirds of the frame, backlit by a pale dusty sky, one strong dark silhouette. At the bottom centre, small and seen
> from behind, stands a slight young person in a black hooded jacket with thin orange-gold trim, feet planted, facing
> it, empty hands at their sides, no glow around them. Warm sepia palette. No text, no letters, no numbers, no logos, no
> watermark.

## The earlier bosses

| File | Boss | The boss and where it stands | Job |
| --- | --- | --- | --- |
| `boss-king` | The Comfort King | A colossal shadow being of black smoke and ash, with glowing ember cracks across its chest and two glowing orange eyes, in the shape of a huge heavy king slouched deep in a throne of piled pillows and mattresses, a tilted crown of embers on its head, its eyes heavy-lidded and half closed, a long cloak of smoke spilling over the rooftops like a blanket, one enormous hand reaching down toward the street, palm up, inviting. Over a quiet street of small houses at dawn. | `b0c328a5-2051-46bf-b883-4029a673dca2` |
| `boss-crowd` | The Hollow Crowd | A towering tidal wave made of hundreds of faceless shadow people pressed shoulder to shoulder, all of black smoke and ash, rising over a narrow city street and curling forward at the top like a breaking wave. No single head and no single body: countless small pairs of glowing orange eyes, faint ember cracks between the figures. No teeth, no open mouths. | `67d23b98-fc6e-475c-9f9d-f34cda8aedb0` |
| `boss-engine` | The Tomorrow Engine | A colossal shadow machine of black iron, smoke and ash with glowing ember cracks: a monstrous stationary steam engine as tall as a tower, with one enormous spoked flywheel beside its boiler, two long piston arms folded like the forelegs of a beast, giant gears and blank round clock faces that have no numerals, tall chimneys pouring black smoke, a round furnace door glowing like an open mouth, two round lamps glowing like orange eyes above it, loose blank pages swirling around it like sparks. Bolted to a huge plinth in a wide empty factory yard at dusk, low sheds and thin chimneys far behind. The ground is bare cracked concrete only: no rails, no railway tracks, no train, no signals. | `612b2366-b534-434e-8418-7c41d5fbaad2` |
| `boss-quitter` | The Quiet Quitter | A very tall, thin, long-limbed shadow figure of black smoke and ash sitting hunched on a park bench that is far too small for it, elbows on its knees, long hands hanging loose, head tilted, patiently waiting; faint ember cracks, two half-closed glowing orange eyes, no other face, no mask; fog pooling around its feet. Over a quiet empty street at dusk. | `f3fcb803-809a-4cd8-8b18-f3282f0e5d15` |
| `boss-wall` | The Halfway Wall | A titanic wall of black stone and ash that blocks a long straight road from side to side and rises out of the top of the frame, with one tall sealed gate in its middle. The wall itself is alive: two huge glowing orange eyes open in the stone high above the gate, ember cracks run down the two shut doors like veins. No arms, no body, no figure behind it. | `921e7f2f-10da-44d3-9a3f-f2d9ea2d5fd7` |
| `boss-appetite` | The Old Appetite | A colossal shadow beast of black smoke and ash, gaunt and hunched like a starved hound, with a long neck, sharp shoulder blades, a wide furnace mouth glowing with ember light, two glowing orange eyes and six long thin arms reaching forward with open grasping hands. Crouched over a night street of shuttered shop fronts with blank dark windows. No blood, no food, no bottles. | `f89d2763-af1a-4b86-98ab-bd80aec31013` |
| `boss-god` | The Bored God | A colossal giant made only of stacked rough boulders, like a cairn that came alive, held together by black smoke and ash, an invented being that belongs to no real culture. It sits slumped on a bare mountain top as if on a stool, back bent, elbows on its knees, the side of its head propped on one boulder fist, while its other hand idly lets a thin stream of sand run through its fingers. Its head is one tall rough standing stone with a flat top: no nose, no mouth, no ears, only two heavy half-closed glowing orange eyes. Bare rock everywhere: no cloth, no robe, no crown, no ring of light, no hair, no ornaments, no armour, no moss. | `ea10c64b-48d4-42b3-818a-a0f0b846f78f` |
| `boss-mirror` | The Mirror | A colossal upright mirror in a heavy plain dark frame, in an empty square of wet paving stones. Its glass is cracked with glowing ember lines. Inside the glass a huge shadow reflection of black smoke and ash, with the outline of a hooded figure, leans forward with both hands pressed against the inside of the glass, two glowing orange eyes under the hood; black smoke leaks out through the cracks. | `29fe06ed-a6df-4bff-b077-eadbf5d27249` |
| `boss-doubt` | The Last Doubt | A vast limbless serpent of fog, black smoke and ash coiled twice around a tall finish-line gantry of bare steel trusses that spans a mountain road, with no banner and no sign. Its blunt head hangs low under the top beam and has one single large glowing orange eye and no mouth; faint ember cracks along its coils; soft dawn light behind. No temple, no shrine, no stone gate. | `fb838f86-a21d-4088-8f98-1bf46e9ea6e9` |
| `boss-self` | The One You Were | An empty road at sunrise, two figures of exactly the same height face to face, in profile. On the left the young person, hood down, messy black hair, standing straight, empty hands. On the right their double: the same outline and jacket, made entirely of black smoke and ash, shoulders slumped, hands in its pockets, ember cracks across its chest, two glowing orange eyes. From the double's back a huge column of smoke rises and forms the looming outline of the same slumped figure across the sky. No weapons. | `3957a9e7-7377-486e-882d-1f797b32148c` |

## What was made and not kept

- **First drafts on `z_image`** (ten jobs, 0.15 credits each, counted with the samples of the card paintings): too
  literal and too soft, and one draft showed a white mask on a dark body. All dropped.
- **The Hollow Crowd, first painting** (`c23c64d3-f711-4fd8-b0e9-3972bf4667ed`): one bald giant made of small figures.
  Dropped because a single steaming giant looming over a town is a picture other works are known for; the crowd is now
  a wave with no head.
- **The Bored God, first two paintings** (`234a2d83-e39e-41b3-86f7-208518bb7bf7`, `85a87706-b135-4b66-b429-71d0402ee980`)
  and a third (`461a4f0c-679c-4ded-a253-1deced563430`): the first had a ring of embers behind its head that read as a
  halo, the second leaned over a cliff edge like a giant over a wall, the third wore what looked like a robe. A boss
  called a god must carry no sign of a real faith.
- **The Last Doubt, first painting** (`62ce3987-f815-4d95-90c0-e2a43dad502a`): the arch came out as the gate of a shrine.
- **The Tomorrow Engine, first painting** (`852b287b-0ba0-401c-b6a0-9d358f8bc3ba`): a locomotive rearing up in a rail
  yard, with rail tracks running to the feet of the one who faces it. A picture of a person on a track is dropped by
  the screening (`../store/README.md`), so the engine became a stationary one with a flywheel, bolted to a plinth. Of
  the two redraws the other (`388c2bbb-112c-46c4-af89-b6aad7ff8de2`) was not kept.

## What every kept painting was checked for

At full size, before it was kept (on 3 Dec and again on 4 Dec): no letters, numerals or pretend-writing (the Tomorrow Engine's clock faces carry
ticks only, and four of its loose pages, which came out with lines like writing, were made blank by hand: the pixels
inside four small boxes were smoothed, nothing was added); no mark, flag or sign on clothes, shop fronts or vehicles; no real person, place or product; no religious
symbol; no blood, wound or weapon (the one who faces the boss holds nothing, has no aura and no glowing eyes); and
nothing that could be taken for a character or a scene of an existing work.
