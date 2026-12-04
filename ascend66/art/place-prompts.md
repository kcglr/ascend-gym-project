# The places of the road

Seven icons, one for each kind of place on a Character Mode map: a Shadow, a Long Shadow, a Cache, a Camp, a Crossroads, a Page
and the Mist. Each is a bold game item standing on a small glowing diamond plinth in the colour of its kind, drawn in the same
look as the icons of the achievements (`emblem-prompts.md`): a violet wisp of shadow flame, a crimson obelisk cracked with red
light, a gold chest with light at its seam, a green tent by a campfire, a cyan trail that forks in two, a blue open page with a
quill and a lavender swirl of fog. The map still tells a fight from a quiet place by the shape of its node. The app shows them as
`../assets/pl-<kind>.webp` (256 x 256 with transparency, 6 to 9 KB each), on the map, in the Key, on the place's page and on
Today; `45-road.css` sets each kind's picture (`--tok`) next to its colour (`--kc`).

Made on 4 Dec 2026 for the owner's words "the road icons i didnt like same as the achievemnts go hissggield use credits and guve
me good samples that would fit the app". The waystone tokens before them are described in this file's history. All seven were
drawn together in one picture, in three looks and two takes each, and shown on the real map; he picked C, bold items (11:21 PM
Istanbul), and this is its second take, the one he saw on the map.

Model `gpt_image_2_6`, quality high, 2k, 4:3, see-through background, 2 credits for the sheet. Job
`51d809bb-c322-4348-a02d-c15af00a82d2`. Each place was cut out by its own shape (every pixel belongs to the nearest icon), all
seven at one scale with the largest at 94 % of the square, made 256 px with Lanczos, the faintest edge of the transparency
(below 10 of 255) cleared, and saved as WebP at quality 86. Left to right and top to bottom on the sheet: Shadow, Long Shadow,
Cache, Camp, Crossroads, Page, Mist. The prompt describes the objects and their light only: no person, face, figure or eyes, no
letters, runes or marks, and no artist, show, game, app or person is named.

> A sheet of seven map location icons for a mobile game, designed together as one matching family. Seven icons, four in the top row and three centred in the bottom row, left to right: 1) violet: a dark wisp of shadow flame; 2) crimson: a tall jagged obelisk crackling with red light; 3) gold: a closed treasure chest with light spilling from its seam; 4) green: a small tent beside a campfire; 5) cyan: a glowing trail that forks into two branches; 6) pale blue: an open page with a quill; 7) pale lavender: a soft swirl of fog. Each icon is the object itself as a chunky, stylised mobile game item: a few large simple shapes, a thick dark outline, cel shading with one crisp highlight, standing on a small glowing diamond-shaped plinth in the icon colour. All icons share the same drawing style, line weight, lighting and size: bold, simple shapes that read clearly at forty pixels on a phone, no fine engraving, no tiny ornaments. Each icon seen straight on and centred in its cell, evenly spaced with generous empty space between them, none touching. No faces, no eyes, no figures. No letters, numbers, runes, symbols of any faith, logos, labels or marks anywhere. Transparent background, no ground, no cast shadow.
