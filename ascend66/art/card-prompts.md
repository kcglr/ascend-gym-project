# The pictures on the cards of the day

Ten pictures, two per stat, generated on 1 Dec 2026 with the Higgsfield connector: model
`gpt_image_2_6`, 2:3, 2k, quality high, 2 credits each. The first one (Discipline, the stairway) was
made from text alone; the other nine took it as a reference for the style and the character's design,
with the line "Use the reference picture only for its art style, rendering, level of detail and the
character's design. Make a new picture with a different scene." in front. Each was trimmed from the
top to 5:7 and saved at 1000 x 1400 in `src/`; `process.py` writes the 800 x 1120 WebP the app shows.

No prompt names a game, a show, an app or an artist, and the character is described, never named.

## What every prompt shares

> Original anime key art for a collectible card, highly detailed, cel-shaded character with a richly
> painted background, dramatic cinematic lighting, strong rim light, volumetric light rays, glowing
> particles drifting in the air, deep night-indigo shadows, high contrast, epic scale. An original
> character, not based on any existing character: a lean young man of about twenty with short messy
> dark hair, wearing a black hooded jacket with thin gold trim, dark trousers and dark trainers.
>
> Scene: (below)
>
> Colour: dominated by (the stat's colours), with one small touch of warm gold.
>
> Composition: vertical 2:3 portrait. The figure and the light sit in the upper two thirds. The lower
> third fades into dark, calm shadow with little detail. Plain picture only: no text, no letters, no
> numbers, no logo, no watermark, no border, no frame, no card layout.

In the two Strength pictures he wears a dark sleeveless training shirt with the jacket tied around his
waist.

## The scenes

| File | Colours | Scene | Job |
| --- | --- | --- | --- |
| `card-dis` | deep blue, electric blue | He climbs an immense stone stairway alone before dawn, mid-stride, seen from behind and from low down. A huge pale sun breaks the horizon at the top. Lines of blue energy run along the steps and trail from his footsteps. A sleeping city under a sea of clouds far below. | `d6d30d7b-0caa-4480-8f0c-fbfce829deba` |
| `card-dis-2` | deep blue, electric blue | He runs at full speed along an empty coastal road in the blue hour, seen from the front at a low angle, in the rain. Each footstep throws up a ring of blue light. A row of street lamps to the horizon, waves breaking on the sea wall. | `db3ab120-31e8-4419-a8b4-b7ad3fe172dd` |
| `card-foc` | cyan, teal | He stands still in profile at full draw with a bow of cyan light, one arrow of light aimed at a single far star. A night storm, rain frozen into streaks, only he and the line of the arrow sharp. | `e981c266-2fc9-4cb8-b604-4ddb42ca8d11` |
| `card-foc-2` | cyan, teal | He sits cross-legged, eyes closed, on a single rock in a raging black sea. Waves rise like walls, but the water around him lies flat as glass. A thin pillar of cyan light falls on him and rings of light spread over the water. | `fef0e64b-3035-44d0-8e29-d6ca40eac929` |
| `card-str` | deep red, ember red | He drives himself up from a cracked rooftop in a push-up, low three-quarter front view. The concrete splits and glows under his hands, a red aura of heat on his shoulders, embers rising, an enormous red sun behind a dark skyline. | `cd86db0c-64ae-4bab-afbf-3f22dbaa2b08` |
| `card-str-2` | deep red, ember red | He hangs at the top of a pull-up on a steel beam of an unfinished tower, seen from behind and below. A huge red sun rises between the girders, sparks rain down, the city lies in haze far beneath. | `a0350748-1f60-47f8-95fb-5d339b250e27` |
| `card-con` | emerald green, dark teal | He stands at the edge of a high rooftop with his back to us, hands in his pockets, facing a wall of storm clouds in which towering, faceless shadow giants lean toward him. An emerald aurora tears the clouds open above him. | `679403d0-d07b-43d3-9173-fcc3a943e08d` |
| `card-con-2` | emerald green, dark teal | He walks straight toward us down an empty bridge at night, head up, a slight calm smile. A blinding green light rises behind him and throws his shadow forward; faceless shadow figures of smoke draw back and dissolve as he passes. | `17981edd-fc21-47c9-be01-fedf6b5ab700` |
| `card-wis` | violet, deep purple | He sits on a floating stone step in a vast round library tower, an open book in his hands, violet light pouring from its pages. Loose pages and glowing books spiral upward and turn into stars and constellations under the dome. | `b40320e6-bc76-4882-9457-348dea0e940e` |
| `card-wis-2` | violet, deep purple | He sits at the foot of an enormous ancient tree on a hilltop at night, seen from behind, looking up. The branches hold thousands of violet lights, a spiral galaxy turns above, glowing leaves drift down and one rests on his hand. | `5c4f69b0-7ea1-4d86-a3b9-4129228c56dd` |
