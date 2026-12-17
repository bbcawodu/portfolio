/** Filter category for Bradley Awodu's interactive engineering systems showcase. */
export type ProjectCategory =
  | 'all'
  | 'streaming'
  | 'healthcare'
  | 'defense'
  | 'edge'
  | 'security'
  | 'systems';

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

/** Open-source systems and live interactive production demos separated cleanly by domain. */
export const PORTFOLIO_SYSTEMS: ReadonlyArray<PortfolioSystemItem> = Object.freeze([
  {
    id: 'healthcare-hipaa-portals',
    categories: ['healthcare', 'security'],
    tag: 'Healthcare / HIPAA · Private AWS BAA Residency',
    title: 'Healthcare / HIPAA Private AWS Clinical Portal',
    impact: '100% Private AWS BAA residency · $0.05–$1.50/mo vs $3K/mo PaaS + BAA',
    summary:
      'Regulated multi-hospital clinical portal eliminating third-party edge SaaS transit (Vercel/Netlify): one SHA-audited bundle mounts across hospital subpaths and gated ?preview_token clinical QA previews behind private S3 OAC, split KMS keys, and AWS IAM dynamodb:LeadingKeys tenant isolation—featuring a live Sky-High Admin → Isolated Site/Role ABAC Boundary Simulator and 7-probe automated proof suite.',
    proof: 'Live Sky-High -> Isolated ABAC Simulator · 13 AWS CDK IAM assertions · 0 wildcard IAM · 0 NAT Gateways',
    stack: ['AWS BAA', 'Private S3 OAC', 'AWS KMS', 'DynamoDB ABAC', 'Care Advisors / Pre-Med'],
    liveUrl: 'https://build-once-spa.github.io/Build-Once-SPA-Platform/',
    secondaryUrl: 'https://github.com/openwebclient/openclient-security-plane',
    secondaryLabel: 'Zero-Trust IAM & KMS Stack ↗',
    repoUrl: 'https://github.com/build-once-spa/Build-Once-SPA-Platform',
  },
  {
    id: 'defense-govcloud-fmv',
    categories: ['defense', 'edge'],
    tag: 'Defense / GovCloud · Air-Gapped Enclaves & Flight-Test FMV',
    title: 'Defense / GovCloud Air-Gapped Enclave & Flight-Test FMV Console',
    impact: '1 SHA-256 artifact across NIPR, GovCloud IL4/5, SCIF & offline file:// rigs',
    summary:
      'Zero-rebuild low-to-high enclave promotion console preserving cryptographic ATO provenance across NIPR Dev, GovCloud PR Previews, Air-Gapped SCIFs, and offline flight-line laptops—paired with a 100% offline 24fps EO/IR Daylight + FLIR Thermal gimbal console, zero-iframe local video dropzone, frame stepping, and JSON debrief export.',
    proof: 'Live Sky-High 4-Enclave Matrix · Live Web Crypto SHA-256 · 0 iframes · 0 external CDN egress',
    stack: ['AWS GovCloud', 'Air-Gap SCIF', 'Offline file://', 'EO/IR & FLIR FMV', 'SHA-256 ATO Provenance'],
    liveUrl: 'https://build-once-spa.github.io/Build-Once-SPA-Platform/defense/',
    repoUrl: 'https://github.com/build-once-spa/Build-Once-SPA-Platform',
  },
  {
    id: 'build-once-spa',
    categories: ['edge', 'defense'],
    tag: 'Edge Delivery, AWS CDK & Multi-Cloud Tooling',
    title: 'Build-Once-SPA-Platform (Core Open-Source Platform)',
    impact: '7 modular @build-once-spa/* packages · 1 immutable SHA → any host or subpath',
    summary:
      'Eliminates rebuild-per-environment CI sprawl by resolving base paths and assets dynamically at runtime. Ships cloud-agnostic static stamping (AWS S3/CloudFront, Cloudflare Pages, Netlify, GitHub Pages), Vite/React/Vue adapters, CloudFront JS 2.0 preview gating & canaries, and offline-capable RFC compliance gates.',
    proof: '133/133 unit/E2E tests · 6 AWS CDK IAM assertions · Published on npmjs.org under @build-once-spa/*',
    stack: ['TypeScript', 'AWS CDK', 'CloudFront Functions', 'S3 OAC', 'Vite 8', 'Node.js'],
    repoUrl: 'https://github.com/build-once-spa/Build-Once-SPA-Platform',
  },
  {
    id: 'openwebclient',
    categories: ['streaming'],
    tag: 'Zero-Framework Living-Room UI & Universal Browser Media Engine',
    title: 'OpenClient Component Workbench (64 Web Components)',
    impact: 'Zero React/Vue overhead · LRUD D-pad · Cold-Start UX primitives · Live IPTV',
    summary:
      'Strict-TypeScript modular Custom Elements engineered for constrained Smart TVs, desktops, and mobile browsers: spatial D-pad navigation, Shaka adaptive HLS/DASH player, universal local-disk + network stream playback with ASS/WebVTT subtitles, live 24/7 IPTV M3U tuning, and reusable Cold-Start UX primitives.',
    proof: '263/263 tests passing · 15 granular @openwebclient/* packages on npmjs.org · Live Workbench demo',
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
      'Composes granular @openwebclient/* packages into a complete streaming application supporting self-hosted Jellyfin (Password + QuickConnect + ASS subtitles + intro auto-skip) and commercial OTT adapters via dependency injection, comics/manga reading, and SSR hydration.',
    proof: '86/86 dual-mode wire + headless Chromium E2E + 3-viewport visual diff baselines',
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
    proof: '57 unit + 4 CDK IAM security assertions + 5 wire-protocol HTTP tests (99%+ coverage)',
    stack: ['AWS KMS', 'DynamoDB TTL', 'API Gateway v2', 'OAuth 2.1', 'RFC 8628', 'ABAC LeadingKeys'],
    repoUrl: 'https://github.com/openwebclient/openclient-security-plane',
  },
  {
    id: 'engineering-rfcs',
    categories: ['systems'],
    tag: 'Executable Architecture Governance',
    title: 'Engineering RFCs (RFC-001, RFC-002, RFC-003)',
    impact: 'Specs backed by machine-verified AST, coverage, Cold-Start UX & DAG cycle gates',
    summary:
      'Codifies modular client architecture, build-once delivery, zero-trust security, and 4-level Cold-Start UX standards into a versioned JSON manifest consumed directly by CI gates—preventing architecture drift and circular workspace dependencies.',
    proof: 'Pinned v2.7 manifest · 20 mapped rules · Tier-1 spec-to-manifest parity CI · Zero circular deps',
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
