import { ACTIVE_RFC_COUNT, EXECUTABLE_RFC_RULE_COUNT } from './ecosystemStats.ts';
import { getPublishedPackageVersion, TOTAL_PUBLISHED_PACKAGES } from './packagesData.ts';

/** Monochrome SVG icon key for skill domain headers (RFC-001 §10.8 zero raw emojis). */
export type SkillIconKey = 'tv' | 'video' | 'cloud' | 'terminal';

/** Grouped skill category matching the high-scannability core-vs-breadth layout. */
export interface SkillGroup {
  title: string;
  icon: SkillIconKey;
  items: ReadonlyArray<{ label: string; core?: boolean }>;
}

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
    metric: '>99% Crash-Free · >=95% Clean RUM',
    label: 'Reliability & Runtime Hygiene',
    detail: 'Sustained >99% crash-free playback, >=95% console-error-free sessions & <1-hr launch MTTR across Tizen/webOS.',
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
    repoUrl: 'https://github.com/build-once-spa/Build-Once-SPA-Platform/tree/main/packages/runtime-base-path',
  },
  {
    pkg: '@build-once-spa/governance',
    valueLabel: 'Deterministic CI & AI Gates',
    version: getPublishedPackageVersion('@build-once-spa/governance'),
    npmUrl: 'https://www.npmjs.com/package/@build-once-spa/governance',
    role: 'Enforces parameterized .ts/.json config, RFC-001/004 AST lint, zero placeholder stubs, PR/ticket sync gates, and vendor-neutral drift auditing.',
    repoUrl: 'https://github.com/build-once-spa/Build-Once-SPA-Platform/tree/main/packages/governance',
  },
  {
    pkg: '@build-once-spa/deploy-cli',
    valueLabel: 'Zero-Drift Release Verify',
    version: getPublishedPackageVersion('@build-once-spa/deploy-cli'),
    npmUrl: 'https://www.npmjs.com/package/@build-once-spa/deploy-cli',
    role: 'Stamps immutable release SHA metadata into version.json, emits portable static host fallbacks, and verifies live deployments in headless Chromium.',
    repoUrl: 'https://github.com/build-once-spa/Build-Once-SPA-Platform/tree/main/packages/deploy-cli',
  },
  {
    pkg: '@openwebclient/ui-kit',
    valueLabel: 'Zero-Framework UI (0 KB React)',
    version: getPublishedPackageVersion('@openwebclient/ui-kit'),
    npmUrl: 'https://www.npmjs.com/package/@openwebclient/ui-kit',
    role: 'Provides the live <sbc-app-version> Custom Element and strict zero-framework Web Component primitives with zero React or Vue runtime overhead.',
    repoUrl: 'https://github.com/openwebclient/openwebclient/tree/main/packages/ui-kit',
  },
]);

export const SKILL_GROUPS: ReadonlyArray<SkillGroup> = Object.freeze([
  {
    title: 'Client & Living Room',
    icon: 'tv',
    items: [
      { label: 'TypeScript (Strict)', core: true },
      { label: 'Web Components', core: true },
      { label: 'React & Redux', core: true },
      { label: 'Samsung Tizen' },
      { label: 'LG webOS' },
      { label: 'Hisense VIDAA' },
      { label: 'Spatial LRUD' },
      { label: 'Legacy ES2017 TVs' },
    ],
  },
  {
    title: 'Video & Streaming',
    icon: 'video',
    items: [
      { label: 'Shaka Player', core: true },
      { label: 'dash.js / MSE', core: true },
      { label: 'HLS / DASH / ABR', core: true },
      { label: 'Widevine / PlayReady DRM' },
      { label: 'WebVTT / ASS Subtitles' },
      { label: 'Live IPTV / M3U' },
      { label: 'QoS Telemetry' },
    ],
  },
  {
    title: 'Cloud & Edge Delivery',
    icon: 'cloud',
    items: [
      { label: 'Cloud-Agnostic IaC Ports', core: true },
      { label: 'Edge CDN & Origin Gates', core: true },
      { label: 'Build-Once SPAs', core: true },
      { label: 'Multi-Cloud OIDC / WIF' },
      { label: 'Hardware KMS & Row-Prefix ABAC' },
      { label: 'Serverless KV & SQL RLS' },
      { label: 'GCP / AWS / Cloudflare Adapters' },
      { label: 'Terraform & CDK' },
      { label: 'CI/CD (GitHub / GitLab)' },
    ],
  },
  {
    title: 'Backend & Tooling',
    icon: 'terminal',
    items: [
      { label: 'Node.js', core: true },
      { label: 'Python', core: true },
      { label: 'OpenAPI / REST', core: true },
      { label: 'OAuth 2.1 / RFC 8628' },
      { label: 'Monorepo Architecture' },
      { label: 'AST & DAG CI Gates' },
      { label: 'Headless Chromium E2E' },
    ],
  },
]);
