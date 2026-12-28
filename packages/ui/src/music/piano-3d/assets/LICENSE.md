# The hands: MakeHuman, CC0 1.0

`right.glb`, `left.glb`, `right-light.glb`, `left-light.glb`, `skin.webp` and `skin-gloss.webp` are built by
`scripts/hand/build-hand.py` from the MakeHuman base mesh and its default rig's weights, as shipped in MPFB 2.0.18
(`src/mpfb/data/3dobjs/base.obj`, `src/mpfb/data/rigs/standard/weights.default.json`), with MakeHuman's finger-length
slider (`src/mpfb/data/targets/hands/r-hand-fingers-length-incr.target.gz`).

MPFB's licence (`LICENSE.md`, part C): "The assets are defined as any data contributing to the output from MPFB.
This includes: The base mesh and proxies … Targets and modifiers … Rigs, poses and expressions … These assets have been released under CC0
1.0 Universal." `base.obj` itself says: "This asset was explicitly released as CC0 in september 2020", copyright
holders at the release Data Collection AB, Joel Palmius and Jonas Hauquier. `weights.default.json` gives its licence
as "CC0".

The skin is painted by the build script; no photographic texture is used.

CC0 1.0 Universal: https://creativecommons.org/publicdomain/zero/1.0/legalcode
