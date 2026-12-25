# One Head Short — Imagine segments

30 seconds, four segments, ships silent. A border collie pens a herd of tumbleweeds and leaves the one
sheep outside, so the sheep rolls in. Board: [`ideas/one-head-short.md`](../ideas/one-head-short.md) ·
Suggestions id `one-head-short` · Picture [#22](https://github.com/ford442/weeks_on_fire/issues/22) ·
Song [#18](https://github.com/ford442/weeks_on_fire/issues/18) / [#33](https://github.com/ford442/weeks_on_fire/issues/33) · Not [#42](https://github.com/ford442/weeks_on_fire/issues/42).
`promote?: no`.

**Block labels.** `**Grok Imagine**` is the start still and is what codegen shows on Suggestions.
`**Gemini Omni**` is the image-to-video motion text; its seconds count from the start of that clip.
`**Last frame**` (and `**Tucked ball**` in D) are markdown only. `**Sound**` is the silent cut's picture
sound, in show time.

**Prompt policy.** Long on purpose, one continuous run: subject, bodies, job, supporting figures, room,
light, lens. Continuity phrases repeat word for word. If a still comes back mushy, cut lens words first,
never the sheep, the gate or the still air. Never give the herd a number.

## Generate first

Three stills, in this order. Nothing else is generated until all three hold.

1. **A start.** It sets the geography for all 30 seconds, and it is where the sheep is planted.
   If the sheep is not obvious at first glance, there is no joke at 0:16.
2. **C start.** The closer framing that C and D both live in. Make it from B's last frame if the tool
   takes a reference, otherwise from the text. Sheep, gate and dog must all be inside it.
3. **D tucked ball.** The hardest picture in the packet and the whole laugh. If a real sheep will not
   become a believable ball in a still, it will not in a clip.

`scripts/xai-batch.py one-head-short --only A,C` covers the first two. Paste the tucked ball by hand: the
runner reads only the Grok Imagine block. Do not use its `--video` flag here, because that is text-to-video
and would break the chain. B and D start stills are spares, for when a chained frame comes out soft.

## Geography, same in all four segments

- The camera is always on the gate side of the pen. The wide (A, B) and the closer frame (C, D) share one axis.
- **Left:** the sheep, outside the rail, facing out of frame left. **Centre:** the pen, gate at its front.
  **Right:** where the herd comes from, where the dog works, where the sun is.
- **The gate** is hinged on its right-hand post, which leans a little, so it always swings shut by itself.
  One rope does every job. It is tied to the drop bar and hangs at dog height.
  Held open: the rope is looped over a peg on the rail. To shut: the dog noses the loop off the peg, the
  gate swings to, the bar drops. To open: the dog takes the knot in its teeth and steps back; the bar
  lifts and the gate follows. Let go, and it shuts and latches again.
- The ball stops just **left** of the gate, because the gate opens outward and to the right.
- The straggler breaks away to the **right**, never toward the sheep, so the dog has no reason to look left.

## Trim table

| Seg | Show time | Clip | Used | Starts on | Join |
|---|---|---|---|---|---|
| A | 0:00–0:06 | 6s | full | generated still 1 | opens the packet |
| B | 0:06–0:16 | 10s | full | last frame of A | chained, no visible cut |
| C | 0:16–0:20 | 6s | first 4s, tail dropped | generated still 2 | **cut in**, same axis |
| D | 0:20–0:30 | 10s | full | C's frame at clip second 4.0, not its last | chained, no visible cut |

6 + 10 + 4 + 10 = 30s. One visible cut, at 0:16. Hard cut to black at 0:30.0, no fade.
Strip the clips' own generated audio. Lay in only the three sounds listed below.

If a 10-second clip cannot hold its beats, split it at a still moment and chain the halves:
B as 6s full (to 0:12, the stare) + 6s trimmed to 4s. D as 6s full (to 0:26, the latch) + 6s trimmed to 4s.
The show times do not move.

---

## A — The Gather (0:00–0:06)

**On screen:** The dog gathers a loose herd of tumbleweeds toward the open pen. One real sheep stands outside the rail at left, ignored.

**GENERATE FIRST: start still (1 of 3).** Sheep in plain view, pen empty, gate open, dog at right.

**Grok Imagine**
```
Photoreal cinematic 16:9 wide shot, a medium black-and-white border collie, no collar, no tag, no bandana, crouched low at far frame right in the first step of a wide herding arc, one front paw lifted, eyes fixed on the nearest tumbleweed. In front of it, across the right third, a loose herd of round dry tan tumbleweeds, each about as big as a sheep, starting to roll left. The job of this frame: a textbook gather, on tumbleweeds. At frame left, outside the rail and in plain view, one real sheep in full round cream fleece, pale face, thin pale legs, side-on, facing out of frame left, calm, two metres from the fence, ignored by the dog. Room: a small round livestock corral of grey split rails on flat pale ground, centre frame, completely empty. At its front, facing camera, one plank gate hinged on its right post, a wooden drop bar, a knotted rope at dog height, the gate swung right back against the rail, the rope looped over a peg. Beyond it flat ground and empty warm sky. Light: low sun from beyond frame right, long shadows falling left. Dead still air, dust lying flat, one dry grass tuft upright. Lens and grade: locked camera one metre high, 35mm lens, deep focus, natural colour, real fur, real wool, ordinary calm animal faces, no people, no buildings, no other animals, no text, Grok Imagine style
```

**Last frame**
```
Same wide frame, same camera, same light. The loose herd is now bunched at the open gate at centre frame, the first tumbleweed on the threshold, the rest closing up behind it to the right. A medium black-and-white border collie, no collar, no tag, no bandana, stands low behind them at right of centre, head down, eyes on the last tumbleweed. The corral is still empty. The gate is still swung right back against the rail, rope looped over its peg. The same sheep in full round cream fleece stands at frame left outside the rail, side-on, facing out of frame left, not moved. Dead still air, dust lying flat, one dry grass tuft upright. No people, no buildings, no other animals, no text, photoreal, Grok Imagine style
```

**Gemini Omni**
```
6 seconds, locked camera, silent, photoreal. The border collie runs one low smooth arc behind the loose herd from far frame right, stops, creeps two steps, stops again. The tumbleweeds roll left ahead of it at walking pace, drawing together, and bunch at the open gate at centre frame by second 6. They roll only because the dog moves them: when the dog stops, they slow. No wind, dust stays flat, the grass tuft does not move. The sheep at frame left stands still and faces out of frame left the whole time. The dog never looks at it. Nothing enters the corral yet except the first tumbleweed reaching the threshold. No cartoon motion, no bouncing, no camera move.
```

**Sound**
```
0:00–0:06 nothing. No music, no wind, no ambience, no bark.
```

**Prompt variations**
- Tumbleweeds look windblown → `dead still air, dust lying flat, they stop when the dog stops`
- Sheep missing or small → `in plain view at frame left, about two metres from the fence, larger than the dog`
- Sheep watches the herd → `facing out of frame left, its back end toward the corral`
- A rider or farmer appears → `no people, no hats, empty flat ground to the horizon`

---

## B — The Pen (0:06–0:16)

**On screen:** Single file through the gate. One straggler breaks away and is stared back in. Gate shut, bar down, dog sits. The sheep is still outside.

Chained: starts on A's last frame. The start still below is a spare.

**Grok Imagine**
```
Photoreal cinematic 16:9 wide shot, a medium black-and-white border collie, no collar, no tag, no bandana, standing low at right of centre, head down, eyes on the last tumbleweed. A loose herd of round dry tan tumbleweeds, each about as big as a sheep, bunched at the open gate at centre frame, the first one on the threshold, the rest closing up into single file. The job of this frame: the pen, the hard part, one at a time, no pushing. At frame left, outside the rail and in plain view, one real sheep in full round cream fleece, pale face, thin pale legs, side-on, facing out of frame left, calm, two metres from the fence, ignored by the dog. Room: a small round livestock corral of grey split rails on flat pale ground, centre frame, still empty. At its front, facing camera, one plank gate hinged on its right post, a wooden drop bar, a knotted rope at dog height, the gate swung right back against the rail, the rope looped over a peg. Beyond it flat ground and empty warm sky. Light: low sun from beyond frame right, long shadows falling left. Dead still air, dust lying flat, one dry grass tuft upright. Lens and grade: locked camera one metre high, 35mm lens, deep focus, natural colour, real fur, real wool, ordinary calm animal faces, no people, no buildings, no other animals, no text, Grok Imagine style
```

**Last frame**
```
Same wide frame, same camera, same light. The corral is full of tumbleweeds, packed rail to rail and still. The plank gate at centre front is shut, the wooden drop bar down in its notch, the knotted rope hanging straight. A medium black-and-white border collie, no collar, no tag, no bandana, sits upright just right of the gate with its back to the corral, facing out of frame right, mouth closed, finished. No tumbleweed is left outside. The same sheep in full round cream fleece stands at frame left outside the rail, side-on, facing out of frame left, not moved. Dead still air, dust lying flat, one dry grass tuft upright. No people, no buildings, no other animals, no text, photoreal, Grok Imagine style
```

**Gemini Omni**
```
10 seconds, locked camera, silent, photoreal. Seconds 0 to 4: the tumbleweeds roll through the open gate in single file, evenly spaced, the collie walking low behind them. Second 4: the last tumbleweed breaks away and rolls back toward frame right. The collie drops flat on its belly and looks at it. Seconds 4 to 6: the tumbleweed slows and stops; neither moves. Seconds 6 to 7: the tumbleweed rolls back, past the dog and through the gate. Second 7: the collie lifts the rope off its peg with its nose; the gate swings shut under its own weight. Second 8: the wooden bar drops into its notch. Seconds 8 to 10: the collie turns its back to the corral and sits, facing frame right, still. The sheep at frame left never moves and the dog never looks at it. No wind, dust stays flat. No camera move.
```

**Sound**
```
0:06–0:14 nothing.
0:14 one flat wooden knock as the drop bar lands. Dry, close, no ring.
0:14–0:16 nothing.
```

**Prompt variations**
- Straggler rolls toward the sheep → `breaks away toward frame right, away from the sheep`
- Dog chases it → `flat on its belly, not moving, only looking`
- Gate shuts with no cause → `the collie lifts the rope off the peg with its nose, then the gate swings shut`
- Dog ends facing the pen → `sits with its back to the corral, facing out of frame right`

---

## C — One Sheep (0:16–0:20)

**On screen:** Cut in. The one sheep outside the rail, the full pen behind it, the dog's back. At 0:18 the sheep looks at the pen.

**GENERATE FIRST: start still (2 of 3).** A cut, not a chain, on the same axis as B. Use clip seconds 0–4 only.

**Grok Imagine**
```
Photoreal cinematic 16:9 medium shot, one real sheep in full round cream fleece, pale face, thin pale legs, standing at the left third of the frame outside the rail, side-on, facing out of frame left, calm, wool lit warm along its back. The job of this frame: the only sheep here is the one outside the fence. Behind it and across the middle, a small round livestock corral of grey split rails on flat pale ground, packed rail to rail with round dry tan tumbleweeds, each about as big as a sheep, all perfectly still. Right of centre, facing camera, one plank gate hinged on its right post, a wooden drop bar, a knotted rope at dog height, the gate shut, the bar down, the rope hanging straight. At the right edge a medium black-and-white border collie, no collar, no tag, no bandana, sits with its back to the corral, facing out of frame right. Clear open ground runs from the sheep to the gate. Beyond it flat ground and empty warm sky. Light: low sun from beyond frame right, long shadows falling left. Dead still air, dust lying flat, one dry grass tuft upright. Lens and grade: locked camera one metre high, same axis, 70mm lens, deep focus, natural colour, real fur, real wool, ordinary calm animal faces, no people, no buildings, no other animals, no text, Grok Imagine style
```

**Last frame**
```
Same medium frame, same camera, same light. The sheep in full round cream fleece has not moved its feet. Only its head has turned, back over its shoulder toward frame right, and it is looking at the full corral. Mouth closed, ears level, ordinary sheep face, not looking at the lens. The corral is packed with still tumbleweeds, the gate shut, the bar down, the rope hanging straight. A medium black-and-white border collie, no collar, no tag, no bandana, sits at the right edge with its back to all of it, facing out of frame right. Dead still air, dust lying flat, one dry grass tuft upright. No people, no buildings, no other animals, no text, photoreal, Grok Imagine style
```

**Gemini Omni**
```
6 seconds, locked camera, silent, photoreal. Seconds 0 to 2: nothing moves. The sheep stands outside the rail facing frame left, the full corral behind it, the collie seated at the right edge with its back turned. Second 2: the sheep turns its head once, slowly, back over its shoulder, and looks at the corral full of tumbleweeds. By second 3 the head has stopped. Seconds 3 to 6: it keeps looking, feet planted, face calm. The tumbleweeds stay still. The dog does not turn. No wind, dust stays flat. No camera move, no look at the lens.
```

**Sound**
```
0:16–0:20 nothing.
```

**Prompt variations**
- Sheep looks at the lens → `head turned back over its shoulder toward the corral, eyes on the tumbleweeds`
- Sheep looks sad or worried → `ordinary sheep face, mouth closed, ears level`
- Dog cropped out → `the collie seated at the right edge, whole body in frame`
- Second sheep appears in the pen → `the corral holds only tumbleweeds, one sheep in the whole frame`

---

## D — Let In (0:20–0:30)

**On screen:** The sheep tucks its legs and rolls to the gate like a tumbleweed. The dog lets it in, latches the gate and sits. Inside, the sheep stands up and takes one bite of its neighbour.

Chained: starts on C's frame at clip second 4.0. The drop is here, at 0:20: **transforms**, sheep to ball.
The start still below is a spare. The tucked ball is not.

**GENERATE FIRST: tucked ball (3 of 3).** Clip second 2, show time 0:22. Use it as the end frame of the tuck if
the tool takes start and end frames, and as the look to match if it does not.

**Grok Imagine**
```
Photoreal cinematic 16:9 medium shot, one real sheep in full round cream fleece, pale face, thin pale legs, standing at the left third of the frame outside the rail, side-on, feet together, head turned back over its shoulder toward frame right, looking at the full corral, knees just beginning to soften. The job of this frame: the last second it is a sheep. Behind it and across the middle, a small round livestock corral of grey split rails on flat pale ground, packed rail to rail with round dry tan tumbleweeds, each about as big as a sheep, all perfectly still. Right of centre, facing camera, one plank gate hinged on its right post, a wooden drop bar, a knotted rope at dog height, the gate shut, the bar down, the rope hanging straight. At the right edge a medium black-and-white border collie, no collar, no tag, no bandana, sits with its back to the corral, facing out of frame right. Clear open ground runs from the sheep to the gate. Light: low sun from beyond frame right, long shadows falling left. Dead still air, dust lying flat, one dry grass tuft upright. Lens and grade: locked camera one metre high, same axis, 70mm lens, deep focus, natural colour, real fur, real wool, ordinary calm animal faces, no people, no buildings, no other animals, no text, Grok Imagine style
```

**Tucked ball**
```
Photoreal cinematic 16:9 medium shot, one real sheep curled into a ball on flat pale ground at the left third of the frame, resting gently, legs folded in under the wool, chin tucked, its full round cream fleece making one almost perfect sphere the size of a tumbleweed. One pale ear tip shows. Real dense dusty wool, comfortable, unhurt, not a toy. The job of this frame: a sheep doing a good impression of a tumbleweed. Behind it and across the middle, a small round livestock corral of grey split rails on flat pale ground, packed rail to rail with round dry tan tumbleweeds, each about as big as a sheep, all perfectly still. Right of centre, facing camera, one plank gate hinged on its right post, a wooden drop bar, a knotted rope at dog height, the gate shut, the bar down, the rope hanging straight. At the right edge a medium black-and-white border collie, no collar, no tag, no bandana, sits with its back to the corral, facing out of frame right. Light: low sun from beyond frame right, long shadows falling left. Dead still air, dust lying flat, one dry grass tuft upright. Lens and grade: locked camera one metre high, same axis, 70mm lens, deep focus, natural colour, real fur, real wool, ordinary calm animal faces, no people, no buildings, no other animals, no text, Grok Imagine style
```

**Last frame**
```
Same medium frame, same camera, same light. The ground at the left third, where the sheep stood, is empty. The gate right of centre is shut, the bar down in its notch, the rope hanging straight. Just inside the rail, left of the gate, the same sheep in full round cream fleece stands on all four feet, shoulder to shoulder with the tumbleweeds, one dry stalk sticking out of its closed mouth, one bite missing from the tumbleweed beside it. A medium black-and-white border collie, no collar, no tag, no bandana, sits at the right edge with its back to the corral, facing out of frame right, not turning. Dead still air, dust lying flat, one dry grass tuft upright. No people, no buildings, no other animals, no text, photoreal, Grok Imagine style
```

**Gemini Omni**
```
10 seconds, locked camera, silent, photoreal. Seconds 0 to 2: the sheep folds its legs, lowers itself gently and curls into a round ball of wool. Seconds 2 to 4: the wool ball rolls slowly along the ground toward frame right and stops just left of the shut gate, clear of its swing. Second 4: the collie turns its head, gets up, takes the knotted rope in its teeth and steps back to the right; the bar lifts and the gate opens outward to the right. Second 5: the wool ball rolls in among the tumbleweeds. The collie lets go and the gate swings shut. Second 6: the wooden bar drops into its notch. The collie turns its back and sits. Seconds 6 to 8: inside the rail the ball unfolds into a standing sheep. Second 8: it takes one bite of the tumbleweed beside it; the tumbleweed shakes once. Seconds 8 to 10: it chews. The dog does not turn. No wind. No bouncing, no cartoon motion, no camera move.
```

**Sound**
```
0:20–0:26 nothing.
0:26 the same flat wooden knock as 0:14, same level.
0:28 one dry crunch, close.
0:30 hard cut. Nothing after it.
```

**Prompt variations**
- The ball becomes a cartoon or a cotton ball → `real dense wool with dust on it, one pale ear tip showing`
- The sheep falls or tumbles hard → `folds its legs, lowers itself gently, rolls slowly`
- The ball bounces → `stays on the ground, slow even roll`
- The dog checks the sheep at the bite → `sits with its back to the corral, does not turn`
- The bite is unreadable → `one stalk sticking out of its mouth, the tumbleweed beside it shakes once`
