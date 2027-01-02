/** Frozen custom and native DOM event names handled by the shell chrome controller. */
export const SHELL_CHROME_EVENT = Object.freeze({
  navigate: 'sbc-navigate',
  navUtility: 'sbc-nav-utility',
  personaChange: 'sbc-persona-change',
  layoutInspectorSweep: 'sbc-layout-inspector-sweep',
  devToolsThemeChange: 'sbc-devtools-theme-change',
  devToolsLayoutStrict: 'sbc-devtools-layout-strict',
  devToolsLayoutMode: 'sbc-devtools-layout-mode',
  devToolsLayoutScale: 'sbc-devtools-layout-scale',
  devToolsToggle: 'sbc-devtools-toggle',
  keydown: 'keydown',
} as const);

/** Frozen shortcut key discriminants handled by the shell chrome controller. */
export const SHELL_CHROME_KEY = Object.freeze({
  inspectorLower: 'd',
  inspectorUpper: 'D',
} as const);
