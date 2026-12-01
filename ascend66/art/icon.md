# The app icon

Two chevrons of black glass on a pearl tile. `src/icon.png` is the picture, 1024 pixels square, filling the
square; `icons.js` scales it into the home-screen icons and sets it on the launch pictures.

## How it was made

1. **Reading first.** Apple's guidance on app icons and several studies of icon design agree on a few points:
   one idea and one object that still reads at 60 pixels, depth from a few large shapes with light on them, a
   plain or gradient background, two or three colours with strong contrast, no words and no thin lines.
2. **The object.** The mark of the app was already two upward chevrons, drawn flat in code. The picture keeps
   that mark and gives it depth and light. It was generated on 1 Dec 2026 with the Higgsfield connector: model
   `gpt_image_2_6`, 1:1, 1024 pixels, quality high, 1.25 credits, job `c94eb7d8-810f-4fc9-af2f-f2faabe056c0`.
3. **The colour.** The picture came with a gold tile. `icon-colour.py` turned the tile to pearl without touching
   shape, depth or light: it works in OKLCH and moves only hue and colourfulness, so the black glass and its
   highlights stay as they were.

## The prompt

> A square app icon artwork filling the whole canvas edge to edge: no rounded corners, no frame, no border, no
> phone, no mockup, no text, no letters, no numbers, no watermark. Exactly one object, centred, about 55 percent
> of the canvas wide, with generous empty space around it. Style: a premium modern mobile app icon in soft 3D,
> like a small sculpted object photographed in a studio; a few large simple shapes with crisp clean edges and
> softly rounded bevels; smooth material; one soft key light from the upper left, a clean specular highlight
> along the top edges, a gentle soft shadow below. Only two or three colours. No fine detail, no thin lines, no
> texture, no sparks, no particles, no smoke, no lightning, no ornaments. Perfectly symmetrical left to right.
> It must stay readable when shrunk to 60 pixels. The object: two identical thick upward-pointing chevrons
> stacked one above the other, like a double rank-up arrow, made of glossy black obsidian glass with a warm
> reflection on the top faces, casting a soft amber shadow onto the background. Background: a smooth sunny gold
> gradient, light yellow-gold at the top and deeper amber-gold at the bottom, with no pattern at all.

The prompt names no app, no brand and no artist.

## What it was compared with

Two stacked chevrons pointing up are a common sign: every icon library has one, armies use it for rank, and
several companies use chevrons in their marks (a car maker's badge of two flat chevrons in outline, a running
app's two white peaks of unequal size on orange, an oil company's two chevrons pointing down in blue and red).
None of them is black glass on a pearl tile, and none belongs to a habit or fitness app with this shape. The
sign itself is not something this app can own, and the same holds for everyone else: what is ours is the way
it is drawn. This is a comparison by eye and by search, not a legal clearance.

## For the App Store

The store wants the icon as one square PNG of 1024 pixels without transparency: `src/icon.png` is that file.
For the native app, Apple's Icon Composer prefers layers without light baked in. That is a later step.
