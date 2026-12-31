export {
  PORTFOLIO_ROUTE_SPECS,
  PORTFOLIO_UPSTREAM_DEFAULTS,
  PORTFOLIO_VIEW_ID,
} from './config/index.ts';
export {
  STREAMING_UNIFICATION_STAGES, ECOSYSTEM_TOPOLOGY_STAGES, STREAMING_CAREER_DELIVERABLES,
  ECOSYSTEM_RFC_STATS, ACTIVE_RFC_COUNT, EXECUTABLE_RFC_RULE_COUNT,
  LATEST_RFC_MANIFEST_VERSION, OPENCLIENT_CUSTOM_ELEMENT_COUNT, POST_MORTEM_COUNT,
  npmPackageUrl, getPublishedPackage, getPublishedPackageVersion, BUILD_ONCE_PACKAGES,
  OPENCLIENT_PACKAGES, BUILD_ONCE_PACKAGE_COUNT, OPENCLIENT_PACKAGE_COUNT,
  TOTAL_PUBLISHED_PACKAGES, PRIOR_CAREER_ROLES, PORTFOLIO_FACTS, STRUCTURAL_IMPACT_HIGHLIGHTS,
  ORGANIZATIONS_AND_PLATFORMS, SELF_TOOLING_STACK, BUILD_ONCE_ROI_ROWS, SKILL_GROUPS,
  PORTFOLIO_SYSTEMS, ENGAGEMENT_CONTACT_EMAIL, buildEngagementMailtoHref, ENGAGEMENT_FILTERS,
  ENGAGEMENT_OFFERINGS, ENGAGEMENT_GOVERNANCE_PILLARS,
} from './data/index.ts';
export type {
  ArchitectureDiagramStage, CareerDeliverable, PublishedNpmPackage, PriorRoleEntry,
  StructuralImpactHighlight, SelfToolingItem, ToolingPackageRef, ToolingRoiRow, SkillIconKey,
  SkillGroup, PortfolioSystemItem, ProjectCategory, EngagementCategoryId, EngagementFilterOption,
  EngagementOffering, EngagementGovernancePillar,
} from './data/index.ts';
export {
  detectDeviceContext, prefersReducedMotion, readStorageItem, removeStorageItem,
  writeStorageItem,
} from './platform/index.ts';
export type { ClientClass, DeviceContext, InputMode, StorageKind } from './platform/index.ts';
export { PORTFOLIO_ALL_STYLES } from './styles/index.ts';
export {
  bindRovingNav, bindRovingTablist, isEditableEventTarget, resolveEventOrigin,
  resolveRoutePathHref,
} from './utils/index.ts';
export type { PortfolioPageId, PortfolioViewId } from './types.ts';
