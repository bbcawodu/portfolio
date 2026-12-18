export {
  applyDisplayLayoutAttributes,
  bindContainerDisplayMatrix,
  detectDeviceContext,
  type DisplayMatrixController,
  type DisplayMatrixOptions,
} from './bindDisplayMatrix.ts';
export { bindGuidedTour } from './bindGuidedTour.ts';
export { bindLayoutInspector } from './bindLayoutInspector.ts';
export { bindPortfolioInteractions } from './bindPortfolioInteractions.ts';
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
  bindDrawerDialog,
  bindMediaFallbackGuards,
  type DrawerDialogOptions,
} from './drawerAndMediaGuards.ts';
export {
  bindRovingNav,
  bindRovingTablist,
  isEditableEventTarget,
  resolveEventOrigin,
} from './keyboardNavigation.ts';
export {
  LAYOUT_DEVICE_PRESETS,
  SCALE_BREAKPOINT_TICKS,
  type LayoutDevicePreset,
} from './layoutPresetsData.ts';
export { auditLiveBoxContainment, type LiveBoxAuditSummary } from './liveBoxAudit.ts';
export {
  GUIDED_TOUR_STEPS,
  renderGuidedTourHtml,
  type GuidedTourStep,
  type GuidedTourStepId,
} from './renderGuidedTour.ts';
export { renderLayoutInspectorHtml } from './renderLayoutInspector.ts';
export {
  applyPersonaLensToDom,
  bindHeroPersonaLens,
  persistPersonaLens,
  resolveInitialPersonaLens,
} from './personaLensState.ts';
export { renderPortfolioHtml } from './renderPortfolio.ts';
export { renderRolePerspectivesHtml } from './renderRolePerspectives.ts';
