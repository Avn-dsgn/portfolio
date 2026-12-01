// Graphic cursor trail controls. The SVGs are original geometry based on the
// site's Swiss/Bauhaus visual reference; edit these groups to change cadence.
window.graphicTrailConfig = Object.freeze({
  minWidth: 600,
  spacing: 54,
  lifetime: [700, 1100],
  size: [35, 85],
  largeSize: 110,
  maxVisible: 9,
  maxTurn: 30,
  textClearance: 18,
  groups: [
    ['radial-eight', 'radial-sixteen', 'radial-alternating', 'radial-cut', 'asterisk-heavy', 'asterisk-fine', 'star-twelve'],
    ['cross-plus', 'cross-outline', 'cross-checker', 'cross-organic', 'star-four-blue', 'star-four-white', 'star-outline', 'flower-four', 'flower-petals', 'flower-pinwheel'],
    ['orbit-overlap', 'orbit-stack', 'open-rings', 'spiral', 'arc-stack', 'bauhaus-halves', 'bauhaus-quarters'],
    ['checker-cross', 'checker-step', 'step-arrow', 'modular-corners', 'diagonal-bars', 'line-stack', 'dot-matrix', 'dot-and-bars', 'type-asterisk'],
  ],
});
