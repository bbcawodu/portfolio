/** Frozen DOM selectors for Layout Inspector controls and live readout elements. */
export const INSPECTOR_SELECTOR = Object.freeze({
  readoutLeaks: '#inspector-readout-leaks',
  strictToggle: '#inspector-strict-toggle',
  strictReason: '#inspector-strict-reason',
  widthInput: '#inspector-width',
  heightInput: '#inspector-height',
  rotateButton: '#inspector-rotate-btn',
  scaleRange: '#inspector-scale-range',
  scaleValue: '#inspector-scale-value',
  readoutMode: '#inspector-readout-mode',
  readoutChrome: '#inspector-readout-chrome',
  readoutCols: '#inspector-readout-cols',
  readoutHero: '#inspector-readout-hero',
  readoutStrict: '#inspector-readout-strict',
  layoutPresetButton: 'button[data-layout-preset]',
} as const);
