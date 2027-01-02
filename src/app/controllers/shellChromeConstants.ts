import { SBC_EVENTS } from '@openwebclient/ui-tokens/events';

/** Frozen `sbc-*` custom DOM event names handled by the shell chrome controller. */
export const SHELL_CHROME_EVENT = Object.freeze({
  navigate: SBC_EVENTS.NAVIGATE,
  navUtility: SBC_EVENTS.NAV_UTILITY,
  personaChange: SBC_EVENTS.PERSONA_CHANGE,
  layoutInspectorSweep: SBC_EVENTS.LAYOUT_INSPECTOR_SWEEP,
  devToolsThemeChange: SBC_EVENTS.DEVTOOLS_THEME_CHANGE,
  devToolsLayoutStrict: SBC_EVENTS.DEVTOOLS_LAYOUT_STRICT_CHANGE,
  devToolsLayoutMode: SBC_EVENTS.DEVTOOLS_LAYOUT_MODE_CHANGE,
  devToolsLayoutScale: SBC_EVENTS.DEVTOOLS_LAYOUT_SCALE_CHANGE,
  devToolsToggle: SBC_EVENTS.DEVTOOLS_TOGGLE,
} as const);

/** Frozen shortcut key discriminants handled by the shell chrome controller. */
export const SHELL_CHROME_KEY = Object.freeze({
  inspectorLower: 'd',
  inspectorUpper: 'D',
} as const);

/** Shortcut key discriminant union handled by the shell chrome controller. */
export type ShellChromeKey = (typeof SHELL_CHROME_KEY)[keyof typeof SHELL_CHROME_KEY];

/** Runtime guard verifying whether an unknown value is a valid `ShellChromeKey`. */
export function isShellChromeKey(value: unknown): value is ShellChromeKey {
  return value === SHELL_CHROME_KEY.inspectorLower || value === SHELL_CHROME_KEY.inspectorUpper;
}
