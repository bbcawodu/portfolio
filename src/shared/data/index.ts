export {
  STREAMING_UNIFICATION_STAGES, ECOSYSTEM_TOPOLOGY_STAGES,
} from './architectureDiagramData.ts';
export type { ArchitectureDiagramStage } from './architectureDiagramData.ts';
export { STREAMING_CAREER_DELIVERABLES } from './careerContributionsData.ts';
export type { CareerDeliverable } from './careerContributionsData.ts';
export {
  ECOSYSTEM_RFC_STATS, ACTIVE_RFC_COUNT, EXECUTABLE_RFC_RULE_COUNT,
  LATEST_RFC_MANIFEST_VERSION, OPENCLIENT_CUSTOM_ELEMENT_COUNT, POST_MORTEM_COUNT,
} from './ecosystemStats.ts';
export {
  npmPackageUrl, getPublishedPackage, getPublishedPackageVersion, BUILD_ONCE_PACKAGES,
  OPENCLIENT_PACKAGES, BUILD_ONCE_PACKAGE_COUNT, OPENCLIENT_PACKAGE_COUNT,
  TOTAL_PUBLISHED_PACKAGES,
} from './packagesData.ts';
export type { PublishedNpmPackage } from './packagesData.ts';
export { PRIOR_CAREER_ROLES } from './priorCareerRolesData.ts';
export type { PriorRoleEntry } from './priorCareerRolesData.ts';
export {
  PORTFOLIO_FACTS, STRUCTURAL_IMPACT_HIGHLIGHTS, ORGANIZATIONS_AND_PLATFORMS,
  SELF_TOOLING_STACK,
} from './profileData.ts';
export type { StructuralImpactHighlight, SelfToolingItem } from './profileData.ts';
export { BUILD_ONCE_ROI_ROWS } from './roiData.ts';
export type { ToolingPackageRef, ToolingRoiRow } from './roiData.ts';
export { SKILL_GROUPS } from './skillsData.ts';
export type { SkillIconKey, SkillGroup } from './skillsData.ts';
export {
  ENGAGEMENT_CONTACT_EMAIL, buildEngagementMailtoHref, ENGAGEMENT_FILTERS,
  ENGAGEMENT_OFFERINGS, ENGAGEMENT_GOVERNANCE_PILLARS,
} from './engagementsData.ts';
export { PORTFOLIO_SYSTEMS } from './systemsData.ts';
export { ENGAGEMENT_FILTER_ID } from './copy/engagementsCopy.ts';
export type {
  ProjectCategory, PortfolioSystemItem, EngagementCategoryId, EngagementFilterOption,
  EngagementOffering, EngagementGovernancePillar,
} from './types.ts';
