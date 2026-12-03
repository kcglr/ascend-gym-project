# The paintings of the level-up card

Ten paintings of the app's own hero, in colour, 3:4. The card of a new level shows one of them with the number in its
dark lower third; a new painting comes every five levels (`LV_SCENES` in `src/ui/look.js`), and after level 49 the ten
begin again. Generated on 3 Dec 2026 with the Higgsfield connector by the two models of the task paintings:
`gpt_image_2_6` (quality high, 2k, 3:4, 2 credits each) and `nano_banana_pro` (2k, 3:4, 2 credits each; the job record
names it `nano_banana_2`). Every scene was drawn three times, twice by `nano_banana_pro` (the second time from another
side) and once by `gpt_image_2_6`, and the best of the three was kept: 7 from `gpt_image_2_6`, 3 from `nano_banana_pro`.
30 drafts, 60 credits: 18 for the first three scenes and 42 for the other seven, each quoted to the owner and approved
by him on a card before it was spent. The kept pictures are in `src/` as they were brought out of the tool (900 x 1200
for the seven, the first three as made); `process.py` writes the 750 x 1000 WebP the app shows. They keep their colour:
a level-up card is a prize, as the cards of the day are.

The style follows the same three references as the task paintings (`task-prompts.md`): the card picture `card-str` (job
`3058d0b7-587a-4019-b89d-01229f72e349`), the card picture `card-foc` (job `0bcc2a3c-b828-4ce8-86ad-da3d6c1c1dd2`) and the
first squats painting (job `9b25f08f-9009-4dc1-b9a8-32cbb1dcb475`). No prompt names a game, a show, an app or an artist,
and the character is described, never named. There is no sun and no moon in any of them.

## What every prompt shares

> Paint a new picture in exactly the hand-painted anime style of the reference images: the same clean linework, simple cel shading, soft gradients, fine film grain, muted colours and the same young man (messy black hair, sharp narrow eyes, black hooded jacket with thin pearl-white trim). Not glossy, not over-rendered, no glowing aura effects: a film still from the moment in an action series when the hero quietly gets stronger. Scene: (the scene). Vertical picture. (the camera), a thin warm rim light on his outline, deep plum and violet shadows, soft haze in the air, (the wind). Palette: deep plum, violet and dusky rose, the light a warm apricot and soft cream; no sun and no moon anywhere in the picture. He fills the upper two thirds of the picture; the bottom third is dark, simple and quiet. No text, no numbers, no brand marks, no logos, no watermark.

## The scenes

| File | Levels | Scene | Model | Job |
| --- | --- | --- | --- | --- |
| `lv-roof` | 1 to 4 | He stands on a concrete rooftop at night winding white tape around his raised fist, looking at it with calm, steady eyes, hood down, the lights of the city soft and out of focus far below and behind him, a rooftop lamp behind him giving the warm light. | `gpt_image_2_6` | `48c6dee7-4aab-4dc6-afde-4e8f5fda6a50` |
| `lv-stairs` | 5 to 9 | He runs up a long, steep stone stairway between old houses at night, seen from below and a little behind in mid-stride, one foot off the step, warm street lamps and paper lanterns lighting the steps above him, the top of the stairs glowing in haze. | `gpt_image_2_6` | `7cb5c11a-9b93-409c-9235-8c2e08bc0438` |
| `lv-hill` | 10 to 14 | He stands on a grassy hilltop high above a city at night, seen from the front and from low down, looking up at the sky with a small, sure smile, hands in his jacket pockets, a vast sky full of stars and a few thin shooting stars behind him, the warm lights of the city spread out far below, tall grass bending in the wind. | `nano_banana_pro` | `c47008bc-a04e-42eb-b0c3-3feff2c197f7` |
| `lv-bag` | 15 to 19 | In an old empty training hall at night he drives a straight punch into a heavy hanging sandbag, white tape on his fists, hood down, chalk dust hanging in the cone of light of a single hanging lamp above him, the rest of the hall in shadow. | `gpt_image_2_6` | `7f7dbeca-40b9-4f1c-a485-67a42fb25385` |
| `lv-rain` | 20 to 24 | He walks toward the viewer down an empty street in heavy night rain, hood down, wet hair, fists loosely closed at his sides, calm steady eyes, the warm light of one shop window behind him, the wet road catching the light. | `gpt_image_2_6` | `dc9eedc2-cbf8-4887-b217-031d0ca2bd8c` |
| `lv-track` | 25 to 29 | On an empty running track at night he crouches at the starting line, fingertips on the ground, eyes fixed down the lane ahead, a moment before he starts, tall floodlights far behind him glowing warm through the haze. | `nano_banana_pro` | `f09bf068-0333-49c1-8e23-58df8aa7d114` |
| `lv-bar` | 30 to 34 | In a small empty park at night in softly falling snow he holds himself at the top of a pull-up on an iron bar, chin over the bar, eyes ahead, breath visible in the cold, one street lamp above and behind him giving the warm light. | `gpt_image_2_6` | `bb63309b-92cc-410a-96ee-d34cf2a2b904` |
| `lv-bridge` | 35 to 39 | He stands on a steel footbridge at night with one hand on the rail, looking out over a wide river toward the far lights of the city, a train passing below as soft streaks of warm light, hood down. | `gpt_image_2_6` | `0c1f6aca-d7c6-452d-8b15-ff16c89bb991` |
| `lv-path` | 40 to 44 | He climbs a steep mountain path of old stone steps in night fog, a bag over one shoulder, and looks back over his shoulder toward the viewer with calm steady eyes, stone lanterns with small warm flames along the path above him, tall dark pines on both sides. | `nano_banana_pro` | `6cc41be6-08c2-414c-b4f0-cc016a7ad51b` |
| `lv-edge` | 45 to 49 | He stands at the very edge of a high rooftop at night, seen from behind and below, one fist closed at his side, a whole city of small warm lights spread wide beneath and before him to the horizon, a dark sky full of faint stars. | `gpt_image_2_6` | `316c3780-614a-4e7e-8adb-476d148d06cf` |

The jobs of every draft, kept or not, are in the owner's project files (`big-league/level-cards/jobs.md`).
