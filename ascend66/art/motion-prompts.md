# The bosses' loops

In the iPhone app the boss's painting at the top of the Road moves: a loop of 4 seconds plays over it while the map can be
seen (`../motion/<boss>.mp4`, A-86: "I really liked the road system can we make the images animated?"). Ten loops, one for
each boss, made on 4 Dec 2026 after the owner picked "Seedance loops for all ten" on the card that offered them, and ten
wide ones for the open iPhone Duo, made on 5 Dec 2026 (the last section).

**Made only from the app's own paintings.** Each loop starts from that boss's own painting (its job below, the same picture
as `../assets/<boss>.webp`), given to the video model as both the first and the last frame. The prompt describes motion and
nothing else: what glows, drifts or flickers, and what stays completely still (the face, the eyes, the hands, the small
person in the street). No prompt names an artist, a show, a game, an app or a person.

**Model.** `seedance_2_5` on Higgsfield, mode `omni_reference`, 5 s, 480p, 3:4, `generate_audio` off, 15 credits each.
The Comfort King's loop is the sample of 4 Dec that was shown to the owner; the other nine were made for this. 135 credits in
all for the nine.

**Screened in motion as well as still.** Every clip was watched frame by frame: the faces and eyes do not change, no new
figure, letter or mark appears, nothing lunges or flashes (the age rating's answer on fear stays as it is), and there is no
watermark, so none was cut out. The clips came without sound; the files carry no sound track at all, which `../build.js`
checks.

**How a clip became a loop** (`loops.py`, the exact script that wrote these files). The clip is 560 x 752 and does not come
back exactly to where it began, so: its place on the painting is found first (the fit below: the painting resized to W x H
and the clip cut from it at dx, dy); the last second is crossfaded into the first, so the loop has no seam; and it is
written as HEVC tagged `hvc1` (what an iPhone plays), 960 x 1280, 24 fps, 96 frames, with no sound track. Two methods:

- `added`: the sharp painting plus each frame's change from the clip's own first frame, smoothed over three frames and kept
  only where the clip really moves. For a boss where only light, smoke and motes move.
- `clip`: the clip itself, tinted once to the painting's colour, inside the painting. For a boss where shapes move: adding
  a moving shape's change to the painting would draw it twice.

`../motion/motion.json` lists each file with its painting, its job, its prompt, its method, its fit, its size and its
SHA-256; the build refuses a file that is not the one it describes.

## The Comfort King (`boss-king.mp4`)

Painting job `20e91caa-e9da-4705-bd4c-4204ced7ed3d`, video job `b0c0d9e3-1241-4ba7-81d6-372a5944a13c`. Method `added` (only light and smoke move, so the painting stays sharp and only the change is added), fit 568 x 757 at 8, 5.
347,574 bytes, SHA-256 `99619b83313ffa230811f3a21b01fa72bbbd38d070b65dedbbf804da65a27741`. Sound: none. Watermark: none.

> The camera holds still. The golden light in the cracks across the chest pulses slowly and gently, like slow breathing. Thin black smoke drifts slowly off the cloak and shoulders. The flames behind the throne flicker softly. A few small golden embers rise slowly through the air. The face, the eyes, the crown, the hands and the body stay completely still. Nothing else moves. No new figures appear. No text appears.

## The Hollow Crowd (`boss-crowd.mp4`)

Painting job `1039032a-9128-4d88-9641-672add2d5d42`, video job `69413902-d51f-42c5-ba63-e37e18593045`. Method `clip` (shapes move (pages, claws, hair, smoke that changes its outline), so the clip itself is shown, tinted once), fit 568 x 757 at 8, 5.
409,158 bytes, SHA-256 `096cd9f2ae9beed17417c28ced154dd3c2f2462179a8e4a23f611d32001280b6`. Sound: none. Watermark: none.

> The camera holds still. The cyan light in the cracks across the giant body pulses slowly and gently, like slow breathing. Thin wisps of cyan mist drift slowly around it. The cyan glow in the sky flickers softly. A few small cyan motes rise slowly through the air. The giant's head, eyes, hands and body stay completely still. The small person standing in the street stays completely still. Nothing else moves. No new figures appear. No text appears.

## The Tomorrow Engine (`boss-engine.mp4`)

Painting job `2f1ad810-3d8a-474a-b4f0-fd2f80a04ea0`, video job `770c08e1-567f-4ab5-8b98-fe48b505ecde`. Method `clip` (shapes move (pages, claws, hair, smoke that changes its outline), so the clip itself is shown, tinted once), fit 570 x 760 at 10, 8.
232,414 bytes, SHA-256 `5c4ffd2d0cecd562d90f449e3fa617bdd7247fdfda5d4bdfd74ca57d4688c466`. Sound: none. Watermark: none.

> The camera holds still. The orange glow in its windows and cracks pulses slowly and gently, like slow breathing. Dark smoke drifts slowly upward behind it. The loose blank pages float and turn slowly in the air. A few small orange embers rise slowly through the air. Its face, eyes, legs and body stay completely still. The small person standing in the street stays completely still. Nothing else moves. No new figures appear. No text appears.

## The Quiet Quitter (`boss-quitter.mp4`)

Painting job `b4148f10-d748-406f-9d71-707697d8f9c3`, video job `d59f5ae5-479f-48ee-b552-fa11ff65d489`. Method `clip` (shapes move (pages, claws, hair, smoke that changes its outline), so the clip itself is shown, tinted once), fit 568 x 757 at 8, 5.
271,266 bytes, SHA-256 `30dda22bddd5702aeed0d60904ef17124dfde965163b9098d9d7a877442fa67f`. Sound: none. Watermark: none.

> The camera holds still. Pink mist drifts slowly along the street. The faint pink light in the sky pulses slowly and gently, like slow breathing. Thin smoke drifts slowly off the seated shadow's shoulders. A few small pink motes rise slowly through the air. The seated shadow's head, eyes, hands and body stay completely still. The small person standing in the street stays completely still. Nothing else moves. No new figures appear. No text appears.

## The Halfway Wall (`boss-wall.mp4`)

Painting job `135359e5-d52a-4b74-ae7d-63bb1413896f`, video job `7e22ab36-8137-4539-bbdb-f5613768ba92`. Method `added` (only light and smoke move, so the painting stays sharp and only the change is added), fit 570 x 760 at 10, 8.
313,671 bytes, SHA-256 `cb6708dd547e1a5c213185df912056b6986818e1f8d0663cfa7175dc6622d222`. Sound: none. Watermark: none.

> The camera holds still. The crimson light in the cracks across the stone pulses slowly and gently, like slow breathing. Thin smoke drifts slowly off the stone shoulders. The crimson glow of the sky flickers softly. A few small crimson embers rise slowly through the air. The stone head, eyes, arms and body stay completely still. The small person standing on the road stays completely still. Nothing else moves. No new figures appear. No text appears.

## The Old Appetite (`boss-appetite.mp4`)

Painting job `c2324d57-c763-4d6e-b451-d8e8aa2e834b`, video job `4ca563ed-84dc-4e1c-8213-0d61db464125`. Method `clip` (shapes move (pages, claws, hair, smoke that changes its outline), so the clip itself is shown, tinted once), fit 570 x 760 at 10, 8.
251,693 bytes, SHA-256 `016b44a9a1fc96c2eb88eebc78758b84de23db14d0b9a068e1a7df076d8af72d`. Sound: none. Watermark: none.

> The camera holds still. The green glow at its heart pulses slowly and gently, like slow breathing. Green mist drifts slowly along the street. Thin smoke curls slowly off its long limbs. A few small green motes rise slowly through the air. Its head, eyes, limbs and body stay completely still. The small person standing in the street stays completely still. Nothing else moves. No new figures appear. No text appears.

## The Bored God (`boss-god.mp4`)

Painting job `43f3e8bc-f1ea-4e95-a80b-b516fe564e93`, video job `c9c8cba9-da09-4c7d-83e8-212cc3c3ffe7`. Method `added` (only light and smoke move, so the painting stays sharp and only the change is added), fit 570 x 760 at 10, 8.
304,612 bytes, SHA-256 `19158ac68c5b622d64a9c70016765e2073fe4214ca8f5f50d3a5dbc7ce406f57`. Sound: none. Watermark: none.

> The camera holds still. The storm clouds drift slowly across the sky. The blue-violet light in the clouds pulses slowly and gently, like slow breathing. Thin mist drifts slowly over the city. A few small violet motes rise slowly through the air. The giant's head, eyes, arms and body stay completely still. The small person standing on the roof stays completely still. Nothing else moves. No new figures appear. No text appears.

## The Mirror (`boss-mirror.mp4`)

Painting job `31c1298d-1047-42a1-a40e-9de83a6c6bc1`, video job `a4eb66b6-2076-4858-adbd-2fcb94572a1c`. Method `clip` (shapes move (pages, claws, hair, smoke that changes its outline), so the clip itself is shown, tinted once), fit 568 x 757 at 8, 5.
393,132 bytes, SHA-256 `661c25fa9229379533b92ef205737db1adee8f65f917f935555f8a8b4fac72e4`. Sound: none. Watermark: none.

> The camera holds still. The electric blue light in the cracks of glass pulses slowly and gently, like slow breathing. The floating shards of glass drift very slowly in place. Thin mist drifts slowly near the ground. A few small blue motes rise slowly through the air. The tall figure's face, eyes, arms and body stay completely still. The small person standing on the ground stays completely still. Nothing else moves. No new figures appear. No text appears.

## The Last Doubt (`boss-doubt.mp4`)

Painting job `bf44e048-2f03-4869-8eec-89d4c1597659`, video job `c23df909-9e18-49d4-aed7-aa9eba118191`. Method `added` (only light and smoke move, so the painting stays sharp and only the change is added), fit 570 x 760 at 10, 8.
562,147 bytes, SHA-256 `12ba2c481bf3d6d797eb94324a2d05ee44705cf0d93af5442efeefb7ec76569d`. Sound: none. Watermark: none.

> The camera holds still. Thin smoke drifts slowly off the coils of the long smoke serpent, which stays in place. The pale white light behind the towers pulses slowly and gently, like slow breathing. Fine pale snow drifts slowly down. Low mist drifts slowly along the road. The serpent's head, eyes and coils stay where they are. The small person standing on the road stays completely still. Nothing else moves. No new figures appear. No text appears.

## The One You Were (`boss-self.mp4`)

Painting job `a264bfc0-601d-4dfd-92fa-5a683d108457`, video job `fcacafe9-41ef-41a5-ae21-258f4637ea26`. Method `clip` (shapes move (pages, claws, hair, smoke that changes its outline), so the clip itself is shown, tinted once), fit 568 x 757 at 8, 5.
359,157 bytes, SHA-256 `1e1abf3ba0d8e15e8165e1869de7bfb87fe009bb54a6e6a5d4b91b355ee3f477`. Sound: none. Watermark: none.

> The camera holds still. The magenta light in the sky pulses slowly and gently, like slow breathing. Thin smoke drifts slowly off the giant shadow's shoulders. Magenta mist drifts slowly along the wet street. A few small magenta motes rise slowly through the air. The giant shadow's head, eyes and body stay completely still. The two people standing in the street stay completely still. Nothing else moves. No new figures appear. No text appears.

## The wide loops of the open iPhone Duo (`<boss>-w.mp4`, 5 Dec 2026)

On the open Duo the road runs across the whole screen, and each boss's wide painting fills it (`boss-prompts.md`, A-109;
the owner, 5 Dec 2026: "yes widen the boss painintgs and make them animated all of them use credits"). Each wide
painting moves as its boss's own loop does: the whole 16:9 outpaint it was cut from was given to the same model as both
the first and the last frame (`seedance_2_5`, `omni_reference`, 5 s, 16:9, `generate_audio` off), with the boss's own
prompt above and one more sentence that keeps the new sides still. The four `added` bosses were made at 480p (15
credits each), the six `clip` bosses at 720p (35 each), because a clip that is shown as it is needs the finer picture.
270 credits for the ten (the widening was 20 more), of which 210 came back as the model's cashback.

**How a clip became a wide loop** (`loops.py wide-<method>`). The clip is wider than the painting, so the painting is a
part of it: the fit is the painting's size and place in the clip, the same for every clip of one size (592 x 463 at -4,
-7 at 480p; 887 x 694 at -6, -10 at 720p; the model draws a few points more at the bottom than it was given). The clip
is cut to the painting and the loop is made as above, at 1600 x 1280. Where the clip stops a few points short of the
painting's top and left edges, the painting stays, with a soft edge. The signs and badges smoothed in the still
(`WFIX`) are smoothed in every frame too. The Last Doubt was tried both ways: `clip` at 480p was too soft, so it is
`added`, as its own loop is.

**Screened** frame by frame as the others: faces and eyes do not change, no new figure, letter or mark, no watermark, no
sound track. Light: in every wide loop no quarter of the picture changes by more than 2% of full light within a third
of a second, except the Hollow Crowd's sky, which brightens softly about once a second in its top left corner, at most
9% in a third of a second (a flash begins to count at 10%), under the veil of the left half.

| File | Boss | Painting (outpaint job) | Video job | Method | Bytes | SHA-256 | The sentence added to its prompt |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `boss-king-w.mp4` | The Comfort King | `2dfca78c-2290-4129-a12d-2df1d33329a9` | `cf7ac56d-e7a9-4ee1-9249-349da45065f6` | `added`, 480p | 459,629 | `6429ab19f0f0977b02987fd25c86bf22f2c26031dbf3453372a968de83dfd776` | The houses, the street and everything at the sides of the picture stay completely still. |
| `boss-crowd-w.mp4` | The Hollow Crowd | `0fea0396-4520-463b-875d-e7f564168ed7` | `6a54fee5-fb9d-4329-8fa4-f88706b8978e` | `clip`, 720p | 457,402 | `57106bb202fdf67755a3be3a080e68b8e68de7b779c45a44fbd738f47b4195c2` | The buildings, the parked cars, the street and everything at the sides of the picture stay completely still. |
| `boss-engine-w.mp4` | The Tomorrow Engine | `aeaf530c-60c9-492c-887e-6a106e710c60` | `a0571dcb-eec2-4c02-97d6-f69875447805` | `clip`, 720p | 232,154 | `8830a15feff72f6ed62444fc44bb72e7fa0ae73b2cb56f9423a12b174d846e23` | The ruined buildings and everything at the sides of the picture stay completely still. |
| `boss-quitter-w.mp4` | The Quiet Quitter | `11119748-cf02-4907-b16b-e493ba255ee5` | `73812d0e-8cf8-43cf-9652-9e3295e23033` | `clip`, 720p | 228,267 | `68dc4af9a24cfa4c82a96209c24f40c9b8790d1113788074042ffd8b2315301c` | The buildings and everything at the sides of the picture stay completely still. |
| `boss-wall-w.mp4` | The Halfway Wall | `864e74b9-038d-46fe-82eb-6fb967904185` | `deb9c8c0-9480-420b-a2da-bd2902c8e0f8` | `added`, 480p | 324,755 | `6edff85bd22c97f3017c75ee76a0c83c2eacb25b8eaf601a47b4374884622e3f` | The walls, the towers and everything at the sides of the picture stay completely still. |
| `boss-appetite-w.mp4` | The Old Appetite | `e6b94d03-69ed-420d-aff2-8dac0ad1af70` | `ebb295ed-cb52-4b8c-a98c-38bd15a7325f` | `clip`, 720p | 436,656 | `331e2d43b13ff6a9a94af5f991882de6529af457bf56f5be7fbd1183245afc4e` | The shop fronts, the buildings and everything at the sides of the picture stay completely still. |
| `boss-god-w.mp4` | The Bored God | `9a89be12-5596-47c5-96a9-89d379832b51` | `ce12db7a-dee2-4cd0-b507-4560b56e20e8` | `added`, 480p | 170,942 | `e2acafd929c8375c92d16bed0a720cc68a31c858fb4a37de920da2f09ebfeffa` | The buildings and everything at the sides of the picture stay completely still. |
| `boss-mirror-w.mp4` | The Mirror | `e6498374-4ab3-4967-984b-b4c53ca77808` | `9dc46acc-7179-4638-a1bd-5725e443e101` | `clip`, 720p | 309,199 | `3234b982608e625135e66e3f468b8e366ae0120628df0a0b98c0ced3e4e13985` | The ruins and everything at the sides of the picture stay completely still. |
| `boss-doubt-w.mp4` | The Last Doubt | `97ddf24a-b5a6-48f2-9f9d-6dd62d01c91e` | `1637f66e-bb6e-4615-a7e7-33abfb73ee50` | `added`, 480p | 403,995 | `86f67412553d3e3e70654d34aee576ba5b3922dbc1dff13f6af723e25745a44b` | The rocks, the towers and everything at the sides of the picture stay completely still. |
| `boss-self-w.mp4` | The One You Were | `908b2fb6-a9a7-452b-badf-e5eaeaafa9f5` | `a8bc1a77-f503-4fd6-87e2-13a4df64e4d5` | `clip`, 720p | 313,326 | `c34e7f159cc28619c8cf707fed83ba9f92fefbe109e31fd9fcd96963cd950fab` | The poles, the fence and everything at the sides of the picture stay completely still. |
