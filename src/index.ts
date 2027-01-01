export {
  mountPortfolio, renderPortfolioHtml, renderPortfolioHtmlAsync,
  renderActivePageBody, renderActivePageBodySync, isRouteCached, clearRouteRendererCache,
  bindPageTablists,
  applyPersonaLensToDom, bindHeroPersonaLens, bindPortfolioInteractions, bindDrawerDialog,
  bindMediaFallbackGuards, createPortfolioRouter, getAdjacentPages, PORTFOLIO_PAGES,
  PORTFOLIO_ROUTES, resolvePortfolioHref, resolvePortfolioPageId,
} from './app/index.ts';
export type {
  DrawerDialogOptions, PortfolioPageMeta, PortfolioRouterOptions,
} from './app/index.ts';
export {
  PORTFOLIO_ICONS, renderSkillIconSvg, renderStackedFlowHtml, renderExecutiveWalkthroughHtml,
} from './components/index.ts';
export {
  fetchLiveEcosystemSnapshot, fetchVersionManifest, renderEcosystemTopologyDiagramHtml,
  renderStreamingUnificationDiagramHtml, formatPackageNameHtml, renderPackageCardHtml,
  renderBuildProvenanceDrawer, applyEcosystemStateToDom, readPortfolioEcosystemState,
  readPortfolioEcosystemStats, readReleaseManifestLoaded, readTotalPublishedPackages,
  selectEcosystemStats, selectLatestManifestVersion, selectPackageVersion,
  selectPublishedPackages, selectReleaseManifestLoaded, selectReleaseProvenanceLabel,
  selectRfcRuleCount, selectSelfToolingStack, selectTotalPublishedPackages,
  createEcosystemStore, createInitialEcosystemState, portfolioEcosystemStore,
  renderPortfolioGlossaryHtml, PORTFOLIO_GLOSSARY_DICTIONARY, PORTFOLIO_GLOSSARY_TERMS,
  buildPortfolioGlossaryDictionary, GUIDED_TOUR_STEP_ID, GUIDED_TOUR_STEPS, isGuidedTourStepId,
  DEFAULT_AWS_JWKS_URL, extractJwksKeys, probeAwsJwksEndpoint, renderLiveAwsJwksBarHtml,
  bindAwsJwksProbe, renderLayoutInspectorHtml, applyDisplayLayoutAttributes,
  bindContainerDisplayMatrix, bindLayoutInspector, measureContainer,
  runContinuousContainmentSweep, syncInspectorLeaksReadout, syncInspectorUi,
  LAYOUT_DEVICE_PRESETS, SCALE_BREAKPOINT_TICKS, clampScale01, containerWidthToScale,
  DEFAULT_SCALE_MAX_WIDTH, DEFAULT_SCALE_MIN_WIDTH, DISPLAY_LAYOUT_MATRIX,
  DISPLAY_LAYOUT_MODES, isDisplayLayoutMode, parseLayoutQueryFlags, resolveDisplayLayout,
  sampleContinuousScaleSteps, scaleToContainerWidth, auditLiveBoxContainment,
  renderHeroImpactMetricRowHtml, renderRolePerspectivesHtml, PERSONA_HERO_LENSES,
  parsePersonaLens, PERSONA_LENS_ORDER, ROLE_PERSPECTIVES, persistPersonaLens,
  resolveInitialPersonaLens, applyPortfolioTheme, bindRevealObserver, revealAllElements,
  toggleThemeWithTransition,
} from './features/index.ts';
export type {
  LiveDiscoveredPackage, LiveEcosystemClientOptions, LiveEcosystemSnapshot,
  PortfolioVersionManifest, EcosystemStatsSummary, EcosystemState, EcosystemStoreListener,
  EcosystemStore, PortfolioGlossaryEntry, GuidedTourStep, GuidedTourStepId, AwsJwksProbeResult,
  RawJwkEntry, RawJwksPayload, DisplayMatrixController, DisplayMatrixOptions,
  LayoutDevicePreset, LiveBoxAuditSummary, DisplayLayoutMode, NavChromeMode, LayoutDensity,
  HeroDensity, DiagramMode, LayoutOverrideSource, ContainerDimensions, DisplayLayoutPreset,
  ResolvedDisplayLayout, LayoutQueryFlags, ResolveDisplayLayoutOptions, HeroImpactMetricRow,
  PersonaLensId, PersonaHeroLens, RolePerspectiveId, RolePerspectiveMetric,
  RolePerspectiveEntry,
} from './features/index.ts';
export { renderHomePage } from './routes/home/index.ts';
export { renderCareerDeliverablesHtml, renderImpactPage } from './routes/impact/index.ts';
export { renderSystemsCardsHtml, renderSystemsPage } from './routes/systems/index.ts';
export { renderToolingAndRoiHtml, renderToolingPage } from './routes/tooling/index.ts';
export { renderPackagesPage, renderPublishedPackagesHtml } from './routes/packages/index.ts';
export { renderSkillGroupsHtml, renderEngagementsSectionHtml, renderSkillsPage } from './routes/skills/index.ts';
export {
  PORTFOLIO_ROUTE_SPECS, PORTFOLIO_UPSTREAM_DEFAULTS, PORTFOLIO_VIEW_ID,
  STREAMING_UNIFICATION_STAGES, ECOSYSTEM_TOPOLOGY_STAGES,
  STREAMING_CAREER_DELIVERABLES, ECOSYSTEM_RFC_STATS, ACTIVE_RFC_COUNT,
  EXECUTABLE_RFC_RULE_COUNT, LATEST_RFC_MANIFEST_VERSION, OPENCLIENT_CUSTOM_ELEMENT_COUNT,
  POST_MORTEM_COUNT, npmPackageUrl, getPublishedPackage, getPublishedPackageVersion,
  BUILD_ONCE_PACKAGES, OPENCLIENT_PACKAGES, BUILD_ONCE_PACKAGE_COUNT, OPENCLIENT_PACKAGE_COUNT,
  TOTAL_PUBLISHED_PACKAGES, PRIOR_CAREER_ROLES, PORTFOLIO_FACTS, STRUCTURAL_IMPACT_HIGHLIGHTS,
  ORGANIZATIONS_AND_PLATFORMS, SELF_TOOLING_STACK, BUILD_ONCE_ROI_ROWS, SKILL_GROUPS,
  PORTFOLIO_SYSTEMS, ENGAGEMENT_CONTACT_EMAIL, buildEngagementMailtoHref, ENGAGEMENT_FILTERS,
  ENGAGEMENT_OFFERINGS, ENGAGEMENT_GOVERNANCE_PILLARS, detectDeviceContext, prefersReducedMotion,
  readStorageItem, removeStorageItem, writeStorageItem, PORTFOLIO_ALL_STYLES, bindRovingNav,
  bindRovingTablist, isEditableEventTarget, resolveEventOrigin, resolveRoutePathHref,
} from './shared/index.ts';
export type {
  PortfolioPageId, PortfolioViewId, ArchitectureDiagramStage, CareerDeliverable, PublishedNpmPackage,
  PriorRoleEntry, StructuralImpactHighlight, SelfToolingItem, ToolingPackageRef, ToolingRoiRow,
  SkillIconKey, SkillGroup, PortfolioSystemItem, ProjectCategory, EngagementCategoryId,
  EngagementFilterOption, EngagementOffering, EngagementGovernancePillar, ClientClass,
  DeviceContext, InputMode, StorageKind,
} from './shared/index.ts';
