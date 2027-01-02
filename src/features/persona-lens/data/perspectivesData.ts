import { readPortfolioEcosystemStats, type EcosystemStatsSummary } from '../../ecosystem-stats/index.ts';
import { deepFreeze } from '../../../shared/utils/index.ts';
import type { RolePerspectiveEntry } from '../types.ts';
import { PERSPECTIVES_LABEL_KEY, resolvePerspectivesLabel } from './perspectivesCopy.ts';

/** Builds ordered stakeholder perspectives from live or static `EcosystemStatsSummary`. */
export function buildRolePerspectives(
  stats: EcosystemStatsSummary = readPortfolioEcosystemStats(),
): ReadonlyArray<RolePerspectiveEntry> {
  return deepFreeze([
  {
    id: 'default',
    tabLabel: resolvePerspectivesLabel(PERSPECTIVES_LABEL_KEY.defaultTab),
    roleTitle: resolvePerspectivesLabel(PERSPECTIVES_LABEL_KEY.defaultTitle),
    headline: 'Unified client platforms, cloud-agnostic edge delivery, and executable multi-agent governance.',
    bullets: Object.freeze([
      'Led Crunchyroll’s Samsung Tizen & LG webOS Smart TV apps 0-to-1 into production with high-reliability production telemetry and rapid launch-day DRM/CORS incident mitigation, then unified 14+ living-room targets serving 20M+ viewers.',
      'One byte-identical SHA-256 web bundle promotes unchanged across root domains, subpaths, sovereign enclaves, and offline file:// with zero rebuilds.',
      'Provider-agnostic capability ports (SpaHostingPort, StoragePort, CryptographicKmsPort, ChangesetPort, TaskTrackerPort) eliminate single-vendor lock-in.',
      `${stats.totalPublishedPackages} published acyclic npm packages and ${stats.executableRuleCount} executable RFC rules (${stats.latestManifestVersion}) enforced deterministically in CI.`,
    ]),
    metrics: Object.freeze([
      { value: '20M+ Viewers', label: '14+ Smart TV & Console Targets' },
      { value: `${stats.totalPublishedPackages} Packages`, label: 'Published Acyclic npm DAG' },
      { value: `${stats.executableRuleCount} Rules`, label: `${stats.activeRfcCount} Executable RFCs (${stats.latestManifestVersion})` },
      { value: '~$140K-$306K/yr', label: '10-12 Eng Org Velocity & Cloud ROI' },
    ]),
    assumptionNote: 'Select any stakeholder role tab above to tailor the portfolio view, or return to Default at any time.',
  },
  {
    id: 'designer',
    tabLabel: resolvePerspectivesLabel(PERSPECTIVES_LABEL_KEY.designerTab),
    roleTitle: resolvePerspectivesLabel(PERSPECTIVES_LABEL_KEY.designerTitle),
    headline: 'Smooth responsive layouts from phone to 10-foot TV with zero clipped text or boxes.',
    bullets: Object.freeze([
      'Drag one continuous 0 -> 1 slider (320px-1920px) to verify every breakpoint smoothly without reloading the page.',
      'Automated box-containment checks enforce >=10px SVG text padding and zero overflowing HTML controls.',
      'Navigation adapts per screen (top bar, drawer, mobile bottom bar, TV rail) with >=40px touch and 48px TV targets.',
      'Cinema-grade polish: 0.00 CLS layout stability, reduced-motion & high-contrast support, and zero raw emojis in chrome.',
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
    tabLabel: resolvePerspectivesLabel(PERSPECTIVES_LABEL_KEY.engineerTab),
    roleTitle: resolvePerspectivesLabel(PERSPECTIVES_LABEL_KEY.engineerTitle),
    headline: 'Deterministic layout engine, zero-framework runtime, and polyglot executable RFC gates.',
    bullets: Object.freeze([
      'Pure (DeviceContext, ContainerDimensions) Display Matrix with toggleable strictBinding and 0 -> 1 scale overrides.',
      'Authored in maximum-strict TypeScript; configurably governs repos across a continuous [0, 1] typing topology across Web, Python, C#/ASP.NET, and C++.',
      `${stats.openclientCustomElementCount} zero-framework Web Components (<=35 KB core shell, <=240 KB TV cap) plus Shaka ABR playback and 14+ target adapters.`,
      `${stats.executableRuleCount} executable AST, AI-stub, coverage, PR/ticket-sync & DAG rules across ${stats.activeRfcCount} versioned RFCs (${stats.latestManifestVersion}).`,
    ]),
    metrics: Object.freeze([
      { value: '[0, 1] Scale', label: 'Configurable Typing Topology' },
      { value: `${stats.openclientCustomElementCount} WCs`, label: '<=240 KB Smart TV Cap' },
      { value: `${stats.executableRuleCount} Rules`, label: `${stats.activeRfcCount} Executable RFCs (${stats.latestManifestVersion})` },
      { value: '0 Cycles', label: 'Acyclic Dependency DAG' },
    ]),
    assumptionNote: 'Enforced on every PR via @build-once-spa/governance without flaky LLM judges.',
  },
  {
    id: 'manager',
    tabLabel: resolvePerspectivesLabel(PERSPECTIVES_LABEL_KEY.managerTab),
    roleTitle: resolvePerspectivesLabel(PERSPECTIVES_LABEL_KEY.managerTitle),
    headline: 'Automated 5-State Delivery workflow that stops "Merged but broken in prod" surprises.',
    bullets: Object.freeze([
      'Tickets stay in Merged · Pending Live across GitHub Projects v2 or Jira Cloud (TaskTrackerPort) until a real headless browser confirms live production SHA parity.',
      'Automated version.json polling and live-origin smoke probes detect deployment drift in 60-180 seconds.',
      'Failed post-merge CI, publish, or live checks automatically reopen tickets as Verification Failed with error traces.',
      'Reclaims ~85-210 eng-hrs/yr per 10-engineer team by replacing manual post-deploy QA sweeps and status chasing.',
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
    tabLabel: resolvePerspectivesLabel(PERSPECTIVES_LABEL_KEY.executiveTab),
    roleTitle: resolvePerspectivesLabel(PERSPECTIVES_LABEL_KEY.executiveTitle),
    headline: 'Measurable cloud & CI savings, zero vendor lock-in, and regulated enterprise portability.',
    bullets: Object.freeze([
      'Conservative ROI rollup: ~$31.8K-$70K/yr governance & UX savings plus ~$108K-$236K/yr Build-Once CI/PaaS savings.',
      'One byte-identical SHA-256 bundle deploys unchanged across static edge CDNs ($0/mo floor), private origin gates, sovereign enclaves, or offline file://.',
      'Regulated compliance proven across HIPAA Multi-Tenant Row-Prefix ABAC and Sovereign IL4/5 air-gapped SCIF deployments.',
      'Enterprise track record: Sony 20M-viewer 0-to-1 Samsung/LG TV launches & multi-OEM unification, J.P. Morgan CIB global PnL engine, and Home Depot / Blinds.com.',
    ]),
    metrics: Object.freeze([
      { value: '~$31.8K-$70K/yr', label: 'Governance & UX Savings' },
      { value: '~$108K-$236K/yr', label: 'Build-Once CI/PaaS ROI' },
      { value: '0 Lock-In', label: 'HIPAA / Sovereign / Air-Gap' },
      { value: '20M+ Viewers', label: 'Sony, JPM & Home Depot' },
    ]),
    assumptionNote: 'Baseline: 10-12 engineer org at $100/hr blended rate vs. managed PaaS seats and per-env CI rebuilds.',
  },
  {
    id: 'founder',
    tabLabel: resolvePerspectivesLabel(PERSPECTIVES_LABEL_KEY.founderTab),
    roleTitle: resolvePerspectivesLabel(PERSPECTIVES_LABEL_KEY.founderTitle),
    headline: 'Launch regulated products fast on a $0–$1/mo cloud-agnostic floor instead of burning runway on PaaS lock-in.',
    bullets: Object.freeze([
      'Start on a $0/mo static edge CDN floor or a $0.05–$1.50/mo private cloud HIPAA residency floor instead of $2.5K–$4.5K/mo enterprise PaaS tiers before scale.',
      'Ship Web, Mobile, and Smart TVs from one shared core without hiring separate platform squads or rewriting later.',
      'Deterministic AI guardrails (RFC-004) let small teams multiply output with coding agents without silent tech debt.',
      'Proven 0-to-1 technical leader: Crunchyroll Samsung Tizen & LG webOS Smart TV apps, Funimation Discord Rich Presence, Care Advisors, and Blinds.com pricing tools.',
    ]),
    metrics: Object.freeze([
      { value: '$0 – $1/mo', label: 'Static Edge / Private Cloud Floor' },
      { value: '1 Shared Core', label: 'Web, Mobile & Smart TV' },
      { value: '~$140K-$306K/yr', label: 'Combined Runway Saved' },
      { value: '0 Vendor Lock', label: 'Move Clouds Anytime' },
    ]),
    assumptionNote: 'Conservative 5-12 engineer startup baseline vs. enterprise PaaS seats, multi-platform teams, and rebuild CI.',
  },
  {
    id: 'researcher',
    tabLabel: resolvePerspectivesLabel(PERSPECTIVES_LABEL_KEY.researcherTab),
    roleTitle: resolvePerspectivesLabel(PERSPECTIVES_LABEL_KEY.researcherTitle),
    headline: 'Bit-packed genetic codecs, raw WebGL medical shaders, columnar buffers, and verifiable state machines.',
    bullets: Object.freeze([
      'Lossless 2-bit DNA codec achieves an exact 4.00x memory compression (2 bits/base vs. 8-bit ASCII) with live point-mutation diffing.',
      'Raw WebGL GLSL 16-bit Shepp-Logan CT shader and 3D B-DNA helix execute zero-dependency GPU math directly in-browser.',
      'Columnar TypedArray aggregation across 50,000 synthetic financial rows contrasts cache-local scans vs. naive object arrays.',
      'Formal executable governance: acyclic dependency DAG verification, 5-state Delivery FSM, and open CS study guides.',
    ]),
    metrics: Object.freeze([
      { value: '4.00x Exact', label: 'Lossless 2-Bit DNA Codec' },
      { value: '16-Bit GLSL', label: 'Raw WebGL CT Shader' },
      { value: '50,000 Rows', label: 'Columnar TypedArray Lab' },
      { value: '0 DAG Cycles', label: 'Formal Acyclic Graph' },
    ]),
    assumptionNote: 'All interactive bio-imaging, genetic codec, and financial labs run 100% client-side with zero external egress.',
  },
  ]);
}

/** Ordered stakeholder perspectives (Default + 6 roles) displayed via single-panel progressive disclosure. */
export const ROLE_PERSPECTIVES: ReadonlyArray<RolePerspectiveEntry> = buildRolePerspectives();
