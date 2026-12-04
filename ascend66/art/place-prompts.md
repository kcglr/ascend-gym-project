# The places of the road

Seven icons, one for each kind of place on a Character Mode map: a Shadow, a Long Shadow, a Cache, a Camp, a Crossroads, a Page
and the Mist. Each is a bold game item standing on a small glowing diamond plinth in the colour of its kind, drawn in the same
look as the icons of the achievements (`emblem-prompts.md`): a violet wisp of shadow flame, a crimson obelisk cracked with red
light, three blank gold-lit cards tied with a cord, a green tent lit from inside, a cyan trail that forks in two, a blue open
page with a quill and a lavender bank of mist in flat layers. The map still tells a fight from a quiet place by the shape of its
node. The app shows them as `../assets/pl-<kind>.webp` (256 x 256 with transparency, 6 to 9 KB each), on the map, in the Key, on
the place's page and on Today; `45-road.css` sets each kind's picture (`--tok`) next to its colour (`--kc`).

Made on 4 Dec 2026 for the owner's words "the road icons i didnt like same as the achievemnts go hissggield use credits and guve
me good samples that would fit the app". The waystone tokens before them are described in this file's history. All seven were
drawn together in one picture, in three looks and two takes each, and shown on the real map; he picked C, bold items (11:21 PM
Istanbul), and this is its second take, the one he saw on the map. Four of its seven are in the app; the Cache, the Camp and
the Mist were painted again (below).

Model `gpt_image_2_6`, quality high, 2k, 4:3, see-through background, 2 credits for the sheet. Job
`51d809bb-c322-4348-a02d-c15af00a82d2`. Each place was cut out by its own shape (every pixel belongs to the nearest icon), all
seven at one scale with the largest at 94 % of the square, made 256 px with Lanczos, the faintest edge of the transparency
(below 10 of 255) cleared, and saved as WebP at quality 86. Left to right and top to bottom on the sheet: Shadow, Long Shadow,
Cache, Camp, Crossroads, Page, Mist. The prompt describes the objects and their light only: no person, face, figure or eyes, no
letters, runes or marks, and no artist, show, game, app or person is named.

> (Sheet `51d809bb`.) A sheet of seven map location icons for a mobile game, designed together as one matching family. Seven icons, four in the top row and three centred in the bottom row, left to right: 1) violet: a dark wisp of shadow flame; 2) crimson: a tall jagged obelisk crackling with red light; 3) gold: a closed treasure chest with light spilling from its seam; 4) green: a small tent beside a campfire; 5) cyan: a glowing trail that forks into two branches; 6) pale blue: an open page with a quill; 7) pale lavender: a soft swirl of fog. Each icon is the object itself as a chunky, stylised mobile game item: a few large simple shapes, a thick dark outline, cel shading with one crisp highlight, standing on a small glowing diamond-shaped plinth in the icon colour. All icons share the same drawing style, line weight, lighting and size: bold, simple shapes that read clearly at forty pixels on a phone, no fine engraving, no tiny ornaments. Each icon seen straight on and centred in its cell, evenly spaced with generous empty space between them, none touching. No faces, no eyes, no figures. No letters, numbers, runes, symbols of any faith, logos, labels or marks anywhere. Transparent background, no ground, no cast shadow.

## Cache, Camp and Mist, painted again

A legal check of the set found three of the seven broke the rules each place is painted by (below): the Cache read as a chest,
the Camp had a campfire, and the Mist was a swirl that reads as a letter at 40 px. The prompt above had asked for them. The
owner chose to paint the three again (4 Dec 2026, 11:44 PM Istanbul, 2 credits).

One sheet, two takes of each, with sheet `51d809bb` as the reference picture for its drawing and plinths, never its items. Model
`gpt_image_2_6`, quality high, 2k, 4:3, see-through background, 2 credits. Job `705dd9d5-efe7-4c48-adc1-93cdb7b9436e`. Kept: the
tied cards (take 2: the card case of take 1 read as an open box), the lit tent (take 1: the bedroll of take 2 was less clear) and
the flat layers of mist (take 1: take 2 had soft edges without the outline of the set). Each was cut out by its own shape as
above, scaled so that its plinth is as wide as the plinths of the icons it replaces (160 px), centred, and saved as WebP at
quality 86 (the Cache at 84, to stay under 9 KB).

> A sheet of six game icons in the exact drawing style of the reference picture: chunky stylised game items made of a few large simple shapes, a thick dark outline, cel shading with one crisp highlight, each standing on a small glowing diamond-shaped plinth in its colour. Draw only the items listed here, never the items of the reference. Two rows of three, read left to right then top to bottom: 1) a slim dark card case of worn leather and steel, half open, one blank card rising out of it in warm gold light, warm gold; 2) a small tent with a soft pale green-white light glowing inside its open flap, green; 3) a low bank of soft mist in three flat layers drifting sideways, a faint warm light behind it, pale lavender; 4) three blank cards fanned out and tied together with a cord, glowing softly, warm gold; 5) a rolled bedroll tied with two cords, a soft green glow around it, green; 6) a thin veil of mist hanging in flat soft bands over the plinth, a faint glow behind it, pale lavender. All six share the same line weight, lighting and size: bold shapes that read clearly at forty pixels on a phone, no fine engraving, no tiny ornaments. Each item centred in its cell, evenly spaced with generous empty space between them, none touching. Without: no chest, box lid, lock, keyhole, coins, gems or bag, and no rays bursting out; every card is blank. No fire, flames, logs, embers or smoke. The mist lies in flat layers: no spiral, swirl, curl, ring, portal, door, eye or question mark, and no shape hidden in it. No faces, no eyes, no figures. No letters, numbers, runes, symbols of any faith, logos, labels or marks anywhere. Transparent background, no ground, no cast shadow.

## What each place is never painted as

The set of places still matches the map of a well-known game almost one for one, so the picture of each place is kept our own.
Every prompt for a place also leaves out letters, numbers, runes, logos and marks, any person, figure, face or eyes, skulls and
horns, and a portal, ring or swirl; and it never writes a word that draws these back.

| Place | Never |
| --- | --- |
| Shadow | a face, eyes, mouth, teeth, horns, skull, hands or claws; a figure or body; anything rising from the ground |
| Long Shadow | horns, a horned helm or a crown, a skull, a face or red eyes, a ring of flames round a head |
| Cache | a chest, trunk, box with a lid, strongbox, lock or keyhole; coins, gems, gold pieces or a bag; rays bursting out; suits or numerals on a card |
| Camp | fire, flames, logs, embers or smoke; a pot over a fire; a sword |
| Crossroads | a question mark in any shape, dice, a coin, playing cards, a compass; writing on a sign; a figure |
| Page | writing or runes; a glowing see-through panel, window or screen; a frame with a title bar |
| Mist | a spiral, swirl, curl, ring, vortex, rift or doorway; an eye; a question mark; a crystal ball; a shape hidden in it |

The achievement icons that are never used on the map for the same reason: the horned helm (`a-t100`), the crowns (`a-l20`,
`a-l30`, `a-s66`, `a-kb`) and the crystal ball (`a-hscreen`).
