import { ACTIVE_RFC_COUNT, EXECUTABLE_RFC_RULE_COUNT, LATEST_RFC_MANIFEST_VERSION } from './ecosystemStats.ts';

/** Canonical stakeholder persona identifier for the single-panel deep-dive switcher. */
export type RolePerspectiveId = 'designer' | 'engineer' | 'manager' | 'executive';

/** Quantitative metric tile displayed inside a role-perspective panel. */
export interface RolePerspectiveMetric {
  readonly value: string;
  readonly label: string;
}

/** Single-pane stakeholder deep dive surfacing 4 crisp bullets and hard metrics. */
export interface RolePerspectiveEntry {
  readonly id: RolePerspectiveId;
  readonly tabLabel: string;
  readonly roleTitle: string;
  readonly headline: string;
  readonly bullets: ReadonlyArray<string>;
  readonly metrics: ReadonlyArray<RolePerspectiveMetric>;
  readonly assumptionNote: string;
}

/** Ordered stakeholder perspectives displayed via single-panel progressive disclosure. */
export const ROLE_PERSPECTIVES: ReadonlyArray<RolePerspectiveEntry> = Object.freeze([
  {
    id: 'designer',
    tabLabel: 'Product Designer',
    roleTitle: 'Product & Design Systems Craft',
    headline: 'Continuous responsive geometry, zero clipped boxes, and gated cinema motion.',
    bullets: Object.freeze([
      '0 -> 1 continuous layout scrubber (320px-1920px) proving smooth transitions across mobile, tablet, desktop, and 10ft TV.',
      'Zero clipped boxes enforced by RFC-005 element-level SVG (>=10px text padding) and HTML parent box-containment gates.',
      'Adaptive navigation chrome (top-bar, top-bar-drawer, bottom-bar, collapsed-rail) with >=40px touch and 48px TV hit targets.',
      'Gated cinema motion (0.00 CLS glide, prefers-reduced-motion bypass, forced-colors support, and zero raw chrome emojis).',
    ]),
    metrics: Object.freeze([
      { value: '0px', label: 'SVG & HTML Box Leaks' },
      { value: '320-1920px', label: '0 -> 1 Continuous Sweep' },
      { value: '>=40px / 48px', label: 'Touch & TV Hit Floor' },
      { value: '0.00 CLS', label: 'Gated Motion Stability' },
    ]),
    assumptionNote: 'Verified automatically in headless Chromium across all 6 routes and 9 continuous scale samples.',
  },
  {
    id: 'engineer',
    tabLabel: 'Staff Engineer',
    roleTitle: 'Staff / Principal Systems Architecture',
    headline: 'Pure Display Matrix, strict zero-framework runtime, and executable RFC gates.',
    bullets: Object.freeze([
      'Pure deterministic (DeviceContext, ContainerDimensions) Display Matrix with toggleable strictBinding and 0 -> 1 scale overrides.',
      'Maximum-strict TypeScript (0 any, 0 type-check suppressions) driving a <=35 KB TV shell (<=210 KB gzip cap) with zero React/Vue runtime.',
      'Server-Driven UI (SDUI), Multi-CDN/BOLA adaptive bitrate (ABR) playback, and dependency-inverted adapters across 14+ targets.',
      `${EXECUTABLE_RFC_RULE_COUNT} executable AST, AI-stub, coverage, PR/ticket-sync & DAG rules across ${ACTIVE_RFC_COUNT} versioned RFCs (${LATEST_RFC_MANIFEST_VERSION}).`,
    ]),
    metrics: Object.freeze([
      { value: '0 any', label: 'Strict TypeScript Ceiling' },
      { value: '<=35 KB', label: 'Smart TV Core Shell' },
      { value: `${EXECUTABLE_RFC_RULE_COUNT} Rules`, label: `${ACTIVE_RFC_COUNT} Executable RFCs (${LATEST_RFC_MANIFEST_VERSION})` },
      { value: '0 Cycles', label: 'Dependency Graph Hygiene' },
    ]),
    assumptionNote: 'Enforced on every PR via @build-once-spa/governance without flaky LLM judges.',
  },
  {
    id: 'manager',
    tabLabel: 'EM / PM',
    roleTitle: 'Engineering Manager & Product Delivery',
    headline: 'Deterministic 5-State Delivery FSM closing the "Hallucinated Done" ticket loop.',
    bullets: Object.freeze([
      'Deterministic 5-State Delivery FSM keeps issues open in Merged · Pending Live until real production telemetry confirms live parity.',
      'Automated version.json SHA polling and headless Chromium live-origin probes detect production drift within 60-180s.',
      'Auto-reopens tickets to Verification Failed with actionable failure traces whenever post-merge CI, publish, or live probes fail.',
      'Reclaims ~85-210 eng-hrs/yr per 10-engineer team by eliminating manual post-deploy QA sweeps and false-"Done" rework.',
    ]),
    metrics: Object.freeze([
      { value: '0%', label: 'False-"Done" Ticket Rate' },
      { value: '60-180s', label: 'Live Drift Detection' },
      { value: '~85-210 hrs/yr', label: 'Saved per 10-Eng Team' },
      { value: '5-State FSM', label: 'Auto-Reopen on Failure' },
    ]),
    assumptionNote: 'Conservative 10-engineer baseline assuming 2-4 weekly releases and 15-30 min manual smoke checks.',
  },
  {
    id: 'executive',
    tabLabel: 'CTO',
    roleTitle: 'VP of Engineering & CTO Executive Rollup',
    headline: 'Conservative assumption-stated ROI, zero vendor lock-in, and regulated portability.',
    bullets: Object.freeze([
      'Conservative Cost-Benefit rollup: ~$31.8K-$70K/yr governance & UX regression savings + ~$108K-$236K/yr Build-Once CI/PaaS savings.',
      'Zero vendor lock-in: one byte-identical SHA-256 artifact deploys unchanged across AWS S3/CloudFront, Cloudflare, Netlify, or file://.',
      'Regulated portability proven across HIPAA Private AWS (DynamoDB LeadingKeys ABAC) and GovCloud IL4/5 / air-gapped SCIF enclaves.',
      'Proven execution track record: J.P. Morgan CIB air-gapped global PnL engine (Python/Django/pandas/kdb+ + React/AGGraph) & Sony 20M-viewer unification.',
    ]),
    metrics: Object.freeze([
      { value: '~$31.8K-$70K/yr', label: 'Governance & UX Savings' },
      { value: '~$108K-$236K/yr', label: 'Build-Once CI/PaaS ROI' },
      { value: '0 Lock-In', label: 'HIPAA / GovCloud / Air-Gap' },
      { value: '20M+ Viewers', label: 'Sony & JPM CIB Track Record' },
    ]),
    assumptionNote: 'Baseline: 10-12 engineer org at $100/hr blended rate vs. managed PaaS seats and per-env CI rebuilds.',
  },
]);
