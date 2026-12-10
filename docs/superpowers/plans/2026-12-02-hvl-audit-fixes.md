# HVL audit corrections

Continue the accepted full-site audit while retaining the existing magazine identity and desktop priority. Read-only backups of the previous entries are in docs/backups.

- [x] Use one React tree for both index.html and hvl.html, preserving incumbent HTML copy and emitting both production entries.
- [x] Fix initial fragment navigation, panorama keyboard/touch guidance, offscreen CD pause and truthful chapter loading.
- [x] Match water shader object-position; check the crop calculation with a focused regression test.
- [x] Optimize shipping media without deleting original files; replace the small WTF artwork with a verified higher-resolution source.
- [x] Add compact chapter navigation, tighten excessive spacing, remove repeated exposition, name the actual chapter-1 tracks.
- [x] Build and test both entries and real UI states on desktop/mobile; complete independent finish review.

## Verification evidence

- Vite production build emits both public HTML entries using the same React bundle. Focused build-entry, crop, six-face EAC, archive/search and web-media tests pass. Duration checks compare all ten original/web videos within 0.2 seconds; MP4 metadata precedes media data for progressive playback.
- Original ten videos: 627.0 MB decimal. Web copies: 303.1 MB (51.7% smaller). Complete dist: approximately 315.6 MB, down from the audit's approximately 673 MB. All original files remain untouched. Three.js is dynamically loaded; Vite still reports its >500 kB chunk warning.
- WTF artwork is extracted at 00:12 from the existing user video Wtf Bby I'm Lit - MCK.mp4, saved as images/wtf-bby-cover.jpg (1920×1080; the centered square crop contains approximately 900px artwork). The original 280px image remains in images but is excluded from the bundle.
- Desktop 1440×900: chapter menu selection and active section, Escape returning focus, CD selection/play and offscreen pause, two-column editorial layout, correctly projected EAC panorama and arrow-key look-around. Mobile 390×844: chapter menu, initial chapter-03 reload aligned at 92px below fixed nav, CD layout, unaccented search, empty results and recovery to all 30 tracks. No browser console errors during these checks.
- Initial fragments remain aligned through font/gallery layout changes until the reader takes control. Browser scroll restoration is manual to prevent a stale reload position overriding the requested fragment.
- Current captures: .impeccable/review/audit-fixes (panorama at restored user viewport 1100×900). Fresh independent reviewer returned SHIP for the accepted audit-correction scope, with no material corrections requested. No Safari, physical touch-device, slow-network simulation or full WCAG conformance claim.
