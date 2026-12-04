# League badges

The six leagues, lowest first: Rookie, Adept, Veteran, Elite, Master, Legend (renamed from Bronze to Ascendant on 4 Dec 2026,
the owner's pick; `D.OLD_LEAGUE` in `src/data.js` turns the old names in saves and friend codes into the new ones).

## The badges (since 4 Dec 2026)

Drawn by the app's owner himself with an image generator on his own account, and handed over as six finished pictures
(1024 square, see-through), one for each league. They are one family: the same dark glass hexagon with a thin double neon
line inside, in a frame of black faceted metal with lit inset planes that grows up the ladder, in a colour of its own:

| League | Colour | Frame |
| --- | --- | --- |
| Rookie | ice blue | a plain hexagonal rim, a small lit point at the top and the foot |
| Adept | jade green | one short lit tab on each side |
| Veteran | ultraviolet | a blade on each side, chevrons under it |
| Elite | sun orange | two blades a side |
| Master | rose | two longer blades a side |
| Legend | prism white | prism blades, a crown of crystals, rainbow light |

His pictures carried a letter in the hexagon. The letters are not used: a ladder of letters from E to S is what a crowd of
store apps already uses for the same kind of game (review finding LEGAL-22). The hexagon is covered by a plain dark glass plate
instead, and the app writes the division there (III, II, I) in the display type, lit in the league's colour (`.crest .dv` in
`src/css/00-base.css`). Legend has no divisions and carries a white four-pointed star.

`art/league-badges.py` makes the atlas from his six pictures: it finds each hexagon, lays the plate (and Legend's star), and
puts every badge at one shared scale with its hexagon on the centre of a square of 420, so the hexagons match in size and the
frames grow around them. The colour is in `src/lg.jpg`, the mask in `src/lg-a.jpg`, three by two squares, lowest first;
`process.py` writes `assets/lg-<league>.webp`. `crest()` in `src/ui/look.js` draws the badge and its division; a badge asked
to stand bare (the small ones in the ladder, the table and past seasons) shows the empty hexagon. Each league's colour on
screen (`.lg-*`, `.fr-*`) is the colour of its badge.

The six source pictures and his notes are kept with the project's own files, not in this repository.

## Before them

On 4 Dec 2026 the badges went through several rounds drawn with the Higgsfield connector (a hunter's crest with wing blades
for each division, then bolder and simpler badges in many shapes and colours, 142.25 credits in all). None of them reached the
app; their prompts and job ids are kept with the project's own files.
