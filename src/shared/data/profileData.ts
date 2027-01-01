import { PORTFOLIO_UPSTREAM_DEFAULTS } from '../config/index.ts';
import { ACTIVE_RFC_COUNT, EXECUTABLE_RFC_RULE_COUNT } from './ecosystemStats.ts';
import { getPublishedPackageVersion, TOTAL_PUBLISHED_PACKAGES } from './packagesData.ts';

/** Deep structural systems-impact highlight surfaced above the fold (RFC-001 §10.7). */
export interface StructuralImpactHighlight {
  metric: string;
  label: string;
  detail: string;
}

/** Self-referential tooling component actually powering this live website. */
export interface SelfToolingItem {
  pkg: string;
  valueLabel: string;
  version: string;
  npmUrl?: string;
  role: string;
  repoUrl: string;
}

export const PORTFOLIO_FACTS: ReadonlyArray<string> = Object.freeze([
  '10+ years shipping production platforms',
  '20M+ subscriber Smart TV & streaming footprint',
  'Remote US · Chicago / Global',
  'Northwestern CS & Pre-Med foundations',
]);

/** Deep structural & architectural impact signals replacing surface commit/LOC vanity metrics. */
export const STRUCTURAL_IMPACT_HIGHLIGHTS: ReadonlyArray<StructuralImpactHighlight> = Object.freeze([
  {
    metric: '20M+ Viewers · 14+ Targets',
    label: '0-to-1 TV Launch Lead & Multi-OEM Fan-Out',
    detail: 'Led Crunchyroll Samsung Tizen & LG webOS 0-to-1 to launch, then unified 14+ living-room targets on one core.',
  },
  {
    metric: '180+ Packages · 75K+ LOC Deleted',
    label: 'Complexity Reduction & Leverage',
    detail: 'Collapsed 4–6 forked TV codebases into inverted shared packages, cutting OEM launch cycles 60–70%.',
  },
  {
    metric: 'High-Reliability Telemetry · <1-Hr MTTR',
    label: 'Reliability & Runtime Hygiene',
    detail: 'High-reliability production telemetry and rapid launch-day DRM/CORS incident mitigation across Tizen/webOS.',
  },
  {
    metric: `${TOTAL_PUBLISHED_PACKAGES} Live npm Packages · 0 Cycles`,
    label: 'Open-Source Delivery & Governance',
    detail: `Build-Once-SPA + OpenClient suites governed by ${EXECUTABLE_RFC_RULE_COUNT} executable RFC-001..00${ACTIVE_RFC_COUNT} AST, stub & DAG rules.`,
  },
]);

export const ORGANIZATIONS_AND_PLATFORMS: ReadonlyArray<string> = Object.freeze([
  'Crunchyroll · Sony',
  'JPMorgan Chase',
  'The Home Depot',
  'Care Advisors',
  'Samsung Tizen',
  'LG webOS',
  'Hisense VIDAA',
  'Vizio SmartCast',
  'Cloud-Agnostic Edge & IaC',
  'Multi-Cloud OIDC / WIF',
  'Northwestern University',
]);

export const SELF_TOOLING_STACK: ReadonlyArray<SelfToolingItem> = Object.freeze([
  {
    pkg: '@build-once-spa/runtime-base-path',
    valueLabel: 'Zero Per-Env Rebuilds',
    version: getPublishedPackageVersion('@build-once-spa/runtime-base-path'),
    npmUrl: 'https://www.npmjs.com/package/@build-once-spa/runtime-base-path',
    role: 'Resolves every asset and route at runtime so this exact bundle deploys unchanged to root domains, PR subpaths, or offline file:// shells.',
    repoUrl: `${PORTFOLIO_UPSTREAM_DEFAULTS.buildOnceRepoUrl}/tree/main/packages/runtime-base-path`,
  },
  {
    pkg: '@build-once-spa/governance',
    valueLabel: 'Deterministic CI & AI Gates',
    version: getPublishedPackageVersion('@build-once-spa/governance'),
    npmUrl: 'https://www.npmjs.com/package/@build-once-spa/governance',
    role: 'Enforces parameterized .ts/.json config, RFC-001/004 AST lint, zero placeholder stubs, PR/ticket sync gates, and vendor-neutral drift auditing.',
    repoUrl: `${PORTFOLIO_UPSTREAM_DEFAULTS.buildOnceRepoUrl}/tree/main/packages/governance`,
  },
  {
    pkg: '@build-once-spa/deploy-cli',
    valueLabel: 'Zero-Drift Release Verify',
    version: getPublishedPackageVersion('@build-once-spa/deploy-cli'),
    npmUrl: 'https://www.npmjs.com/package/@build-once-spa/deploy-cli',
    role: 'Stamps immutable release SHA metadata into version.json, emits portable static host fallbacks, and verifies live deployments in headless Chromium.',
    repoUrl: `${PORTFOLIO_UPSTREAM_DEFAULTS.buildOnceRepoUrl}/tree/main/packages/deploy-cli`,
  },
  {
    pkg: '@build-once-spa/app-boot',
    valueLabel: 'Deterministic 7-Phase Boot',
    version: getPublishedPackageVersion('@build-once-spa/app-boot'),
    npmUrl: 'https://www.npmjs.com/package/@build-once-spa/app-boot',
    role: 'Orchestrates this site’s SSR-safe 7-phase boot pipeline with typed context passing, LIFO disposal, and structured boot tracing.',
    repoUrl: `${PORTFOLIO_UPSTREAM_DEFAULTS.buildOnceRepoUrl}/tree/main/packages/app-boot`,
  },
  {
    pkg: '@build-once-spa/client-router',
    valueLabel: 'Zero-Dep Subpath Routing',
    version: getPublishedPackageVersion('@build-once-spa/client-router'),
    npmUrl: 'https://www.npmjs.com/package/@build-once-spa/client-router',
    role: 'Drives client-side history, query-parameter, and subpath-safe navigation across every route without framework router bloat.',
    repoUrl: `${PORTFOLIO_UPSTREAM_DEFAULTS.buildOnceRepoUrl}/tree/main/packages/client-router`,
  },
  {
    pkg: '@openwebclient/ui-chrome',
    valueLabel: 'Zero-Framework Shell Chrome',
    version: getPublishedPackageVersion('@openwebclient/ui-chrome'),
    npmUrl: 'https://www.npmjs.com/package/@openwebclient/ui-chrome',
    role: 'Powers this site’s <sbc-side-nav>, <sbc-persona-lens>, <sbc-guided-tour>, and <sbc-layout-inspector> Custom Elements with zero React or Vue.',
    repoUrl: `${PORTFOLIO_UPSTREAM_DEFAULTS.openClientRepoUrl}/tree/main/packages/ui-chrome`,
  },
  {
    pkg: '@openwebclient/ui-kit',
    valueLabel: 'Zero-Framework UI (0 KB React)',
    version: getPublishedPackageVersion('@openwebclient/ui-kit'),
    npmUrl: 'https://www.npmjs.com/package/@openwebclient/ui-kit',
    role: 'Provides the live <sbc-app-version> Custom Element and strict zero-framework Web Component primitives with zero React or Vue runtime overhead.',
    repoUrl: `${PORTFOLIO_UPSTREAM_DEFAULTS.openClientRepoUrl}/tree/main/packages/ui-kit`,
  },
]);
