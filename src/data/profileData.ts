/** Filter category for Bradley Awodu's interactive engineering systems showcase. */
export type ProjectCategory = 'all' | 'streaming' | 'healthcare' | 'edge' | 'security' | 'systems';

/** Featured architecture system or open-source engineering project. */
export interface PortfolioSystemItem {
  id: string;
  categories: ReadonlyArray<Exclude<ProjectCategory, 'all'>>;
  tag: string;
  title: string;
  impact: string;
  summary: string;
  proof: string;
  stack: ReadonlyArray<string>;
  liveUrl?: string;
  secondaryUrl?: string;
  secondaryLabel?: string;
  repoUrl: string;
}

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

export const PORTFOLIO_SYSTEMS: ReadonlyArray<PortfolioSystemItem> = Object.freeze([
  {
    id: 'healthcare-hipaa-portals',
    categories: ['healthcare', 'edge', 'security'],
    tag: 'Healthcare / HIPAA & Defense / GovCloud · Private AWS',
    title: 'Regulated Clinical & Air-Gapped Enclave Portal Architecture',
    impact: '100% Private AWS BAA / GovCloud residency · $0.05–$1.50/mo vs $3K/mo PaaS',
    summary:
      'Regulated multi-institution clinical & air-gapped enclave portal blueprint eliminating third-party edge SaaS transit (Vercel/Netlify): one SHA-audited bundle deploys across hospital subpaths, gated ?preview_token clinical QA previews, or low-to-high GovCloud/air-gapped enclaves behind private S3 OAC, enforceSSL, split KMS keys, and DynamoDB LeadingKeys tenant isolation—featuring a live Sky-High Admin → Isolated Site/Role ABAC Boundary Simulator and automated 7-probe verification suite.',
    proof: 'Live Sky-High -> Isolated ABAC Simulator · 138+ unit/E2E/CDK tests · 0 wildcard IAM · 0 NAT Gateways',
    stack: ['AWS BAA / GovCloud', 'Air-Gap Safe', 'Private S3 OAC', 'AWS KMS', 'DynamoDB ABAC', 'Care Advisors / Pre-Med'],
    liveUrl: 'https://build-once-spa.github.io/Build-Once-SPA-Platform/',
    secondaryUrl: 'https://github.com/openwebclient/openclient-security-plane',
    secondaryLabel: 'Zero-Trust IAM & KMS Stack ↗',
    repoUrl: 'https://github.com/build-once-spa/Build-Once-SPA-Platform',
  },
  {
    id: 'build-once-spa',
    categories: ['edge', 'healthcare'],
    tag: 'Edge Delivery, AWS CDK & Air-Gap Promotion',
    title: 'Build-Once-SPA-Platform',
    impact: '1 immutable SHA-verified bundle → root, PR previews, GovCloud/air-gap & TVs',
    summary:
      'Eliminates rebuild-per-environment CI sprawl by resolving base paths at runtime—ideal for Smart TVs, HIPAA AWS BAA accounts, and defense low-to-high / GovCloud air-gapped promotion where rebuilding breaks SHA provenance. Includes a live Sky-High 4-Enclave Matrix + offline EO/IR flight-test FMV console, private S3 OAC + CloudFront JS 2.0, gated previews, canaries, and offline-capable RFC compliance gates.',
    proof: '138+ unit/E2E/CDK tests · Live headless Chrome subpath gate · Published on npmjs.org under @build-once-spa/*',
    stack: ['TypeScript', 'AWS CDK', 'CloudFront Functions', 'S3 OAC', 'GovCloud / Air-Gap', 'Node.js'],
    liveUrl: 'https://build-once-spa.github.io/Build-Once-SPA-Platform/',
    secondaryUrl: 'https://build-once-spa.github.io/Build-Once-SPA-Platform/defense/',
    secondaryLabel: 'Defense / FMV Console POC ↗',
    repoUrl: 'https://github.com/build-once-spa/Build-Once-SPA-Platform',
  },
  {
    id: 'openwebclient',
    categories: ['streaming'],
    tag: 'Zero-Framework Living-Room UI & VLC Engine',
    title: 'OpenClient Component Workbench (61 Web Components)',
    impact: 'Zero React/Vue overhead · LRUD D-pad · VLC local files · Live IPTV',
    summary:
      'Strict-TypeScript modular Custom Elements engineered for constrained Smart TVs, desktops, and mobile browsers: spatial D-pad navigation, Shaka adaptive HLS/DASH player, VLC-style local file + subtitle playback, and live 24/7 IPTV M3U tuning.',
    proof: '256/256 tests passing · 15 granular @openwebclient/* packages on npmjs.org · Live GitHub Pages demo',
    stack: ['Web Components', 'Shaka Player', 'Strict TS', 'Spatial LRUD', 'HLS / DASH', 'IPTV M3U'],
    liveUrl: 'https://openwebclient.github.io/openwebclient/',
    repoUrl: 'https://github.com/openwebclient/openwebclient',
  },
  {
    id: 'media-composer',
    categories: ['streaming'],
    tag: 'Multi-Target OTT & Self-Hosted Media App',
    title: 'OpenClient Media Composer',
    impact: 'Desktop, Mobile, Samsung Tizen .wgt, LG webOS .ipk & SSR from one core',
    summary:
      'Composes granular @openwebclient/* packages into a complete streaming application supporting Jellyfin & generic OTT adapters via dependency injection, comics/manga reading, offline queue, and SSR hydration.',
    proof: 'Dual-mode wire + headless Chromium E2E + content-hashed immutable releases',
    stack: ['Dependency Injection', 'Jellyfin API', 'Tizen / webOS', 'SSR Hydration', 'Service Worker'],
    liveUrl: 'https://openwebclient.github.io/best-media-software-system-ever/',
    repoUrl: 'https://github.com/openwebclient/best-media-software-system-ever',
  },
  {
    id: 'security-plane',
    categories: ['security', 'healthcare'],
    tag: 'Zero-Trust Serverless Auth & KMS',
    title: 'OpenClient Security Plane',
    impact: 'RFC 8628 activation · OAuth 2.1 replay protection · Least-privilege IAM',
    summary:
      'AWS serverless control plane implementing device code activation, refresh-token family revocation on replay, DynamoDB conditional concurrency leases, split asymmetric/symmetric KMS keys, and zero wildcard IAM policies.',
    proof: '77 unit + 7 CDK IAM security assertions + 5 wire-protocol HTTP tests',
    stack: ['AWS KMS', 'DynamoDB TTL', 'API Gateway v2', 'OAuth 2.1', 'RFC 8628', 'ABAC LeadingKeys'],
    repoUrl: 'https://github.com/openwebclient/openclient-security-plane',
  },
  {
    id: 'engineering-rfcs',
    categories: ['systems'],
    tag: 'Executable Architecture Governance',
    title: 'Engineering RFCs (RFC-001, RFC-002, RFC-003)',
    impact: 'Specs backed by machine-verified AST, coverage & DAG cycle gates',
    summary:
      'Codifies modular client architecture, build-once delivery, and zero-trust security into a versioned JSON manifest consumed directly by CI gates—preventing architecture drift and circular workspace dependencies.',
    proof: 'Pinned v2.7 manifest · Tier-1 spec-to-manifest parity CI · Zero circular dependencies',
    stack: ['RFC Governance', 'AST Linting', 'DAG Cycle Detection', 'SARIF', 'GitHub Actions'],
    repoUrl: 'https://github.com/bbcawodu/engineering-rfcs',
  },
  {
    id: 'cs-guides',
    categories: ['systems'],
    tag: 'First-Principles Systems & Theory',
    title: 'Computer Science & Principal Engineering Guides',
    impact: 'Algorithms, computability, distributed systems & executive RFC craft',
    summary:
      'Open-source first-principles study guides covering computational theory, algorithmic complexity, Principal-level RFC writing, and translating architectural intuition into measurable business outcomes.',
    proof: 'Cross-audited diagrams, rigorous notation & open-source MIT repository',
    stack: ['Algorithms', 'Computability', 'System Design', 'Technical Strategy', 'Documentation'],
    repoUrl: 'https://github.com/bbcawodu/ComputerScienceGuide',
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
