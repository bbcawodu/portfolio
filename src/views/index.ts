export {
  applyDisplayLayoutAttributes,
  bindContainerDisplayMatrix,
  detectDeviceContext,
  type DisplayMatrixController,
  type DisplayMatrixOptions,
} from './bindDisplayMatrix.ts';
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
export { renderPortfolioHtml } from './renderPortfolio.ts';
