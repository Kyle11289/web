# CD wave gallery — 04.12.2026

Integrated into “30 CA KHÚC. MỘT THẾ GIỚI.” from the owner-supplied `cd-wave-gallery-standalone.html` in Downloads. The original jewel-case geometry, optical hub, clear-plastic shaders, wave transforms, drag inertia, lid animation and orbit interaction are retained in `src/cd-wave-scene.js`.

The Radiohead catalogue and procedural artwork have been replaced with the existing 30-track HVL catalogue. Each disc uses the HVL album cover, with existing individual artwork for WTF BBY, Xa Xôi, Oanh M = Thuoc and Nhìn Kẻ Thù Của Tao. Neither N0L4B3L logo is used in this gallery.

The scene is scoped to its section, lazy-loaded near the viewport, suspended offscreen, and disposed on unmount. Wheel scrolling over the canvas browses the CDs and prevents page scrolling in gallery mode; scrolling outside the canvas reads the magazine normally. Browser Ctrl+wheel zoom is preserved. Dragging and keyboard Left/Right also browse. Clicking a case opens the lid and spins the printed disc; clicking empty canvas or Escape returns and stops audio. Clicking the selected case or Space pauses/resumes. There are no visible gallery buttons, select dropdown, small annotations, search field or text track index. Portrait camera distance accounts for the full width of an opened lid.

The background fades from the light editorial paper to black and back according to the gallery’s position in the viewport. The WebGL canvas is transparent so it does not retain a rectangular black boundary. The hidden player uses the nine correct local music video audio sources mapped in `src/cd-wave-media.js`. Other tracks have no local audio and must not play a substitute song. Leaving the canvas viewport stops playback.

Validation: production build, 30-track catalogue/search tests, camera-fit checks, desktop and mobile visual checks, case selection, opening/closing and return interaction.
