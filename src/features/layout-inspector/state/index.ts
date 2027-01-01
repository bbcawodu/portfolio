export {
  DISPLAY_LAYOUT_MODE,
  DISPLAY_LAYOUT_MODES,
  isDisplayLayoutMode,
} from './displayLayoutMode.ts';
export {
  DEFAULT_SCALE_MAX_WIDTH,
  DEFAULT_SCALE_MIN_WIDTH,
  DISPLAY_LAYOUT_MATRIX,
  clampScale01,
  containerWidthToScale,
  parseLayoutQueryFlags,
  resolveDisplayLayout,
  sampleContinuousScaleSteps,
  scaleToContainerWidth,
} from './displayMatrix.ts';
export {
  LAYOUT_OVERRIDE_SOURCE,
  isLayoutOverrideSource,
} from './layoutOverrideSource.ts';
export { auditLiveBoxContainment } from './liveBoxAudit.ts';
export type { LiveBoxAuditSummary } from './liveBoxAudit.ts';
