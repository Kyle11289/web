# Sword refresh implementation plan

**Status:** Stopped at the user's request. The user clarified with the gold sword screenshot that the intended original is `models/k1.glb` (`golden_dagger_3d_model`), not the previously selected black reconstruction. The active model now uses that original GLB unchanged, neutral studio lighting and a fallback rendered directly from it. The experimental reconstruction is retained as inactive work, excluded from the bundle. No fidelity-completion claim for that experiment. Layout and interaction controls remain available.

**Final follow-up:** On the user's explicit instruction, the red ambient light was moved from the sword's local box to a larger timeline background with a 72px desktop/56px mobile blur and transparent edge mask. The gold `k1.glb` loaded successfully in the browser (`ready=true`) and was visually matched to the user's screenshot. Original GLB SHA256: BD47C88F18F65D764693B0F56335F5403C293C086516C9F7A332C40C7C0931F8. No model export overwrites it. The new reconstruction review was interrupted as requested and is not a ship verdict.

**Goal:** Replace the old timeline sword with a real interactive 3D reconstruction of the supplied front/back/side sheet, with cinematic metal lighting and better desktop composition.

**Architecture:** Keep the existing React/model-viewer stack. Reconstruct a closed sculpted mesh from the front silhouette, derive thickness from the side view and project distinct front/back detail. Export a new GLB, source Blender file, transparent fallback render and HDR studio. Reuse existing four timeline texts and fonts; no new website effects outside this section.

**Reference:** User attachment codex-clipboard-cc0f152e-2ce3-4975-83ae-387f50bc8caa.png. Metal material, red rim lighting and floating/drag interaction explicitly requested. Depth is reconstructed from orthographic images, not a production CAD scan.

- [x] Preserve old assets; add reference and Blender reconstruction script. Check closed topology, dimensions, export and material.
- [x] Replace model/fallback/HDR references. Recompose desktop as a large center sculpture with four readable alternating milestones; mobile uses a separate full-size sculpture above the reading sequence.
- [x] Preserve drag/keyboard interaction, add visible rotate/reset controls and motion toggle, pause automatic motion while interacting/offscreen; honor reduced motion.
- [ ] Build, inspect actual desktop/mobile and model front/back, test controls, capture and independently review the scoped change.

**Validation:** Blender topology assertions and GLB output; Vite build and entry test; browser checks for actual model load, pointer/keyboard rotation, pause/reset, responsive overflow and readable copy. No unrelated redesign or new dependency.

## Evidence

- Closed reconstruction, 34,318 vertices / 34,310 faces, dimensions approximately 0.87 × 0.64 × 9.59 artwork units. New GLB 3.41 MB; separate front/reverse UV projection, PBR albedo and normal maps, polished steel metallic1/roughness0.21. Correct sRGB export verified after finding the initial dark export. Thin studio key and red rim reflections.
- Primary turnaround plus physical product/sculpt/hilt references preserved in models/source. Read README-turnaround-sword.md for provenance and reconstruction limits. Old asset/source files remain intact.
- Vite build, tests/sword-asset.test.mjs and tests/build-entry.test.mjs pass. Detector report in .impeccable/review/sword-refresh/detector.json has no findings.
- Browser: model ready=true, pointer drag changes view, arrow key on the focusable shadow image, rotate buttons and cumulative targets, detail/full/reset, pause/resume auto-rotate and float state, mobile 390px no document overflow; console errors empty. Mobile uses model above sequential reading. Reduced-motion behavior checked in code; physical touch and Safari not tested.
- Current review captures: desktop-upper.png, desktop-lower.png, desktop-detail.png, desktop-rotated.png, mobile-sword.png. desktop-section.png predates final color correction and has a fixed-nav clip artifact; mobile-copy.png did not capture the text state and is not review evidence.
- Fresh independent finish review pending. Artifact is a photograph-derived reconstruction; intermediate surfaces and small sculptural details are inferred, not an exact original CAD/scan.
