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
export { auditLiveBoxContainment, type LiveBoxAuditSummary } from './liveBoxAudit.ts';
