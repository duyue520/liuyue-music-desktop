# Liuyue Theme Stage Design

## Goal

Create an immersive player stage that belongs to the active Liuyue theme while remaining smooth on ordinary Windows 10/11 PCs. The player stays free, offline-friendly, and uses only bundled original or appropriately licensed theme assets.

## Experience

- The existing active theme image fills the playback stage background.
- A contrast overlay keeps album art, title, controls, and lyrics readable.
- The stage uses the active theme variables for accent, meter, focus, and lyric states.
- A compact visualizer responds to audio only when audio visualization is enabled.
- The stage keeps the existing player detail, lyric, comment, and fullscreen behaviors intact.

## Motion Levels

- Balanced is the default: subtle artwork float, lyric transitions, and low-cost visualizer motion.
- Enhanced activates automatically on devices that meet conservative capability thresholds. It adds depth, light trails, and denser visualizer bars.
- Performance mode disables optional motion while preserving the layout and all controls.
- Users can override automatic selection in settings. Reduced-motion preferences always use performance mode.

## Boundaries

- No anime character art, third-party music service imagery, remote image requests, or opaque scripts.
- No WebGL or 3D dependency in the first stage. The visualizer uses existing audio data and CSS/canvas-friendly primitives.
- Dynamic effects use requestAnimationFrame, pause while the player detail is hidden, and release listeners on unmount.

## Validation

- Unit-test capability selection and reduced-motion behavior.
- Verify stage markup uses active theme variables rather than hard-coded theme assets.
- Run lint, renderer build, and real Electron screenshots for balanced and enhanced modes.
