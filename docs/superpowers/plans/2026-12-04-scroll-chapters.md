# Scroll-driven chapter entrances

Reference: https://www.youtube.com/watch?v=uyWj-rYX2u8, seconds 5–10.
The user chose chapter transitions within the continuous E-magazine.

- Focal moment: a centered chapter name moves upward as its cover rises from below and opens to the viewport. The essay follows without a route change or scroll lock.
- Continuity: use the same media element throughout; preserve videos, sound/pause controls, the panorama and anchor destinations. Remove the old timed chapter title sequences so they do not compete.
- Feedback: native scrolling controls progress in both directions; no added navigation controls.
- Budget: reuse the existing scroll RAF, update only visible chapter CSS transforms/opacity, no animation dependency. Three chapter openings only. Offscreen media keep their existing pause behavior.
- Reduced motion / fallback: ordinary title followed by full-width cover, no sticky travel. Keep all content readable before enhancement runs.
- Verification: progress boundaries and reversal, production entries, desktop visual stages, keyboard/deep links, mobile and reduced-motion stylesheet fallback.
