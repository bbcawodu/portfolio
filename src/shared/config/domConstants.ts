/** Frozen enum of WAI-ARIA state attributes managed by interactive controllers. */
export const ARIA_ATTR = Object.freeze({
  selected: 'aria-selected',
  expanded: 'aria-expanded',
  hidden: 'aria-hidden',
  labelledby: 'aria-labelledby',
} as const);

/** WAI-ARIA state attribute name. */
export type AriaAttr = (typeof ARIA_ATTR)[keyof typeof ARIA_ATTR];

/** Runtime guard verifying whether an unknown value is a valid `AriaAttr`. */
export function isAriaAttr(value: unknown): value is AriaAttr {
  return (
    value === ARIA_ATTR.selected ||
    value === ARIA_ATTR.expanded ||
    value === ARIA_ATTR.hidden ||
    value === ARIA_ATTR.labelledby
  );
}

/** Frozen enum of keyboard event `key` discriminants used across navigation and modal guards. */
export const KEYBOARD_KEY = Object.freeze({
  escape: 'Escape',
  tab: 'Tab',
  arrowRight: 'ArrowRight',
  arrowLeft: 'ArrowLeft',
  arrowUp: 'ArrowUp',
  arrowDown: 'ArrowDown',
  home: 'Home',
  end: 'End',
} as const);

/** Keyboard event `key` discriminant. */
export type KeyboardKey = (typeof KEYBOARD_KEY)[keyof typeof KEYBOARD_KEY];

/** Runtime guard verifying whether an unknown value is a valid `KeyboardKey`. */
export function isKeyboardKey(value: unknown): value is KeyboardKey {
  return (
    value === KEYBOARD_KEY.escape ||
    value === KEYBOARD_KEY.tab ||
    value === KEYBOARD_KEY.arrowRight ||
    value === KEYBOARD_KEY.arrowLeft ||
    value === KEYBOARD_KEY.arrowUp ||
    value === KEYBOARD_KEY.arrowDown ||
    value === KEYBOARD_KEY.home ||
    value === KEYBOARD_KEY.end
  );
}
