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
  ContainerDimensions,
  DiagramMode,
  DisplayLayoutMode,
  DisplayLayoutPreset,
  HeroDensity,
  LayoutDensity,
  LayoutOverrideSource,
  LayoutQueryFlags,
  NavChromeMode,
  ResolvedDisplayLayout,
  ResolveDisplayLayoutOptions,
} from './displayMatrixTypes.ts';
export {
  createEcosystemStore,
  createInitialEcosystemState,
  portfolioEcosystemStore,
  type EcosystemState,
  type EcosystemStore,
  type EcosystemStoreListener,
} from './ecosystemStore.ts';
export { auditLiveBoxContainment, type LiveBoxAuditSummary } from './liveBoxAudit.ts';
export {
  applyPersonaLensToDom,
  bindHeroPersonaLens,
  persistPersonaLens,
  resolveInitialPersonaLens,
} from './personaLensState.ts';
