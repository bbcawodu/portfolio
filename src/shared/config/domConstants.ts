/** Frozen enum of WAI-ARIA state attributes managed by interactive controllers. */
export const ARIA_ATTR = Object.freeze({
  selected: 'aria-selected',
  expanded: 'aria-expanded',
  hidden: 'aria-hidden',
  labelledby: 'aria-labelledby',
  disabled: 'aria-disabled',
  checked: 'aria-checked',
} as const);

/** WAI-ARIA state attribute name. */
export type AriaAttr = (typeof ARIA_ATTR)[keyof typeof ARIA_ATTR];

/** Runtime guard verifying whether an unknown value is a valid `AriaAttr`. */
export function isAriaAttr(value: unknown): value is AriaAttr {
  return (
    value === ARIA_ATTR.selected ||
    value === ARIA_ATTR.expanded ||
    value === ARIA_ATTR.hidden ||
    value === ARIA_ATTR.labelledby ||
    value === ARIA_ATTR.disabled ||
    value === ARIA_ATTR.checked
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

/** Frozen enum of repeated DOM query selectors shared across interactive controllers. */
export const DOM_SELECTOR = Object.freeze({
  perspectivePanel: '[data-perspective-panel]',
  verifyAwsJwksBtn: '#btn-verify-aws-jwks',
} as const);

/** Shared DOM query selector string. */
export type DomSelector = (typeof DOM_SELECTOR)[keyof typeof DOM_SELECTOR];

/** Runtime guard verifying whether an unknown value is a valid `DomSelector`. */
export function isDomSelector(value: unknown): value is DomSelector {
  return (
    value === DOM_SELECTOR.perspectivePanel ||
    value === DOM_SELECTOR.verifyAwsJwksBtn
  );
}

/** Frozen enum of custom DOM event names dispatched by `@openwebclient/*` components. */
export const DOM_EVENT = Object.freeze({
  errorRecovery: 'sbc-error-recovery',
} as const);

/** Custom DOM event name. */
export type DomEvent = (typeof DOM_EVENT)[keyof typeof DOM_EVENT];

/** Runtime guard verifying whether an unknown value is a valid `DomEvent`. */
export function isDomEvent(value: unknown): value is DomEvent {
  return value === DOM_EVENT.errorRecovery;
}

/** Default desktop viewport width fallback (px) used by device detection and layout inspector. */
export const DEFAULT_VIEWPORT_WIDTH = 1280;

/** Frozen set of uppercase HTML tag names that own native text-editing keyboard input. */
export const EDITABLE_HTML_TAGS: ReadonlySet<string> = new Set(['INPUT', 'TEXTAREA', 'SELECT']);
