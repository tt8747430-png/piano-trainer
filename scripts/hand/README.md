# The 3D piano's hands

`build-hand.py` builds the hands in `packages/ui/src/music/piano-hands/assets/` from MakeHuman (CC0). After it, run
`node scripts/hand-poses.mjs` to solve the pose table (`hand-poses.json`) for the new mesh.

## Sources

| What               | Where                                                                                                                                                   | SHA-256                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| MPFB 2.0.18 source | `https://github.com/makehumancommunity/mpfb2/archive/refs/tags/v2.0.18.tar.gz`                                                                          | `2909fdf3de140d7ba13b024f3316e8c9862b312d80b39469dfeaba25af30d1c8` |
| Used from it       | `src/mpfb/data/3dobjs/base.obj`, `src/mpfb/data/rigs/standard/weights.default.json`, `src/mpfb/data/targets/hands/r-hand-fingers-length-incr.target.gz` |                                                                    |
| Blender, headless  | `bpy` 5.3.1 from PyPI, Python 3.13                                                                                                                      |                                                                    |
| Compression        | `gltfpack` 0.25.0 from npm, run through `npx`                                                                                                           |                                                                    |

Licences, read before use: MPFB's `LICENSE.md` part C and `LICENSE.ASSETS.md` put the base mesh, rigs and weights
under CC0 1.0; `base.obj`'s header says "explicitly released as CC0 in september 2020"; `weights.default.json`'s
`license` is `CC0`. The skin is painted by the script, so no MakeHuman skin texture is used.

## Run

```sh
uv venv --python 3.13 <venv>
uv pip install --python <venv>/bin/python bpy==5.3.1 numpy pillow
curl -L -o mpfb2.tar.gz https://github.com/makehumancommunity/mpfb2/archive/refs/tags/v2.0.18.tar.gz
tar xzf mpfb2.tar.gz
<venv>/bin/python -I scripts/hand/build-hand.py --data mpfb2-2.0.18/src/mpfb/data --out packages/ui/src/music/piano-hands/assets
node scripts/hand-poses.mjs
```

## What it does

1. Reads the base mesh (decimetres, to metres) and the right hand's joint cubes, and turns the hand into the frame
   the app's rig expects: fingers along −Y, the back of the hand +X, the thumb toward −Z.
2. Lengthens the fingers with MakeHuman's own finger-length slider (`r-hand-fingers-length-incr`, CC0), set per
   finger by the skin weights: thumb, index and middle 0.5, ring 0.7, little finger 0.9.
3. Cuts the hand 35 mm behind the wrist joint, keeping faces whose weights are the hand's and forearm's, and caps
   the cut with a fan.
4. Maps MakeHuman's default-rig bones to the 25 WebXR joint names (`finger2-1.R` → `index-finger-phalanx-proximal`,
   `metacarpal1.R` → `index-finger-metacarpal`, the forearm's bones → `wrist`), placing each joint at its cube and
   adding the tips (`joint-r-finger-*-4`). Every joint is a child of the armature, with no rotation.
5. Keeps MakeHuman's UV seams, scales the islands evenly and packs them into one square.
6. Subdivides with Blender (Catmull-Clark; weights and UVs carried): level 2 is 53,536 triangles a hand, level 1
   13,384 (the light pair, for slow devices).
7. Paints the skin (S3): no photo; rosier tips and knuckles, warm between the fingers, plain lighter nails, lighter
   palms. `skin.webp` multiplies the app's skin tone; `skin-gloss.webp` holds roughness in green (glossy nails).
8. Writes each glb, mirrors it for the left hand, and compresses it with gltfpack (`-cc`, positions and UVs kept as
   floats so the rig reads metres).
