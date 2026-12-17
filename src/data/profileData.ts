/** Grouped skill category matching the high-scannability core-vs-breadth layout. */
export interface SkillGroup {
  title: string;
  icon: string;
  items: ReadonlyArray<{ label: string; core?: boolean }>;
}

/** Self-referential tooling component actually powering this live website. */
export interface SelfToolingItem {
  pkg: string;
  version: string;
  npmUrl?: string;
  role: string;
  repoUrl: string;
}

export const PORTFOLIO_FACTS: ReadonlyArray<string> = Object.freeze([
  '10+ years shipping production systems',
  '20M+ subscriber Smart TV & streaming footprint',
  'Remote US · Chicago / Global',
  'Northwestern CS & Pre-Med foundations',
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
  'AWS CloudFront & CDK',
  'Northwestern University',
]);

export const SELF_TOOLING_STACK: ReadonlyArray<SelfToolingItem> = Object.freeze([
  {
    pkg: '@build-once-spa/runtime-base-path',
    version: '0.1.0',
    npmUrl: 'https://www.npmjs.com/package/@build-once-spa/runtime-base-path',
    role: 'Resolves every asset and route at runtime so this exact bundle deploys unchanged to root domains, PR subpaths, or offline file:// shells.',
    repoUrl: 'https://github.com/build-once-spa/Build-Once-SPA-Platform',
  },
  {
    pkg: '@build-once-spa/deploy-cli',
    version: '0.1.3',
    npmUrl: 'https://www.npmjs.com/package/@build-once-spa/deploy-cli',
    role: 'Stamps immutable release SHA metadata into version.json, enforces RFC-001 lint + DAG cycle checks, and emits GitHub Pages SPA fallbacks.',
    repoUrl: 'https://github.com/build-once-spa/Build-Once-SPA-Platform',
  },
  {
    pkg: '@openwebclient/ui-kit',
    version: '0.1.5',
    npmUrl: 'https://www.npmjs.com/package/@openwebclient/ui-kit',
    role: 'Provides the live <sbc-app-version> Custom Element and strict zero-framework Web Component primitives with zero React or Vue runtime overhead.',
    repoUrl: 'https://github.com/openwebclient/openwebclient',
  },
  {
    pkg: 'bbcawodu/engineering-rfcs',
    version: 'v2.7',
    role: 'Executable RFC-001/002/003 governance manifest scored automatically on every push with deterministic AST & dependency-graph gates.',
    repoUrl: 'https://github.com/bbcawodu/engineering-rfcs',
  },
]);

export const SKILL_GROUPS: ReadonlyArray<SkillGroup> = Object.freeze([
  {
    title: 'Client & Living Room',
    icon: '📺',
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
    icon: '🎬',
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
    icon: '☁',
    items: [
      { label: 'AWS CDK', core: true },
      { label: 'CloudFront & S3 OAC', core: true },
      { label: 'Build-Once SPAs', core: true },
      { label: 'DynamoDB' },
      { label: 'AWS KMS & IAM' },
      { label: 'API Gateway / Lambda' },
      { label: 'Terraform' },
      { label: 'GitHub Actions' },
    ],
  },
  {
    title: 'Backend & Tooling',
    icon: '⚙',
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
