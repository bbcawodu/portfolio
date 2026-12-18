import { ACTIVE_RFC_COUNT, EXECUTABLE_RFC_RULE_COUNT, LATEST_RFC_MANIFEST_VERSION } from './ecosystemStats.ts';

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
  previewImage?: string;
  previewAlt?: string;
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
    tag: 'Healthcare / HIPAA · Private AWS',
    title: 'Healthcare / HIPAA Private AWS Clinical Portal',
    impact: '$0.05–$1.50/mo private AWS floor vs. $3K/mo PaaS + HIPAA BAA',
    summary: 'One SHA-256 bundle serves hospital subpaths and gated PR previews behind private S3 OAC, split KMS keys, and an interactive Sky-High Admin → Isolated Tenant IAM ABAC simulator.',
    proof: '7-probe ABAC proof · 13 CDK IAM assertions · 0 NAT Gateways',
    stack: ['AWS BAA', 'S3 OAC', 'DynamoDB ABAC', 'AWS KMS'],
    previewImage: 'previews/clinical-portal.jpg',
    previewAlt: 'Healthcare HIPAA Private AWS Clinical Portal and IAM LeadingKeys ABAC Simulator',
    liveUrl: 'https://build-once-spa.github.io/Build-Once-SPA-Platform/',
    secondaryUrl: 'https://github.com/openwebclient/openclient-security-plane',
    secondaryLabel: 'Zero-Trust IAM Stack ↗',
    repoUrl: 'https://github.com/build-once-spa/Build-Once-SPA-Platform',
  },
  {
    id: 'defense-govcloud-fmv',
    categories: ['defense', 'edge'],
    tag: 'Defense / GovCloud · Air-Gapped FMV',
    title: 'Defense / GovCloud Air-Gapped Enclave & Flight-Test FMV Console',
    impact: '1 SHA-256 artifact across NIPR, GovCloud IL4/5, SCIF & offline file://',
    summary: 'Zero-rebuild low-to-high enclave promotion preserving ATO provenance alongside a 100% offline 24fps Daylight/FLIR thermal video & telemetry console with zero iframes.',
    proof: 'Sky-High 4-Enclave Matrix · Live Web Crypto SHA-256 · 0 external egress',
    stack: ['AWS GovCloud', 'Air-Gap SCIF', 'Offline file://', 'EO/IR & FLIR FMV'],
    previewImage: 'previews/defense-fmv.jpg',
    previewAlt: 'Defense GovCloud Air-Gapped Enclave and Offline Flight-Test FMV Telemetry Console',
    liveUrl: 'https://build-once-spa.github.io/Build-Once-SPA-Platform/defense/',
    repoUrl: 'https://github.com/build-once-spa/Build-Once-SPA-Platform',
  },
  {
    id: 'openwebclient',
    categories: ['streaming'],
    tag: 'Zero-Framework Smart TV & Web UI',
    title: 'OpenClient Component Workbench (64 Web Components)',
    impact: 'Zero React/Vue · LRUD D-pad focus · 0.00 CLS TV memory reclamation',
    summary: 'Strict-TypeScript Custom Elements for Smart TV, desktop, and mobile: spatial remote navigation, Shaka HLS/DASH playback, local/IPTV streaming, and Cold-Start UX primitives.',
    proof: '60 test suites · 15 published @openwebclient/* npm packages · <= 210 KB TV Cap',
    stack: ['Web Components', 'Shaka Player', 'Spatial LRUD', 'HLS / DASH'],
    previewImage: 'previews/openwebclient-workbench.jpg',
    previewAlt: 'OpenClient Component Workbench showcasing 64 zero-framework Web Components',
    liveUrl: 'https://openwebclient.github.io/openwebclient/',
    repoUrl: 'https://github.com/openwebclient/openwebclient',
  },
  {
    id: 'media-composer',
    categories: ['streaming'],
    tag: 'Multi-Target OTT & Jellyfin App',
    title: 'OpenClient Media Composer',
    impact: 'Web, Mobile, Samsung Tizen .wgt, LG webOS .ipk & SSR from one core',
    summary: 'Complete streaming client supporting self-hosted Jellyfin (QuickConnect, ASS subtitles, intro auto-skip), commercial OTT adapters via DI, comics/manga, and SSR hydration.',
    proof: '87/87 dual-mode wire + headless Chromium E2E + 0 WCAG errors',
    stack: ['Dependency Injection', 'Jellyfin API', 'Tizen / webOS', 'SSR Hydration'],
    previewImage: 'previews/media-composer.jpg',
    previewAlt: 'OpenClient Media Composer multi-device streaming application',
    liveUrl: 'https://openwebclient.github.io/best-media-software-system-ever/',
    repoUrl: 'https://github.com/openwebclient/best-media-software-system-ever',
  },
  {
    id: 'build-once-spa',
    categories: ['edge', 'defense'],
    tag: 'Edge Delivery, Closed-Loop AI Harness & Delivery FSM',
    title: 'Build-Once-SPA-Platform (Core Open-Source Platform)',
    impact: '8 @build-once-spa/* npm packages · Deterministic 5-State Delivery FSM & AI verification harness',
    summary: 'Eliminates rebuild-per-environment CI sprawl and closes the "Hallucinated Done" loop for AI agents and product teams: tickets stay in Merged · Pending Live until a real headless browser confirms live SHA parity & zero errors—auto-reopening as Verification Failed if anything drifts.',
    proof: '170+ unit, CDK, governance & live Chrome E2E tests · Multi-org GitHub App sync',
    stack: ['TypeScript', 'AWS CDK', '5-State Delivery FSM', 'AI Harness'],
    repoUrl: 'https://github.com/build-once-spa/Build-Once-SPA-Platform',
  },
  {
    id: 'security-plane',
    categories: ['security', 'healthcare'],
    tag: 'Live AWS Node.js 24 Zero-Trust Auth',
    title: 'OpenClient Security Plane',
    impact: 'Live in us-east-1 · RFC 8628 activation · OAuth 2.1 replay revocation',
    summary: 'Serverless AWS control plane with KMS ES256 edge signing, refresh-token family revocation, DynamoDB concurrency leases, and LeadingKeys tenant isolation.',
    proof: '92.6% coverage · 0 AWS IAM Access Analyzer findings · 5/5 live AWS wire tests',
    stack: ['AWS KMS ES256', 'DynamoDB ABAC', 'Node.js 24 ARM64', 'OAuth 2.1'],
    repoUrl: 'https://github.com/openwebclient/openclient-security-plane',
  },
  {
    id: 'finance-pnl-explorer',
    categories: ['systems', 'edge'],
    tag: 'Financial Systems · Air-Gapped PnL & Forecast',
    title: 'Global Financial PnL & Forecast Time-Series Explorer',
    impact: '50,000-row virtualized pivot grid · Forecast calibration · Live naive-vs-columnar benchmark',
    summary: 'Clean-room synthetic financial time-series & multi-region PnL workbench inspired by Corporate & Investment Banking trading desks: 50,000-row virtualized pivot grid, forecast calibration bands, and a live naive-vs-columnar benchmark running zero-egress in the browser.',
    proof: '50,000 synthetic rows · Columnar TypedArray aggregation · 0 external egress · Build-Once SPA',
    stack: ['Columnar TypedArrays', 'Virtual Pivot Grid', 'Forecast Calibration', 'Zero-Egress SPA'],
    liveUrl: 'https://build-once-spa.github.io/Build-Once-SPA-Platform/finance/',
    repoUrl: 'https://github.com/build-once-spa/Build-Once-SPA-Platform',
  },
  {
    id: 'engineering-rfcs',
    categories: ['systems'],
    tag: 'Executable Architecture & AI-Agent Governance',
    title: `Engineering RFCs (RFC-001 – RFC-00${ACTIVE_RFC_COUNT})`,
    impact: `${EXECUTABLE_RFC_RULE_COUNT} deterministic AST, AI-stub, coverage, PR/ticket-sync & DAG rules`,
    summary: 'Versioned engineering and multi-agent AI governance standards (RFC-004) compiled into a JSON manifest consumed by CI gates—preventing parallel-agent drift, placeholder stubs, and circular imports without flaky LLM judges.',
    proof: `Pinned ${LATEST_RFC_MANIFEST_VERSION} manifest · Deterministic CI hard gates · 0 circular deps`,
    stack: ['AI Governance (RFC-004)', 'AST Linting', 'DAG Cycles', 'SARIF'],
    repoUrl: 'https://github.com/bbcawodu/engineering-rfcs',
  },
  {
    id: 'cs-guides',
    categories: ['systems'],
    tag: 'First-Principles Systems & Theory',
    title: 'Computer Science & Principal Engineering Guides',
    impact: 'Algorithms, computability, distributed systems & executive RFC craft',
    summary: 'Open-source first-principles study guides pairing rigorous theory with concrete numerical complexity contrasts and Principal-level engineering communication.',
    proof: 'Cross-audited Mermaid diagrams, formal + plain-English definitions',
    stack: ['Algorithms', 'Computability', 'System Design', 'RFC Craft'],
    repoUrl: 'https://github.com/bbcawodu/ComputerScienceGuide',
  },
]);
