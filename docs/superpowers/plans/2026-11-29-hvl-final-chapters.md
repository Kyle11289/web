# HVL final chapters implementation plan

**Goal:** Complete chapter 3 through closing and credits from the supplied dossier.

**Architecture:** Extend the incumbent magazine with one shared React section tree. The legacy HTML mounts that tree into its final-chapters root; the main React app renders the same component. Preserve earlier media and effects, vary text columns and remove gray separators per the user's follow-up, and correct the contradictory description of the 23-track draft.

**Tech stack:** Existing React, Vite, Bootstrap, CSS, native details and existing video controls.

**Spec:** `F:/figma/HVL_EMagazine_Content_Dossier.docx`, pages 9–14; text extraction in `docs/source/HVL_EMagazine_Content_Dossier.txt`.

## Constraints

- Preserve Viaoda Libre headings, Be Vietnam Pro copy, established heading sizes, dark red accents and desktop priority.
- Use dossier editorial prose as prose; the freedom pull quote is editorial, not a statement attributed to MCK.
- Label chapter track choices as editorial selections, distinct from the official album order.
- Keep every video pause and mute control, reduced motion and offscreen playback behavior.
- Keep credits and source URLs. Archive metadata is the dossier snapshot dated 28 November 2026.

## Tasks

- [x] Add chapter data, all 30 track names, official source URLs and accent-insensitive archive search, with native Node assertions for real Vietnamese queries.
- [x] Build freedom, making-of, visual archive, collaboration stories, track archive and closing/credits in `src/FinalChapters.jsx`; style these sections in `src/final-chapters.css` and earlier text column changes in `src/sections.css`.
- [x] Integrate the shared component in both entry points, initialize existing motion correctly for each, and correct the old 23-track paragraph.
- [x] Verify desktop and mobile layouts, visual selection, details keyboard interaction, search and empty states, Spotify search URL construction, video controls, and no horizontal page overflow. Run build and inspect the actual rendered result.
- [x] Review the finished extension against the dossier and incumbent system, fixing material findings without redesigning earlier chapters.

## Verification and finish review

- Production Vite build and `node tests/chapter-data.test.mjs` passed on 29 November 2026.
- CUA browser checks: legacy and React mounting; 1440px desktop and 390px mobile; gallery selection; details click/Enter; `cam on`, `dao`, no match/reset search; new video pause/resume/mute and no native timeline; no document overflow.
- Independent finish reviewer disposition: **ship**, no material findings at the reviewed extension's scope. Reviewed code, dossier, provenance and five region screenshots under `.impeccable/review/`. Runtime interactions were verified by the implementer, not independently repeated by the reviewer.
- Screenshots are region evidence, not whole-page certification. The mobile search frame has a partially occluded heading from its scrolled position and validates the search result rather than heading clearance. Safari and external Spotify destinations were not exercised.
- Existing visual tokens/fonts are retained; no new visual identity or durable design-system change. Detector findings remain on the earlier legacy hero (eyebrow, tracking, contrast advisory), outside this extension. No new detector ignores were added.

## Asset provenance

- Existing user assets remain in their original paths.
- `images/hvl-trailer-world.jpg`: Antiantiart project photography, https://preview.antiantiart.com/project/hvl-360-album-trailer ; original image https://images.prismic.io/antiantiart/v97WP0kCVx5BOdos_18.png .
- `images/hvl-collective.jpg`: Cổ Động image reproduced by Marie Claire Vietnam, https://marieclaire.vn/hvl-cua-mck-cuon-bang-tua-lai-nhung-vet-xuoc-cuoc-tinh-va-hanh-trinh-di-tim-nghiem-vu-hoang-long .
- Visual inspiration: Spotify.Design by Stink Studios; Spotify Premium by Oddfellows. Their graphics and copy are not reused.
