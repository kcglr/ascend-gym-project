# The app icon

The hunter: a close-up of a young man's face, painted for this app, tired but set, one amber-gold eye locked on
something ahead of him in a band of warm light, the rest of the face in shadow on a near-black ground. It says
what the app is for in one look: someone who keeps going on the days it is hard.

`src/icon.png` is the picture, 1024 pixels square and filling the square. `icon-variants.py` makes from it, without
drawing anything new:

- `src/icon-dark.png`, which an iPhone shows in dark mode: the painting as it is, since it is already dark;
- `src/icon-tinted.png`, which an iPhone colours when its owner tints the icons: grey, with the iris lifted to near
  white (in plain grey the gold iris is darker than the lit skin) and the hair and the ground taken to black;
- `assets/mark.webp`, the logo inside the app: the eye and the band of light cut out of the painting, because the
  whole face at 32 points is a dark blur with a dot.

From 4 to 5 Dec 2026 the Today key wore a closer cut of the eye (`assets/key-eye.webp`, A-97). The owner found it did
not look good, and the key now carries today's step in gold (A-104, "A Step number"); the cut is gone.

`icons.js` scales them into the home-screen icons, the icons of the native app (light, dark and tinted) and the
launch pictures, where the glow around the icon is the gold of its band of light.

## How it was chosen

The owner asked on 4 Dec 2026 for an icon that belongs to the app as it is now. Seven rounds were painted. Objects,
painted scenes, minimal glass signs, the same signs in a cartoon style and glass with painted light were all
turned down: too detailed, too plain, or "horrible". He then described what he wanted himself: the face of a
hunter who is tired but devoted, willing to go through every hardship, with his eyes locked in, so that whoever
sees the eye reads the mind of someone locked onto a target. Eight faces were painted from that, he picked the one
with the band of light, asked for more faces in the same light, and picked this one, "P2 Tired kid".

## How it was made

Higgsfield connector, model `gpt_image_2_6`, 1:1, 1024 pixels, quality high, 1.25 credits a picture. The first
face (job `d53bf4b0-783d-4847-a684-767e9cf5f8bc`) was made from a prompt alone; this one was made with that picture
as a reference for the composition and the light, job `e6400f91-ee0a-4af7-9859-f8c7f01ac4ca`. The prompt:

> Use the reference image for composition, lighting and style only: an iPhone app icon, a dark square with one
> horizontal band of warm gold light across the eyes of an original anime character, a young adult hunter, tired
> but devoted, eyes locked onto a target. Paint a NEW face, different from the reference, as described below.
> Clean anime key-visual rendering, crisp large shapes, readable at small size, no text, no letters, no border, no
> frame, full-bleed square. Younger, softer jaw, messy dark ash-brown hair falling over the forehead, heavy tired
> lids and faint dark circles, glowing amber-gold iris, a stubborn set to the mouth.

The prompt names no work, character, studio or artist.

## What it was compared with

An original character in a common way of drawing: a brooding young fighter with untidy hair, a dark coat and a lit
eye is a type that many stories share, and a type is nobody's. Before it was kept it was compared by eye with
well-known characters of that type. The marks of the best known of them, black hair, eyes glowing in a cold colour,
an aura and floating interface windows, were left out on purpose; the warm band of light and the amber eye are
this picture's own, and it has no emblem, text, scar or accessory that points to any work. Later versions keep it
warm: no violet or blue glowing eyes, no aura. This is a comparison by eye, not a legal clearance.

## For the App Store

The store wants the icon as one square PNG of 1024 pixels without transparency: `src/icon.png` is that file. The
earlier icons (two chevrons of black glass on pearl, then of sunrise glass on cream and plum) and the scripts that
recoloured them are in this file's history.
