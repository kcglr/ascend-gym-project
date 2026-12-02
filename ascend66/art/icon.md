# The app icon

Two chevrons of sunrise glass, gold flowing into coral and lilac, on a warm cream tile, with a dark version on a
deep plum tile that an iPhone shows in dark mode. `src/icon.png` is the light picture and `src/icon-dark.png` the
dark one, 1024 pixels square and filling the square; `icons.js` scales them into the home-screen icons and the
launch pictures, and the logo inside the app (`assets/mark.webp`) is the dark one, because the app is dark.

## How it was made

1. **Reading first.** Apple's guidance on app icons and several studies of icon design agree on a few points:
   one idea and one object that still reads at 60 pixels, depth from a few large shapes with light on them, a
   plain or gradient background, two or three colours with strong contrast, no words and no thin lines.
2. **The object.** The mark of the app is two upward chevrons. The first icon (1 Dec 2026) was black glass on a
   pearl tile. When the app moved to its Dawn colours on 2 Dec 2026, six new drafts were drawn in those colours and
   the owner picked this one, "sunrise glass". Higgsfield connector, model `gpt_image_2_6`, 1:1, 1024 pixels,
   quality high, 1.25 credits, job `efe3715a-032d-4c1b-a539-91c85c9d402b`.
3. **The dark version.** He asked to see it dark too, "like dark mode, light mode". `icon-dark.py` lifts the glass
   out of the light picture and sets it on the plum of the app with a warm glow under it: the same object, no new
   drawing.

## The prompt

> A square app icon artwork filling the whole canvas edge to edge: no rounded corners, no frame, no border, no
> phone, no mockup, no text, no letters, no numbers, no watermark. Exactly one object, centred, about 55 percent
> of the canvas wide, with generous empty space around it. Style: a premium modern mobile app icon in soft 3D,
> like a small sculpted object photographed in a studio; a few large simple shapes with crisp clean edges and
> softly rounded bevels; smooth material; one soft key light from the upper left, a clean specular highlight
> along the top edges, a gentle soft shadow below. Only two or three colours. No fine detail, no thin lines, no
> texture, no sparks, no particles, no smoke, no ornaments. Perfectly symmetrical left to right. It must stay
> readable when shrunk to 60 pixels. The object: two identical thick upward-pointing chevrons stacked one above
> the other, like a double rank-up arrow, made of glossy candy-like glass in a sunrise gradient, warm gold on the
> upper chevron flowing into coral and soft lilac on the lower chevron. Background: a smooth warm cream gradient,
> light ivory at the top and pale peach at the bottom, with no pattern at all.

The prompt names no app, no brand and no artist. The first icon's prompt and job (`c94eb7d8-810f-4fc9-af2f-f2faabe056c0`,
black glass, recoloured to pearl by `icon-colour.py`) are in this file's history.

## What it was compared with

Two stacked chevrons pointing up are a common sign: every icon library has one, armies use it for rank, and
several companies use chevrons in their marks (a car maker's badge of two flat chevrons in outline, a running
app's two white peaks of unequal size on orange, an oil company's two chevrons pointing down in blue and red).
None of them is sunrise glass on cream or plum, and none belongs to a habit or fitness app with this shape. The
sign itself is not something this app can own, and the same holds for everyone else: what is ours is the way
it is drawn. This is a comparison by eye and by search, not a legal clearance.

## For the App Store

The store wants the icon as one square PNG of 1024 pixels without transparency: `src/icon.png` is that file.
For the native app, Apple's Icon Composer prefers layers without light baked in. That is a later step.
