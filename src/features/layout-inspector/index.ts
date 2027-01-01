export { renderLayoutInspectorHtml } from './components/index.ts';
export {
  applyDisplayLayoutAttributes, bindContainerDisplayMatrix, bindLayoutInspector,
  measureContainer, runContinuousContainmentSweep, syncInspectorLeaksReadout, syncInspectorUi,
} from './controllers/index.ts';
export type { DisplayMatrixController, DisplayMatrixOptions } from './controllers/index.ts';
export { LAYOUT_DEVICE_PRESETS, SCALE_BREAKPOINT_TICKS } from './data/index.ts';
export type { LayoutDevicePreset } from './data/index.ts';
export {
  clampScale01, containerWidthToScale, DEFAULT_SCALE_MAX_WIDTH, DEFAULT_SCALE_MIN_WIDTH,
  DISPLAY_LAYOUT_MATRIX, DISPLAY_LAYOUT_MODE, DISPLAY_LAYOUT_MODES, isDisplayLayoutMode,
  LAYOUT_OVERRIDE_SOURCE, isLayoutOverrideSource,
  parseLayoutQueryFlags, resolveDisplayLayout, sampleContinuousScaleSteps, scaleToContainerWidth,
  auditLiveBoxContainment,
} from './state/index.ts';
export type { LiveBoxAuditSummary } from './state/index.ts';
export type {
  DisplayLayoutMode, NavChromeMode, LayoutDensity, HeroDensity, DiagramMode,
  LayoutOverrideSource, ContainerDimensions, DisplayLayoutPreset, ResolvedDisplayLayout,
  LayoutQueryFlags, ResolveDisplayLayoutOptions,
} from './types.ts';
