# The icons of the 50 achievements

Every achievement has an icon of its own: a legendary relic, an ancient crafted object in a blazing aura of its tier's
colour. kadir asked for icons on 3 Dec 2026 ("we need icons for each achievement too"), found the first two styles too
plain ("go more creative and anime styled"), picked guardian spirits, and the same evening asked for relics instead
("For the achievements can we do relic style as well"); shown both, he chose "Relics replace the spirits". They were
generated on 3 Dec 2026 with the Higgsfield connector: model `seedream_5_0_flash`, 1:1 at 2k (2048 x 2048), nine relics
on a sheet, 0.5 credits a sheet. Seven sheets are used (3.5 credits): six for the set and one of retakes. Each sheet is
saved at 1536 x 1536 in `src/re-<n>.jpg`. `process.py` finds the nine shapes of a sheet, cuts each relic out with a soft
edge and writes `a-<id>.webp` (320 x 320, see-through around the relic). The list of which cell holds which achievement
is `ICONS` in `process.py`; the build stops when an achievement has no icon.

The families: the tasks are weapons and armour that grow from a dagger to a legendary greatsword, the streak is fire held
in a vessel from a flint to a phoenix feather, the perfect days are crystal and polished silver, the days are keys, doors
and the compass, the levels are crowns and wings, and each habit, tool and fight has one relic. A relic's aura is in the
colour of its achievement's tier (silver white and pale lilac, electric blue and cyan, violet and magenta, gold and
amber); the fire of the streak keeps some of its own orange.

No prompt names a game, a show, an app, an artist or a person. Before these, the achievements had guardian spirits for
an evening (never in a build kadir had on his phone) and, before that, twenty small line icons inside a hexagon.

## What every prompt shares

> A contact sheet of nine separate game achievement emblems in a clean 3 by 3 grid on a pure black background. Each
> emblem is centred in its own cell with a wide black margin around it; no borders between cells, no dividing lines,
> no text, no letters, no numbers. Each emblem is one legendary relic drawn as a modern Japanese anime illustration:
> an ancient, finely crafted object of worn metal, carved wood, leather, glass or crystal, with small details such as
> plain engraved bands, rivets, wrapped grips and one glowing gem, battle-worn and precious. It floats seen from a
> dramatic low three-quarter angle, wrapped in a blazing aura of energy with a few speed lines and sparks, white-hot
> highlights, clean sharp linework, bold cel shading in two tones. Chunky, simple silhouettes that stay readable at
> very small size. No runes, no symbols, no writing and no marks on any surface. Each emblem has a single colour
> scheme of its own, given below, for its aura and its glow, with white highlights and deep shadows. The same scale
> and line weight for all nine, like one matching set. The nine emblems, left to right, top to bottom: (nine relics,
> each followed by "in" and the colours of its tier).

## The relics

| File | Achievement | Tier | The relic | Sheet, cell |
| --- | --- | --- | --- | --- |
| `a-first` | First Light | Common | An old brass lantern whose wick has just caught, a tiny sun of a flame waking inside its glass | `re-1`, 1 |
| `a-t10` | Ten Down | Common | A short iron dagger with a leather-wrapped grip and one small gem in its pommel | `re-1`, 2 |
| `a-t25` | Finding Rhythm | Common | A small round war drum with two crossed drumsticks resting on its skin | `re-1`, 3 |
| `a-t50` | Half a Hundred | Rare | A longsword drawn halfway out of its scabbard, the drawn half of the blade blazing with light | `re-1`, 4 |
| `a-t100` | Centurion | Rare | A crested war helmet in three-quarter view, its plume streaming like fire | `re-1`, 5 |
| `a-t200` | Two Hundred Strong | Epic | A tall tower shield of riveted plate steel, battle-scarred, one gem at its centre and no emblem on it | `re-1`, 6 |
| `a-t300` | Relentless | Epic | A heavy battle axe with one wide crescent blade and a leather-wrapped haft, sparks streaming from its edge | `re-7`, 1 |
| `a-t400` | The Long Road | Mythic | A legendary greatsword planted point-down in a rock, a long winding road behind it | `re-1`, 8 |
| `a-s3` | Spark | Common | A flint and steel striking three big sparks that burst into a small fierce flame | `re-1`, 9 |
| `a-s7` | Iron Week | Common | A blacksmith's anvil with a glowing hot iron ingot resting on it | `re-2`, 1 |
| `a-s14` | Fortnight Fire | Rare | A bronze brazier on three clawed legs holding a tall steady flame | `re-2`, 2 |
| `a-s21` | Twenty-One | Rare | A raised torch with an ornate gilded handle and a large flame | `re-2`, 3 |
| `a-s33` | Halfway Blaze | Epic | An iron lantern with a comet of fire circling it | `re-2`, 4 |
| `a-s50` | Unbroken Fifty | Epic | A closed ring of heavy chain links glowing white-hot, a small flame burning at its centre | `re-2`, 5 |
| `a-s66` | Sixty-Six | Mythic | A single long phoenix feather made of living flame | `re-2`, 6 |
| `a-p1` | Clean Sweep | Common | A ceremonial broom with a carved silver handle and bristles of light, sweeping a crescent of wind | `re-2`, 7 |
| `a-p3` | Hat Trick | Common | Three small crystal orbs stacked in a little pyramid on a silver stand | `re-2`, 8 |
| `a-p7` | Spotless Week | Rare | A polished silver hand mirror without a single crack, a bright star reflected in its glass | `re-2`, 9 |
| `a-p14` | No Loose Ends | Epic | An intricate endless knot of glowing silver cord, closed on itself with no loose end | `re-3`, 1 |
| `a-p30` | Immaculate | Mythic | A flawless faceted diamond on a small golden stand, rays of light bursting from it | `re-3`, 2 |
| `a-d7` | The Initiation | Common | An old iron key turning in a small arched door of light | `re-3`, 3 |
| `a-d14` | Two Weeks In | Common | A small clay pot bound with a silver band, a sapling of light with two leaves growing from it | `re-3`, 4 |
| `a-d33` | The Turning Point | Rare | An ornate hourglass caught at the instant it is flipped over, its sand hanging in mid-air | `re-3`, 5 |
| `a-d50` | Deep Water | Epic | A ship's anchor of dark iron wrapped in glowing kelp, bubbles rising around it | `re-3`, 6 |
| `a-d66` | New Baseline | Mythic | A golden compass without any letters, its needle pointing at a small rising sun above it | `re-3`, 7 |
| `a-l5` | Warming Up | Common | A thin circlet of hammered silver with one tiny gem | `re-3`, 8 |
| `a-l10` | Double Digits | Rare | A silver amulet on a chain with two small spread wings | `re-3`, 9 |
| `a-l20` | Seasoned | Epic | A heavy ornate crown of dark metal set with glowing gems | `re-4`, 1 |
| `a-l30` | Ascendant | Mythic | A radiant golden crown with great wings spreading from its sides and a small star above it | `re-4`, 2 |
| `a-hwake` | Dawn Patrol | Rare | A brass hand bell with a plain face, ringing so hard it leaps into the air | `re-4`, 3 |
| `a-hwater` | Well Watered | Rare | An ornate flask of blue glass with a silver stopper, water swirling inside it | `re-4`, 4 |
| `a-hrun` | Road Worn | Rare | A single worn leather boot with small wings of wind at its heel, no marks or stripes on it | `re-4`, 5 |
| `a-hpush` | Floor Work | Rare | A pair of riveted iron gauntlets clenched into fists | `re-4`, 6 |
| `a-hmed` | Still Water | Rare | A single water drop hanging above a small bronze bowl, one wide ripple ring of light spreading round it | `re-4`, 7 |
| `a-hread` | Page Turner | Rare | An ancient tome bound in leather and brass lying open, its blank pages glowing, a ribbon bookmark trailing | `re-4`, 8 |
| `a-hscreen` | Signal Lost | Rare | A crystal ball on a bronze stand gone dark, one thin wisp of smoke rising from it | `re-4`, 9 |
| `a-hcold` | Cold Blooded | Epic | A dagger of clear blue ice, frost crystals growing along its blade | `re-5`, 1 |
| `a-hsleep` | Lights Out | Rare | An ornate candle lantern just snuffed out, its wisp of smoke curling into a small crescent moon | `re-5`, 2 |
| `a-j1` | Dear Diary | Common | A small closed diary with a brass clasp and a blank leather cover | `re-5`, 3 |
| `a-j7` | On the Record | Rare | A rolled scroll tied with a cord and closed with a round blank wax seal | `re-5`, 4 |
| `a-j30` | The Chronicler | Epic | An ornate inkwell with a tall quill standing in it, the ink glowing | `re-5`, 5 |
| `a-m7` | Weather Report | Common | A small glass snow globe on a silver stand, inside it a tiny sun on one side and a tiny rain cloud with three drops on the other, no map and no land | `re-7`, 8 |
| `a-f1` | Tunnel Vision | Common | A brass telescope extended to its full length | `re-5`, 7 |
| `a-f10` | Deep Diver | Rare | An old round brass diving helmet with one glowing porthole | `re-5`, 8 |
| `a-c1` | First Breath | Common | A glass bell jar holding one glowing butterfly with open wings | `re-5`, 9 |
| `a-w1` | Logged and Loaded | Common | A heavy iron kettlebell with a plain handle, a puff of chalk dust around it | `re-6`, 1 |
| `a-b1` | Five Ideas | Common | A small closed book with five glowing gems set in its cover | `re-6`, 2 |
| `a-k1` | First Blood | Common | A short sword pointing straight up, a single slash of light trailing from its tip | `re-6`, 3 |
| `a-kb` | Giant Slayer | Epic | A short sword driven down through a large cracked crown | `re-7`, 5 |
| `a-q5` | Collector | Rare | A fan of five glowing blank cards held by an ornate silver clip, one flying out with a trail of light | `re-7`, 6 |

## The sheets

| Sheet | Job | What it is |
| --- | --- | --- |
| `re-1` | `cbfb1f68-574a-404a-a735-a53c08af5b79` | First Light and the tasks, the first of the streak |
| `re-2` | `d6db87eb-ac0e-4bee-b774-493cd63e3fc4` | The streak and the first perfect days |
| `re-3` | `b1e44798-7d74-4048-bb25-5c300c9c3248` | Perfect days, days, the first levels |
| `re-4` | `60818bac-e41e-40c2-941f-9d1d97e38c18` | Levels and habits |
| `re-5` | `da94778a-ad25-4f1e-b5af-5171df6fa3cb` | Habits, the journal, mood, tools |
| `re-6` | `e28950c1-f657-4c1c-bb0a-c92f36befae0` | The workout, the book, the fights, the cards, and second takes of four; three of its nine are used |
| `re-7` | `5d7660d1-adb7-4659-9bb2-561d566d5562` | Retakes: the axe in place of the hammer, the fights and the cards again, the key, the snow globe and the crystal ball; four of its nine are used |

## Not used, and why

- `re-1`, cell 7 (a war hammer with lightning for Relentless): at small size it read too close to an existing design,
  so Relentless is a battle axe from `re-7`.
- `re-5`, cell 6 (a world globe for Weather Report): it showed the continents; the snow globe on `re-7` has no map.
- `re-6`, cells 4 to 6 (the fights and the cards): they came back without their aura, and a hand held the cards;
  painted again on `re-7`. Cells 6 to 9 are second takes of First Light, Signal Lost, Weather Report and No Loose
  Ends; the first takes stayed (they have their aura, and the crystal ball of Signal Lost is dark as asked).
- `re-7`, cells 2 to 4, 7 and 9: second takes that lost to the brighter first ones (the kettlebell, the book and the
  sword of `re-6`, the lit door of `re-3`, the dark crystal ball of `re-4`).

The guardian spirits (seven sheets, 3.5 credits) are kept in the project's own files, outside this repository, and are
not in the app. Sample sheets in four other styles (glass objects, ink and seal, key-art medallions, legendary objects)
were shown to kadir and are not in the app either.

## What every icon was checked for

Each sheet was looked at in full size before a relic was cut, and all 50 again on the Achievements screen at the size of
a tile, earned and locked. An icon was to be dropped for: letters, numerals, runes or a mark anywhere (the book, the
diary, the scroll and the cards are blank, the compass has no letters); an object that could be taken for a famous
object of an existing work or for a company's mark at small size (the hammer above); a real person; a faith's symbol.
The list of look-alikes is kept outside this repository.
