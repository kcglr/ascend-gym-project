# The places of the road

Seven waystone tokens, one for each kind of place on a Character Mode map: a Shadow, a Long Shadow, a Cache, a Camp, a
Crossroads, a Page and the Mist. Each is a token of black obsidian with a rim of dark steel, its subject carved on its face
and lit from within, veined in the colour of its kind. A fight (Shadow, Long Shadow) is round; a quiet place is a square stood
on one corner, a diamond, which is also how the map tells them apart. The app shows them as `../assets/pl-<kind>.webp`
(256 x 256 with transparency, about 14 KB each), on the map, in the Key, on the place's page and on Today; `45-road.css`
sets each kind's picture (`--tok`) next to its colour (`--kc`).

Made on 4 Dec 2026 for the owner's ask "the road icons also needs to be re-done with higgsfield". Two looks were painted for
all seven places and shown on the real map; he picked the tokens ("B Waystone tokens", 4:52 PM Istanbul) after a second
round of four other looks ("first batch was better use one of them but the road lines should also match the design"). The
ways between the places were restyled to match: each is cut in stone with a rim, and a vein of light in the colour of the
place it leads to runs along it (`45-road.css`, `.stone`).

Model `gpt_image_2_6`, quality high, 1k, 1:1, transparent background, 1.25 credits each. The 1024 px pictures were made
smaller with Lanczos to 256 px, the faintest edge of their transparency (below 10 of 255) cleared, and saved as WebP at
quality 86. Every prompt describes the object and its light only: no person, face, figure or eyes, no letters, runes or
marks, and no artist, show, game, app or person is named. The words left out are listed in each prompt's "Without".

## Shadow (`pl-shadow.webp`)

Job `9ebb941c-abb7-4159-933a-6bf152c9498f`.

> A single painted game token seen straight on: a round disc of polished black obsidian with a thick bevelled rim of dark steel. On its face, a faceless wisp of living black smoke shaped like a drop, round at the bottom and drawn up to a soft curling point at the top, its edges fraying into thin curls of mist is carved in raised relief and lit from within by violet light, and thin veins of violet light run through the stone toward the rim. The carving fills two thirds of the face and reads at a very small size. Crisp dark fantasy game illustration in an anime style, clean edges, cel-shaded forms. A flat front view with a perfectly symmetric outline. Without: letters, numbers, runes, symbols, logos or marks; question marks; any person, figure, face or eyes; skulls or horns; weapons; chests, coins or bags; open fire; screens, panels or windows; portals or swirls; maps, paper charts or compasses; card suits or dice; no face, no eyes, no mouth, no horns, no skull, no hands or claws, no figure or body, nothing rising from the ground. Transparent background outside the token, no ground, no cast shadow.

## Long Shadow (`pl-long.webp`)

Job `e6110388-2e49-4198-83cb-890742f07fa4`.

> A single painted game token seen straight on: a round disc of polished black obsidian with a thick bevelled rim of dark steel. On its face, a lone standing stone, a tall rough slab of dark rock on a bare rise, casting one very long dark shadow across ground lit red from one side is carved in raised relief and lit from within by crimson red light, and thin veins of crimson red light run through the stone toward the rim. The carving fills two thirds of the face and reads at a very small size. Crisp dark fantasy game illustration in an anime style, clean edges, cel-shaded forms. A flat front view with a perfectly symmetric outline. Without: letters, numbers, runes, symbols, logos or marks; question marks; any person, figure, face or eyes; skulls or horns; weapons; chests, coins or bags; open fire; screens, panels or windows; portals or swirls; maps, paper charts or compasses; card suits or dice; no horns, no helmet, no crown, no skull, no face, no eyes, no flames. Transparent background outside the token, no ground, no cast shadow.

## Cache (`pl-cache.webp`)

Job `d9de6258-cd47-4c9d-9bf5-b5eaa0364024`.

> A single painted game token seen straight on: a square tile stood on one corner, like a diamond, of polished black obsidian with a thick bevelled rim of dark steel. On its face, a slim dark card case of leather and steel, half open, with one blank card rising out of it in warm gold light is carved in raised relief and lit from within by warm gold light, and thin veins of warm gold light run through the stone toward the rim. The carving fills two thirds of the face and reads at a very small size. Crisp dark fantasy game illustration in an anime style, clean edges, cel-shaded forms. A flat front view with a perfectly symmetric outline. Without: letters, numbers, runes, symbols, logos or marks; question marks; any person, figure, face or eyes; skulls or horns; weapons; chests, coins or bags; open fire; screens, panels or windows; portals or swirls; maps, paper charts or compasses; card suits or dice; no chest, no box lid, no lock, no keyhole, no coins, no gems, no bag, no rays bursting out; the card is blank on both sides. Transparent background outside the token, no ground, no cast shadow.

## Camp (`pl-camp.webp`)

Job `02d5a5b1-170c-4daa-9f45-2741df94c0cc`.

> A single painted game token seen straight on: a square tile stood on one corner, like a diamond, of polished black obsidian with a thick bevelled rim of dark steel. On its face, a rolled bedroll of dark canvas tied with two loops of cord is carved in raised relief and lit from within by emerald green light, and thin veins of emerald green light run through the stone toward the rim. The carving fills two thirds of the face and reads at a very small size. Crisp dark fantasy game illustration in an anime style, clean edges, cel-shaded forms. A flat front view with a perfectly symmetric outline. Without: letters, numbers, runes, symbols, logos or marks; question marks; any person, figure, face or eyes; skulls or horns; weapons; chests, coins or bags; open fire; screens, panels or windows; portals or swirls; maps, paper charts or compasses; card suits or dice; no fire, no flames, no logs, no embers, no smoke, no sword. Transparent background outside the token, no ground, no cast shadow.

## Crossroads (`pl-cross.webp`)

Job `ec99480c-853f-444c-94cf-24a38d3afe42`.

> A single painted game token seen straight on: a square tile stood on one corner, like a diamond, of polished black obsidian with a thick bevelled rim of dark steel. On its face, a weathered wooden signpost with two blank arms pointing apart, one up to the left and one up to the right is carved in raised relief and lit from within by bright cyan light, and thin veins of bright cyan light run through the stone toward the rim. The carving fills two thirds of the face and reads at a very small size. Crisp dark fantasy game illustration in an anime style, clean edges, cel-shaded forms. A flat front view with a perfectly symmetric outline. Without: letters, numbers, runes, symbols, logos or marks; question marks; any person, figure, face or eyes; skulls or horns; weapons; chests, coins or bags; open fire; screens, panels or windows; portals or swirls; maps, paper charts or compasses; card suits or dice; no question mark, no dice, no coin, no cards, no compass, no letters or marks on the signs, no figure. Transparent background outside the token, no ground, no cast shadow.

## Page (`pl-page.webp`)

Job `bd5e2071-27ad-416f-b880-31cf83cf6520`.

> A single painted game token seen straight on: a square tile stood on one corner, like a diamond, of polished black obsidian with a thick bevelled rim of dark steel. On its face, one loose sheet of warm cream paper curling at one corner, blank, with a dark quill laid across it, a soft blue-white light only at its edges is carved in raised relief and lit from within by pale sky blue light, and thin veins of pale sky blue light run through the stone toward the rim. The carving fills two thirds of the face and reads at a very small size. Crisp dark fantasy game illustration in an anime style, clean edges, cel-shaded forms. A flat front view with a perfectly symmetric outline. Without: letters, numbers, runes, symbols, logos or marks; question marks; any person, figure, face or eyes; skulls or horns; weapons; chests, coins or bags; open fire; screens, panels or windows; portals or swirls; maps, paper charts or compasses; card suits or dice; real paper, not a screen; no glowing panel, no window, no frame, no writing, no runes, no symbols; the paper stays warm cream and the blue is only at its edges. Transparent background outside the token, no ground, no cast shadow.

## Mist (`pl-mist.webp`)

Job `c6302844-969b-4a4e-a32a-62940ea2a0fb`.

> A single painted game token seen straight on: a square tile stood on one corner, like a diamond, of polished black obsidian with a thick bevelled rim of dark steel. On its face, a low bank of layered mist drifting sideways in flat soft bands, a faint warm light glowing behind it is carved in raised relief and lit from within by pale lavender light, and thin veins of pale lavender light run through the stone toward the rim. The carving fills two thirds of the face and reads at a very small size. Crisp dark fantasy game illustration in an anime style, clean edges, cel-shaded forms. A flat front view with a perfectly symmetric outline. Without: letters, numbers, runes, symbols, logos or marks; question marks; any person, figure, face or eyes; skulls or horns; weapons; chests, coins or bags; open fire; screens, panels or windows; portals or swirls; maps, paper charts or compasses; card suits or dice; the mist lies in flat layers; no spiral, no swirl, no ring, no portal, no door, no eye, no question mark, no shape hidden in it. Transparent background outside the token, no ground, no cast shadow.
