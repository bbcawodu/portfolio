/** Device class driving adaptive layout and 10-foot living-room ergonomics. */
export type ClientClass = 'tv' | 'console' | 'desktop' | 'tablet' | 'mobile';

/** Primary input modality for hit-target and navigation-chrome selection. */
export type InputMode = 'dpad' | 'pointer' | 'touch';

/** Device capability context fed into the deterministic Display Matrix. */
export interface DeviceContext {
  readonly clientClass: ClientClass;
  readonly inputMode: InputMode;
}

/** Detects coarse-pointer vs fine-pointer `DeviceContext` using CSS media queries with zero `userAgent` leakage. */
export function detectDeviceContext(): DeviceContext {
  if (typeof window === 'undefined') return { clientClass: 'desktop', inputMode: 'pointer' };

  const isCoarse = Boolean(window.matchMedia?.('(pointer: coarse)').matches);
  const width = window.innerWidth || 1280;
  return isCoarse
    ? { clientClass: width < 640 ? 'mobile' : 'tablet', inputMode: 'touch' }
    : { clientClass: 'desktop', inputMode: 'pointer' };
}

/** Returns true when the user prefers reduced motion via CSS media query (`window.matchMedia`). */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;

  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}
