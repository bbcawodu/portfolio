/** Frozen enum of canonical display layout modes produced by the deterministic Display Matrix. */
export const DISPLAY_LAYOUT_MODE = Object.freeze({
  'tv-10ft': 'tv-10ft',
  'tv-compact': 'tv-compact',
  'mobile-compact': 'mobile-compact',
  'tablet-split': 'tablet-split',
  'desktop-standard': 'desktop-standard',
  'desktop-wide': 'desktop-wide',
} as const);

/** Canonical display layout modes produced by the deterministic Display Matrix. */
export type DisplayLayoutMode = (typeof DISPLAY_LAYOUT_MODE)[keyof typeof DISPLAY_LAYOUT_MODE];

/** Ordered tuple of valid Display Matrix mode identifiers. */
export const DISPLAY_LAYOUT_MODES: ReadonlyArray<DisplayLayoutMode> = Object.freeze([
  DISPLAY_LAYOUT_MODE['tv-10ft'],
  DISPLAY_LAYOUT_MODE['tv-compact'],
  DISPLAY_LAYOUT_MODE['mobile-compact'],
  DISPLAY_LAYOUT_MODE['tablet-split'],
  DISPLAY_LAYOUT_MODE['desktop-standard'],
  DISPLAY_LAYOUT_MODE['desktop-wide'],
]);

/** Type guard checking whether an unknown value is a valid `DisplayLayoutMode`. */
export function isDisplayLayoutMode(value: unknown): value is DisplayLayoutMode {
  return typeof value === 'string' && DISPLAY_LAYOUT_MODES.some((mode) => mode === value);
}
