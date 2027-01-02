import { DEFAULT_VIEWPORT_WIDTH } from '../config/index.ts';

/** Frozen enum of device classes driving adaptive layout and 10-foot living-room ergonomics. */
export const CLIENT_CLASS = Object.freeze({
  tv: 'tv',
  console: 'console',
  desktop: 'desktop',
  tablet: 'tablet',
  mobile: 'mobile',
} as const);

/** Device class driving adaptive layout and 10-foot living-room ergonomics. */
export type ClientClass = (typeof CLIENT_CLASS)[keyof typeof CLIENT_CLASS];

/** Runtime guard verifying whether an unknown value is a valid `ClientClass`. */
export function isClientClass(value: unknown): value is ClientClass {
  return (
    value === CLIENT_CLASS.tv ||
    value === CLIENT_CLASS.console ||
    value === CLIENT_CLASS.desktop ||
    value === CLIENT_CLASS.tablet ||
    value === CLIENT_CLASS.mobile
  );
}

/** Frozen enum of primary input modalities for hit-target and navigation-chrome selection. */
export const INPUT_MODE = Object.freeze({
  dpad: 'dpad',
  pointer: 'pointer',
  touch: 'touch',
} as const);

/** Primary input modality for hit-target and navigation-chrome selection. */
export type InputMode = (typeof INPUT_MODE)[keyof typeof INPUT_MODE];

/** Runtime guard verifying whether an unknown value is a valid `InputMode`. */
export function isInputMode(value: unknown): value is InputMode {
  return (
    value === INPUT_MODE.dpad ||
    value === INPUT_MODE.pointer ||
    value === INPUT_MODE.touch
  );
}

/** Device capability context fed into the deterministic Display Matrix. */
export interface DeviceContext {
  readonly clientClass: ClientClass;
  readonly inputMode: InputMode;
}

/** Detects coarse-pointer vs fine-pointer `DeviceContext` using CSS media queries with zero `userAgent` leakage. */
export function detectDeviceContext(): DeviceContext {
  if (typeof window === 'undefined') {
    return { clientClass: CLIENT_CLASS.desktop, inputMode: INPUT_MODE.pointer };
  }

  const isCoarse = Boolean(window.matchMedia?.('(pointer: coarse)').matches);
  const width = window.innerWidth || DEFAULT_VIEWPORT_WIDTH;
  return isCoarse
    ? {
        clientClass: width < 640 ? CLIENT_CLASS.mobile : CLIENT_CLASS.tablet,
        inputMode: INPUT_MODE.touch,
      }
    : { clientClass: CLIENT_CLASS.desktop, inputMode: INPUT_MODE.pointer };
}

/** Returns true when the user prefers reduced motion via CSS media query (`window.matchMedia`). */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;

  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}
