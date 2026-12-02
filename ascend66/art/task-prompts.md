# The task paintings

Twenty-nine paintings, one for every habit (`t-<habit>`) and eight more a player can pick for a task of their own
(`t-x-<name>`). Generated on 2 Dec 2026 with the Higgsfield connector, by two models from the same prompt and references:
`gpt_image_2_6` (quality high, 2k, 16:9, 2 credits each) and `nano_banana_pro` (2k, 16:9, 2 credits each; the job record
names it `nano_banana_2`). Each model drew two drafts of every scene and the best of the four was kept, scene by scene:
19 from `nano_banana_pro`, 10 from `gpt_image_2_6`. The cold shower was drawn twice more by `gpt_image_2_6` because its
first drafts dressed him in his jacket under the water; for `nano_banana_pro` the cold-shower prompt said so from the start. The kept pictures were scaled to 1280 x 720 and
saved in `src/`; `process.py` writes the WebP the app shows.

The style follows three of the app's own paintings, passed to the model as references: the card picture `card-str`
(job `3058d0b7-587a-4019-b89d-01229f72e349`), the card picture `card-foc` (job `0bcc2a3c-b828-4ce8-86ad-da3d6c1c1dd2`) and a
first squats painting made to compare models the same day (job `9b25f08f-9009-4dc1-b9a8-32cbb1dcb475`). No prompt names a
game, a show, an app or an artist, and the character is described, never named.

Every painting shares one frame, so any of them can sit on any task's card: the subject just right of centre, the left
side and the bottom third dark and quiet. Their mean brightness is between 0.17 and 0.42,
within the range of the older scenes (0.15 to 0.43).

## What every prompt shares

> Paint a new picture in exactly the hand-painted anime style of the reference images: the same clean linework, simple cel shading, soft gradients, fine film grain, muted colours and the same young man (messy black hair, sharp narrow eyes, black hooded jacket with thin pearl-white trim). Not glossy, not over-rendered, no glowing effects: a quiet slice-of-life film still. Scene: (the scene, below) Low camera angle, one soft light source, a thin pearl-white rim light, deep indigo shadows, soft haze in the air. Palette: night indigo, deep blue and periwinkle, the light a soft pearl white with a faint lavender and pink sheen, no orange. The subject sits right of centre; the left side and the bottom third of the picture are dark and quiet. No text, no brand marks, no logos, no watermark.

## The scenes

| File | Scene | Model | Job |
| --- | --- | --- | --- |
| `t-wake` | He sits up on the edge of his bed just before dawn, feet on the cold floor, stretching one arm, the window behind him pale blue with the first light over the rooftops, a small alarm clock on the sill. | `nano_banana_pro` | `01a9a5bc-cba9-4a63-b791-f6fdc532244e` |
| `t-water` | Close-up of his hand pouring water from a clear glass bottle into a tall glass on a kitchen counter at blue hour, a few droplets catching the light, a window with city lights soft and out of focus behind. | `gpt_image_2_6` | `b3773ab6-377d-4bc7-8163-a3de0d00c660` |
| `t-run` | He runs along an empty seaside road at dawn, seen from the side and a little behind, the sea flat and pale, the sky turning from deep blue to pearl at the horizon, his breath visible in the cool air. | `nano_banana_pro` | `464ed250-ef9e-4ca4-b944-270e60510dc2` |
| `t-pushups` | He does push-ups on a concrete rooftop at blue hour, seen from the front at ground level: shoulders and face close, palms flat, eyes steady, a water tower and antennas in silhouette against a pale moonlit sky. | `gpt_image_2_6` | `cf28ebb6-06bb-435a-94fd-9c7bedf7da27` |
| `t-meditate` | He sits cross-legged on a wooden floor in front of an open sliding door at night, back to the viewer, hands resting on his knees, a quiet garden and a pale moon outside, a thin line of incense smoke rising. | `gpt_image_2_6` | `127158bb-3dd0-4440-a7de-8436aedb08fd` |
| `t-read` | He reads a paperback in a worn armchair by a tall window at night, one leg folded under him, a small lamp with a pearl-white glow beside him, rain softly on the glass. | `nano_banana_pro` | `72dc2502-51cc-444e-a0d7-c3d6a11f175f` |
| `t-screen` | His phone lies face down on a low table in the foreground, out of focus; behind it he leans on a window frame looking out at the city at dusk, calm, hands empty. | `nano_banana_pro` | `6f93a8d5-7a7a-4e13-bf4c-41c2b225d7fb` |
| `t-cold` | He stands under a cold shower in a tiled bathroom, seen from behind, from the shoulders up: bare shoulders and upper back, no jacket and no clothing in the picture, wet hair flattened, head bowed as the water falls on his neck and shoulders, cool blue light from a small high window, a little steam. (The figure line leaves out the jacket for this one.) | `nano_banana_pro` | `60d7ecf5-3af1-4506-b8d7-eb00ed75019a` |
| `t-sleep` | He reaches to switch off the small bedside lamp of his room at night, already under the blanket, moonlight through the curtains, the city asleep outside. | `nano_banana_pro` | `ed2fe2f6-8adc-48ca-b6b7-60c4a1316203` |
| `t-journal` | He writes by hand in a small notebook at a wooden desk late at night, pen in hand, a cup of tea steaming, a desk lamp with a pearl-white glow, a dark window with a few lit windows across the street. | `nano_banana_pro` | `2c9e4007-07b5-4766-9e02-57eb6538d0d6` |
| `t-deepwork` | He works at a desk with a laptop and closed headphones on, fully absorbed, a single desk lamp and the cold glow of the screen on his face, a sticky note and a timer on the desk, the city at night through the window. | `nano_banana_pro` | `5b1a4721-feae-4c50-b830-39cdb17bb422` |
| `t-walk` | He walks alone down a quiet residential street at dusk with his hands in his pockets, seen from behind and from low down, street lamps just coming on, power lines and small houses against a lavender sky. | `nano_banana_pro` | `d23987dc-50e3-4a74-b113-6da0cf4c1bab` |
| `t-workout` | He trains alone in a small empty gym at night, lowering a barbell in a slow row, one hanging light above, chalk dust in the air, rows of plates in shadow. | `gpt_image_2_6` | `b64bd2a7-3d80-4da6-88c5-b0746ac68629` |
| `t-situps` | He does sit-ups on a mat on a small apartment balcony at night, knees bent, feet hooked under a railing, mid-rise and looking ahead, laundry and a potted plant in silhouette, the moon above the buildings. | `nano_banana_pro` | `7ac73b23-3d17-4e34-a894-ff64f3d17ee1` |
| `t-squats` | He wears black training shorts and his hooded jacket and sinks into a deep bodyweight squat with his arms held straight out in front, on an empty riverside path at blue hour, a pale moon low over the water behind him and a long bridge with a few city lights far away. | `gpt_image_2_6` | `9b25f08f-9009-4dc1-b9a8-32cbb1dcb475` |
| `t-stretch` | He stretches one leg on the rail of a footbridge in an early morning mist, reaching toward his foot, a quiet park and trees below fading into blue fog. | `nano_banana_pro` | `5c494656-879e-4118-9a33-5190f9704bf5` |
| `t-protein` | He cooks a simple high-protein dinner in a small kitchen at night: sliced grilled chicken, rice and greens in a bowl beside a pan, steam rising, a small window with city lights. | `gpt_image_2_6` | `1d6bfe72-db38-4a71-81d0-ac482faeb83f` |
| `t-nosugar` | At a quiet corner shop at night he puts a box of pastries back on the shelf and holds a fresh apple instead, the shelves softly lit, the street dark outside the glass door. | `nano_banana_pro` | `a70fee32-5964-48a2-aee8-35876b4dc3a0` |
| `t-study` | He studies at a long table in a nearly empty library at night, open textbooks and handwritten notes spread out, chin on his hand, tall dark shelves behind, a row of green-shaded reading lamps. | `nano_banana_pro` | `c7e2f67e-bce0-4c52-80af-0a2fec4d83e1` |
| `t-bed` | He pulls the blanket of his bed smooth and straight in the morning, a neatly folded hoodie on the pillow, soft pale light through thin curtains, a plant on the windowsill. | `nano_banana_pro` | `26adc3c6-0c5d-492b-b763-6c9551386fbc` |
| `t-phonebed` | He lays his phone face down in a small wooden tray on a shelf across the room before bed, his back half turned, a book waiting on the pillow behind him, the room lit by one small lamp and the moon. | `nano_banana_pro` | `466ce413-baa7-440e-b433-98868d5faec6` |
| `t-x-cycle` | He rides a bicycle across a long bridge at dawn, standing on the pedals, the river below and the city skyline in pale blue mist. | `gpt_image_2_6` | `e6f93b35-a1b9-4cbd-a9c6-ad30f818924d` |
| `t-x-swim` | He swims freestyle alone in an indoor pool at night, seen from the pool's edge at water level, the lane rope in front, ripples of pale light on the tiles. | `gpt_image_2_6` | `acc53159-fddc-4fe3-9d70-82102bbd0842` |
| `t-x-cook` | He chops vegetables on a wooden board in his small kitchen at night, a pot simmering, a recipe notebook open beside him. | `nano_banana_pro` | `388464c8-a075-4f8b-a7c9-da2aafc0c3af` |
| `t-x-music` | He sits on the floor by a window at night playing an acoustic guitar, eyes closed, the city lights outside soft and out of focus. | `nano_banana_pro` | `c8992f5d-d6f3-4464-90e8-fa21cf7f9961` |
| `t-x-plants` | He waters a row of small potted plants on his balcony at dusk with a little watering can, the buildings across the street with a few lit windows. | `nano_banana_pro` | `002511cc-bb1a-469c-9947-aa6f09a51ca0` |
| `t-x-sketch` | He sketches in a notebook on a park bench at dawn, pencil in hand, a lamp post and bare trees in pale mist behind him. | `nano_banana_pro` | `5203ab35-b498-4337-b29d-5c991b6e0937` |
| `t-x-rope` | He skips rope under a single street lamp in an empty basketball court at night, the rope a blur, his shadow long on the ground. | `gpt_image_2_6` | `d5950a89-9d2b-41d0-b939-8c9c3c9e310f` |
| `t-x-learn` | He studies a small deck of flash cards on a nearly empty night train, standing and holding the strap, the city lights streaming past the window. | `gpt_image_2_6` | `c9258b50-c691-4b2e-81f7-ba78fd4940ba` |

The eight extras sit with a stat in the painting picker (`EXTRA_ART` in `src/data.js`): cooking and plants with
Discipline, sketching with Focus, learning on the go with Wisdom, cycling and swimming with Strength, skipping rope and
music with Confidence.
