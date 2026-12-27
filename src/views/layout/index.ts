export {
  applyDisplayLayoutAttributes,
  bindContainerDisplayMatrix,
  type DisplayMatrixController,
  type DisplayMatrixOptions,
} from './bindDisplayMatrix.ts';
export { bindLayoutInspector } from './bindLayoutInspector.ts';
export {
  clampScale01,
  containerWidthToScale,
  DEFAULT_SCALE_MAX_WIDTH,
  DEFAULT_SCALE_MIN_WIDTH,
  DISPLAY_LAYOUT_MATRIX,
  DISPLAY_LAYOUT_MODES,
  isDisplayLayoutMode,
  parseLayoutQueryFlags,
  resolveDisplayLayout,
  sampleContinuousScaleSteps,
  scaleToContainerWidth,
} from './displayMatrix.ts';
export { measureContainer } from './displayMatrixDom.ts';
export type {
  ClientClass,
  ContainerDimensions,
  DeviceContext,
  DiagramMode,
  DisplayLayoutMode,
  DisplayLayoutPreset,
  HeroDensity,
  InputMode,
  LayoutDensity,
  LayoutOverrideSource,
  LayoutQueryFlags,
  NavChromeMode,
  ResolvedDisplayLayout,
  ResolveDisplayLayoutOptions,
} from './displayMatrixTypes.ts';
export {
  runContinuousContainmentSweep,
  syncInspectorLeaksReadout,
  syncInspectorUi,
} from './layoutInspectorSync.ts';
export { auditLiveBoxContainment, type LiveBoxAuditSummary } from './liveBoxAudit.ts';
export { renderLayoutInspectorHtml } from './renderLayoutInspector.ts';
