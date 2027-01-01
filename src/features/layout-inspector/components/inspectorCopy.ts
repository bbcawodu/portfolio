/** Typed i18n key catalog for the Layout & Device Dogfooding Inspector. */
export const INSPECTOR_LABEL_KEY = Object.freeze({
  dialogAria: 'inspector.dialogAria',
  eyebrow: 'inspector.eyebrow',
  title: 'inspector.title',
  closeAria: 'inspector.closeAria',
  strictLabel: 'inspector.strictLabel',
  strictHint: 'inspector.strictHint',
  strictToggleOn: 'inspector.strictToggleOn',
  strictReasonLocked: 'inspector.strictReasonLocked',
  presetsLabel: 'inspector.presetsLabel',
  dimsLabel: 'inspector.dimsLabel',
  rotateAria: 'inspector.rotateAria',
  rotateCta: 'inspector.rotateCta',
  scaleLabel: 'inspector.scaleLabel',
  scaleAria: 'inspector.scaleAria',
  readoutLabel: 'inspector.readoutLabel',
  sweepCta: 'inspector.sweepCta',
  sweepReady: 'inspector.sweepReady',
} as const);

export type InspectorLabelKey = (typeof INSPECTOR_LABEL_KEY)[keyof typeof INSPECTOR_LABEL_KEY];

export type InspectorLabelTranslator = (key: InspectorLabelKey) => string | undefined;

export function isInspectorLabelKey(value: unknown): value is InspectorLabelKey {
  return (
    typeof value === 'string' && Object.values(INSPECTOR_LABEL_KEY).some((key) => key === value)
  );
}

/** Canonical English copy defaults for the Layout & Device Dogfooding Inspector. */
export const DEFAULT_INSPECTOR_LABELS: Readonly<Record<InspectorLabelKey, string>> = Object.freeze({
  [INSPECTOR_LABEL_KEY.dialogAria]: 'Layout & Device Dogfooding Inspector',
  [INSPECTOR_LABEL_KEY.eyebrow]: 'RFC-005 Live Dogfooding · Shift+D',
  [INSPECTOR_LABEL_KEY.title]: 'Layout & Device Inspector',
  [INSPECTOR_LABEL_KEY.closeAria]: 'Close layout inspector',
  [INSPECTOR_LABEL_KEY.strictLabel]: '1. Strict Binding (Auto)',
  [INSPECTOR_LABEL_KEY.strictHint]:
    'Locks to live container geometry; unlock to dogfood presets & scale.',
  [INSPECTOR_LABEL_KEY.strictToggleOn]: 'Auto: ON',
  [INSPECTOR_LABEL_KEY.strictReasonLocked]:
    'Viewport controls are locked to live browser size while Auto: ON. Switch to Auto: OFF to test device presets, custom dimensions, or the 0 → 1 scale scrubber.',
  [INSPECTOR_LABEL_KEY.presetsLabel]: '2. DeviceContext Presets',
  [INSPECTOR_LABEL_KEY.dimsLabel]: '3. Exact W × H, Rotate & 0 → 1 Continuous Scrub',
  [INSPECTOR_LABEL_KEY.rotateAria]: 'Swap simulated width and height',
  [INSPECTOR_LABEL_KEY.rotateCta]: '⇄ Rotate',
  [INSPECTOR_LABEL_KEY.scaleLabel]: '0 → 1 Scale Scrubber',
  [INSPECTOR_LABEL_KEY.scaleAria]: 'Continuous 0 to 1 layout scale scrubber',
  [INSPECTOR_LABEL_KEY.readoutLabel]: '4. Live Matrix Readout',
  [INSPECTOR_LABEL_KEY.sweepCta]: 'Run 0→1 Sweep',
  [INSPECTOR_LABEL_KEY.sweepReady]:
    'Ready — click Run 0→1 Sweep to audit 9 continuous scale samples live.',
});

/** Resolves an inspector copy label via optional translator `t` with canonical English fallback. */
export function resolveInspectorLabel(
  key: InspectorLabelKey,
  t?: InspectorLabelTranslator,
): string {
  return t?.(key) ?? DEFAULT_INSPECTOR_LABELS[key];
}
