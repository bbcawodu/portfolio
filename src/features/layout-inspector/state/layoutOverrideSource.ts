/** Frozen enum of override sources for the deterministic Display Matrix. */
export const LAYOUT_OVERRIDE_SOURCE = Object.freeze({
  api: 'api',
  query: 'query',
  none: 'none',
} as const);

/** Source of an active layout override when strict automatic binding is unlocked. */
export type LayoutOverrideSource =
  (typeof LAYOUT_OVERRIDE_SOURCE)[keyof typeof LAYOUT_OVERRIDE_SOURCE];

/** Runtime guard verifying whether an unknown value is a valid `LayoutOverrideSource`. */
export function isLayoutOverrideSource(value: unknown): value is LayoutOverrideSource {
  return (
    value === LAYOUT_OVERRIDE_SOURCE.api ||
    value === LAYOUT_OVERRIDE_SOURCE.query ||
    value === LAYOUT_OVERRIDE_SOURCE.none
  );
}
