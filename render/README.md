# Aurel Engineering renders

Everything here is generated from the residence's electrical plan (`public/assets/electrical-plan.png`). The plan's
coordinates (px of that drawing, 1 px = 1 cm) are written into the scripts, so every render describes the same building.

| Script | Makes |
| --- | --- |
| `residence.py` + `build-residence.mjs` | The daylight cutaway still (case study outcome; fallback image for capability 05). |
| `walkthrough.py` + `build-walkthrough.mjs` | The lighting walkthrough for capability 05 (seven shots, about 26 s). |
| `interiors.py` | Furniture, joinery and materials for the walkthrough. Run by `walkthrough.py`; do not run it alone. |

## The lighting walkthrough

**What it shows.** The house at blue hour, lit only by the fittings on the electrical drawing, each at its drawing
position: recessed downlights, the living-room and dining pendants, the bathroom ceiling lights, and the wall lights
(living room, and either side of each bed head). No cove, LED-strip or under-cabinet lighting is modelled, because the
drawing has none. If the real design includes them, add them to `DOWNLIGHTS` / `PENDANTS` / `WALL_LIGHTS` in
`walkthrough.py` (and to the drawing).

**Shots** (fixed; the website's chapter times depend on them):
`0 overview` (lights come on room by room) · `1 living` · `2 dining` · `3 bedroom` · `4 kitchen` · `5 hall` · `6 closing`.

### Render on a GPU machine (recommended for final quality)

The machine this was built on (4-thread 2015 laptop CPU, Intel HD 530, ~1 GB free RAM) can render the Eevee version and
single test stills, but not the path-traced (Cycles) version in reasonable time. For the final film:

1. **Hardware:** an NVIDIA RTX card (8 GB VRAM or more) is ideal; any recent NVIDIA (CUDA/OptiX) or AMD (HIP) GPU works.
   16 GB system RAM.
2. **Blender:** 3.6 LTS (tested API level: 2.83; 3.6 keeps the same Python names). Blender 4.x renamed some material
   inputs and is not supported by these scripts as written.
3. **Copy** the `web/` folder (or just `web/render/`), install ffmpeg, then from `web/`:

   ```
   node render/build-walkthrough.mjs --engine cycles --samples 256 --width 1920
   ```

   This renders all 744 frames (denoised) into `render/out/walkthrough/`, then writes the web files to
   `public/assets/engineering/walkthrough/` (always encoded at 1280 × 720 and 854 × 480 for the site).
   Rough time: 20–60 s per frame on an RTX 3070-class GPU, so about 4–12 hours.

   To check quality first, render one still per shot:

   ```
   blender --background --factory-startup --python render/walkthrough.py -- render/out/test --test --engine cycles --samples 256 --width 1920
   ```

4. **Copy** `public/assets/engineering/walkthrough/` back into this project. The capability-05 card switches from the
   fallback still to the walkthrough automatically as soon as `poster.jpg` exists.

### Render on this machine (Eevee)

```
node render/build-walkthrough.mjs
```

About 1–1.5 hours for 744 frames at 1280 × 720. Close other applications first: a previous run was stopped by the system
for lack of memory. To resume after an interruption, render only the missing shots and then compose:

```
blender --background --factory-startup --python render/walkthrough.py -- render/out/walkthrough --shots 3,4,5,6 --samples 40 --width 1280
node render/build-walkthrough.mjs --compose
```

Never mix frames from different versions of the scene in `render/out/walkthrough/`. It currently holds partial frames
from the previous, simpler scene (shots 0–2 and part of 3): render all seven shots before composing, which overwrites
them.

### Known limits

- Furniture and fittings are modelled procedurally in the scripts (no third-party assets), so they are simplified
  compared with a commercial model library. To go further, replace pieces in `interiors.py` with licensed models
  (e.g. imported `.blend`/`.glb` files) at the same positions.
- Eevee 2.83's irradiance bake breaks on the sheer curtains; they are kept out of the bake (`SHEERS` collection) and
  still render. Cycles does not need the bake.
