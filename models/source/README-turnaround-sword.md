# HVL sword — reference reconstruction

The user supplied the front/back/side sheet and three additional physical/sculpt/detail photographs on 4 December 2026. Copies are stored here as `hvl-sword-turnaround-reference.png`, `hvl-sword-physical-reference.png`, `hvl-sword-sculpt-reference.png` and `hvl-sword-hilt-reference.png`. The primary sheet determines silhouette and proportions; the other images guide black polished steel and overlapping armour detail.

`../../scripts/build-turnaround-sword.py` retains the small organic guard from the sheet silhouette and its front/reverse detail. `../../scripts/sword_gauntlet.py` builds a clean diamond blade, solid forearm core, six thick overlapping spiral armour shells, bevelled palm, individual metacarpal shields, five separate articulated digits with joints and overlapping phalanx plates, and small lateral armour points. These are explicit closed 3D parts, replacing the first attempt's image-relief grip. Their exact curves and intermediate surfaces remain reconstructed, not a scan or manufacturing geometry.

Run with installed Blender:

    blender --background --factory-startup --python scripts/build-turnaround-sword.py

Outputs: `../hvl-turnaround-sword.glb`, `hvl-turnaround-sword.blend`, `hvl-turnaround-sword.json`, `../../images/hvl-turnaround-sword-poster.png`, `../../images/hvl-turnaround-studio.hdr`.

The poster is rendered in Blender from this mesh, not an AI-created replacement photograph. Guard albedo/normal maps are deterministic derived textures embedded in the GLB; the blade, armour, joints and edges have separate PBR materials. The HDR is a procedural studio with white/cool key strips and restrained red rim strips. No external generated artwork, paid model service or new application dependency was used. Old sword source/assets remain preserved and are excluded from the active asset bundle.

Validation: Blender manifold and dimensions assertions; GLB/PBR/proportion/volume/size checks in `tests/sword-asset.test.mjs`; actual browser load, pointer/keyboard rotation and controls; Vite production entry build. See `docs/superpowers/plans/2026-12-04-sword-refresh.md` for scope and final review status.
