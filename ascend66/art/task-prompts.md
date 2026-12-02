# The task paintings

Twenty-nine paintings, one for every habit (`t-<habit>`) and eight more a player can pick for a task of their own
(`t-x-<name>`). Generated on 2 Dec 2026 with the Higgsfield connector: model `gpt_image_2_6`, quality high, 2k, 16:9,
2 credits each. Two drafts were made of every scene and the better one kept; the cold shower was drawn a third and fourth
time because the first drafts dressed him in his jacket under the water. The kept pictures were scaled to 1280 x 720 and
saved in `src/`; `process.py` writes the WebP the app shows.

The style follows three of the app's own paintings, passed to the model as references: the card picture `card-str`
(job `3058d0b7-587a-4019-b89d-01229f72e349`), the card picture `card-foc` (job `0bcc2a3c-b828-4ce8-86ad-da3d6c1c1dd2`) and a
first squats painting made to compare models the same day (job `9b25f08f-9009-4dc1-b9a8-32cbb1dcb475`). No prompt names a
game, a show, an app or an artist, and the character is described, never named.

Every painting shares one frame, so any of them can sit on any task's card: the subject just right of centre, the left
side and the bottom third dark and quiet. Their mean brightness is between 0.18 and 0.32 (the older scenes ranged from
0.15 to 0.43), so no card glares and none disappears.

## What every prompt shares

> Paint a new picture in exactly the hand-painted anime style of the reference images: the same clean linework, simple cel shading, soft gradients, fine film grain, muted colours and the same young man (messy black hair, sharp narrow eyes, black hooded jacket with thin pearl-white trim). Not glossy, not over-rendered, no glowing effects: a quiet slice-of-life film still. Scene: (the scene, below) Low camera angle, one soft light source, a thin pearl-white rim light, deep indigo shadows, soft haze in the air. Palette: night indigo, deep blue and periwinkle, the light a soft pearl white with a faint lavender and pink sheen, no orange. The subject sits right of centre; the left side and the bottom third of the picture are dark and quiet. No text, no brand marks, no logos, no watermark.

## The scenes

| File | Scene | Job |
| --- | --- | --- |
| `t-wake` | He sits up on the edge of his bed just before dawn, feet on the cold floor, stretching one arm, the window behind him pale blue with the first light over the rooftops, a small alarm clock on the sill. | `ad4c7852-3a16-4dcb-9900-90ab0f7c46b7` |
| `t-water` | Close-up of his hand pouring water from a clear glass bottle into a tall glass on a kitchen counter at blue hour, a few droplets catching the light, a window with city lights soft and out of focus behind. | `b3773ab6-377d-4bc7-8163-a3de0d00c660` |
| `t-run` | He runs along an empty seaside road at dawn, seen from the side and a little behind, the sea flat and pale, the sky turning from deep blue to pearl at the horizon, his breath visible in the cool air. | `3a4463bd-1a14-4867-bdb1-17c4a6711541` |
| `t-pushups` | He does push-ups on a concrete rooftop at blue hour, seen from the front at ground level: shoulders and face close, palms flat, eyes steady, a water tower and antennas in silhouette against a pale moonlit sky. | `cf28ebb6-06bb-435a-94fd-9c7bedf7da27` |
| `t-meditate` | He sits cross-legged on a wooden floor in front of an open sliding door at night, back to the viewer, hands resting on his knees, a quiet garden and a pale moon outside, a thin line of incense smoke rising. | `127158bb-3dd0-4440-a7de-8436aedb08fd` |
| `t-read` | He reads a paperback in a worn armchair by a tall window at night, one leg folded under him, a small lamp with a pearl-white glow beside him, rain softly on the glass. | `fe763b9d-460d-445b-8e4f-a7d7afd43c2d` |
| `t-screen` | His phone lies face down on a low table in the foreground, out of focus; behind it he leans on a window frame looking out at the city at dusk, calm, hands empty. | `64d7f8ca-5f7c-4ba7-a534-71508c3a8eb2` |
| `t-cold` | He stands under a cold shower in a tiled bathroom, seen from behind, from the shoulders up: bare shoulders and upper back, no jacket and no clothing in the picture, wet hair flattened, head bowed as the water falls on his neck and shoulders, cool blue light from a small high window, a little steam. (The figure line leaves out the jacket for this one.) | `ebc07a01-3f22-48bb-8d8e-0e619525d70e` |
| `t-sleep` | He reaches to switch off the small bedside lamp of his room at night, already under the blanket, moonlight through the curtains, the city asleep outside. | `99679428-fa59-4e43-8d3b-98f752c8be1a` |
| `t-journal` | He writes by hand in a small notebook at a wooden desk late at night, pen in hand, a cup of tea steaming, a desk lamp with a pearl-white glow, a dark window with a few lit windows across the street. | `d79ff97d-1a68-4539-9892-db5ac6bb392c` |
| `t-deepwork` | He works at a desk with a laptop and closed headphones on, fully absorbed, a single desk lamp and the cold glow of the screen on his face, a sticky note and a timer on the desk, the city at night through the window. | `d37d8ff5-9441-4d54-a5be-c1f9ff87fca1` |
| `t-walk` | He walks alone down a quiet residential street at dusk with his hands in his pockets, seen from behind and from low down, street lamps just coming on, power lines and small houses against a lavender sky. | `c77ae3e8-8d49-4e0c-a56d-d22166c09e1c` |
| `t-workout` | He trains alone in a small empty gym at night, lowering a barbell in a slow row, one hanging light above, chalk dust in the air, rows of plates in shadow. | `b64bd2a7-3d80-4da6-88c5-b0746ac68629` |
| `t-situps` | He does sit-ups on a mat on a small apartment balcony at night, knees bent, feet hooked under a railing, mid-rise and looking ahead, laundry and a potted plant in silhouette, the moon above the buildings. | `36c07c9f-5764-46e4-a728-1bbcf25708b5` |
| `t-squats` | He wears black training shorts and his hooded jacket and sinks into a deep bodyweight squat with his arms held straight out in front, on an empty riverside path at blue hour, a pale moon low over the water behind him and a long bridge with a few city lights far away. | `9b25f08f-9009-4dc1-b9a8-32cbb1dcb475` |
| `t-stretch` | He stretches one leg on the rail of a footbridge in an early morning mist, reaching toward his foot, a quiet park and trees below fading into blue fog. | `03393e98-a12c-4ef1-ad4b-c2f31c911e25` |
| `t-protein` | He cooks a simple high-protein dinner in a small kitchen at night: sliced grilled chicken, rice and greens in a bowl beside a pan, steam rising, a small window with city lights. | `1d6bfe72-db38-4a71-81d0-ac482faeb83f` |
| `t-nosugar` | At a quiet corner shop at night he puts a box of pastries back on the shelf and holds a fresh apple instead, the shelves softly lit, the street dark outside the glass door. | `3ca9bbc9-82a0-4c83-bfd9-04ced502a403` |
| `t-study` | He studies at a long table in a nearly empty library at night, open textbooks and handwritten notes spread out, chin on his hand, tall dark shelves behind, a row of green-shaded reading lamps. | `c1e7e188-0dd4-44b3-908e-d2c77594a811` |
| `t-bed` | He pulls the blanket of his bed smooth and straight in the morning, a neatly folded hoodie on the pillow, soft pale light through thin curtains, a plant on the windowsill. | `bf8a7748-e645-4147-8196-41456f7c6088` |
| `t-phonebed` | He lays his phone face down in a small wooden tray on a shelf across the room before bed, his back half turned, a book waiting on the pillow behind him, the room lit by one small lamp and the moon. | `8aede824-f8fc-45a5-a6c5-f4f8e45b6dc9` |
| `t-x-cycle` | He rides a bicycle across a long bridge at dawn, standing on the pedals, the river below and the city skyline in pale blue mist. | `e6f93b35-a1b9-4cbd-a9c6-ad30f818924d` |
| `t-x-swim` | He swims freestyle alone in an indoor pool at night, seen from the pool's edge at water level, the lane rope in front, ripples of pale light on the tiles. | `acc53159-fddc-4fe3-9d70-82102bbd0842` |
| `t-x-cook` | He chops vegetables on a wooden board in his small kitchen at night, a pot simmering, a recipe notebook open beside him. | `2537b994-8b8c-446b-ba3e-1ee64a7b34f2` |
| `t-x-music` | He sits on the floor by a window at night playing an acoustic guitar, eyes closed, the city lights outside soft and out of focus. | `21bc676f-b740-4e3d-82bd-4ef56b1ab263` |
| `t-x-plants` | He waters a row of small potted plants on his balcony at dusk with a little watering can, the buildings across the street with a few lit windows. | `e5e1543e-0ccf-4cbd-9e54-7b5a048ef10e` |
| `t-x-sketch` | He sketches in a notebook on a park bench at dawn, pencil in hand, a lamp post and bare trees in pale mist behind him. | `6a17c309-a2e2-4bb9-ac66-cbfa25420dfd` |
| `t-x-rope` | He skips rope under a single street lamp in an empty basketball court at night, the rope a blur, his shadow long on the ground. | `d5950a89-9d2b-41d0-b939-8c9c3c9e310f` |
| `t-x-learn` | He studies a small deck of flash cards on a nearly empty night train, standing and holding the strap, the city lights streaming past the window. | `c9258b50-c691-4b2e-81f7-ba78fd4940ba` |

The eight extras sit with a stat in the painting picker (`EXTRA_ART` in `src/data.js`): cooking and plants with
Discipline, sketching with Focus, learning on the go with Wisdom, cycling and swimming with Strength, skipping rope and
music with Confidence.
