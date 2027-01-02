/** Frozen bare element IDs for Layout Inspector controls and live readout elements. */
export const INSPECTOR_ELEMENT_ID = Object.freeze({
  readoutLeaks: 'inspector-readout-leaks',
  strictToggle: 'inspector-strict-toggle',
  strictReason: 'inspector-strict-reason',
  widthInput: 'inspector-width',
  heightInput: 'inspector-height',
  rotateButton: 'inspector-rotate-btn',
  scaleRange: 'inspector-scale-range',
  scaleValue: 'inspector-scale-value',
  readoutMode: 'inspector-readout-mode',
  readoutChrome: 'inspector-readout-chrome',
  readoutCols: 'inspector-readout-cols',
  readoutHero: 'inspector-readout-hero',
  readoutStrict: 'inspector-readout-strict',
} as const);

/** Bare element ID union for Layout Inspector controls and readouts. */
export type InspectorElementId = (typeof INSPECTOR_ELEMENT_ID)[keyof typeof INSPECTOR_ELEMENT_ID];

const INSPECTOR_ELEMENT_ID_SET: ReadonlySet<unknown> = new Set(Object.values(INSPECTOR_ELEMENT_ID));

/** Runtime guard verifying whether an unknown value is a valid `InspectorElementId`. */
export function isInspectorElementId(value: unknown): value is InspectorElementId {
  return INSPECTOR_ELEMENT_ID_SET.has(value);
}

/** Coupled data-attribute target definitions for Layout Inspector interactive controls. */
export const INSPECTOR_DATA_TARGET = Object.freeze({
  layoutPreset: Object.freeze({
    attr: 'data-layout-preset',
    selector: 'button[data-layout-preset]',
    datasetKey: 'layoutPreset',
  }),
} as const);
