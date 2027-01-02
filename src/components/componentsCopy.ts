import {
  OPENCLIENT_CUSTOM_ELEMENT_COUNT,
  OPENCLIENT_PACKAGE_COUNT,
} from '../shared/data/index.ts';

/** Structured stage metadata for the 90-second executive architecture walkthrough. */
export interface ExecutiveWalkthroughStep {
  readonly id: string;
  readonly indexLabel: string;
  readonly tabLabel: string;
  readonly duration: string;
  readonly title: string;
  readonly summary: string;
  readonly proofPoints: ReadonlyArray<string>;
  readonly image: string;
  readonly liveUrl: string;
  readonly ctaLabel: string;
}

/** Canonical English UI copy for the executive architecture walkthrough shell. */
export const WALKTHROUGH_UI_COPY = Object.freeze({
  sectionAriaLabel: '90-Second Executive Architecture Walkthrough',
  kicker: '90-Second Executive Walkthrough · 4 Live Systems in 4 Clicks',
  heading: 'Inspect the Proof Without Switching Tabs',
  tablistAriaLabel: 'Executive Walkthrough Steps',
  stepCounterTotal: '04',
});

/** Formats the walkthrough step timing and ordinal readout (e.g. `0:00–0:22 · Step 01 of 04`). */
export function formatWalkthroughStepMeta(duration: string, indexLabel: string): string {
  return `${duration} · Step ${indexLabel} of ${WALKTHROUGH_UI_COPY.stepCounterTotal}`;
}

/** Canonical 4-stage executive walkthrough catalog rendered by `renderExecutiveWalkthroughHtml`. */
export const EXECUTIVE_WALKTHROUGH_STEPS: ReadonlyArray<ExecutiveWalkthroughStep> = Object.freeze([
  {
    id: 'workbench',
    indexLabel: '01',
    tabLabel: 'Smart TV LRUD & Reader',
    duration: '0:00–0:22',
    title: `${OPENCLIENT_CUSTOM_ELEMENT_COUNT} Zero-Framework Web Components Under a 240 KB TV Cap`,
    summary:
      'Navigate a 108-title cinema hero catalog, virtualized recycler rails, and a 132-page RTL/LTR manga & comics reader with spatial D-pad LRUD navigation and 0.00 CLS memory reclamation — zero React or Vue.',
    proofPoints: [
      '<= 240 KB Smart TV gzip cap',
      '625+ test files · ES2017 legacy bundle',
      `${OPENCLIENT_PACKAGE_COUNT} published @openwebclient/* packages`,
    ],
    image: 'previews/openwebclient-workbench.jpg',
    liveUrl: 'https://openwebclient-workbench.web.app/',
    ctaLabel: 'Open Component Workbench ↗',
  },
  {
    id: 'composer',
    indexLabel: '02',
    tabLabel: 'Multi-Target Media App',
    duration: '0:22–0:45',
    title: 'One Core Composed Across Web, Mobile, Tizen .wgt & webOS .ipk',
    summary:
      'Switch live between commercial OTT and self-hosted Jellyfin backends via Dependency Injection without changing a single UI view—backed by 3-viewport headless Chromium visual baselines.',
    proofPoints: [
      '7 target builds including Tizen & webOS',
      '140 dual-mode wire + headless Chromium tests',
      '12 studio key-art assets · 0 JS bloat',
    ],
    image: 'previews/media-composer.jpg',
    liveUrl: 'https://openwebclient-media.web.app/',
    ctaLabel: 'Open Media Composer ↗',
  },
  {
    id: 'abac',
    indexLabel: '03',
    tabLabel: 'HIPAA Row-Prefix ABAC',
    duration: '0:45–1:08',
    title: 'Cross-Tenant PHI Read Blocked at Infrastructure Policy Layer (HTTP 403)',
    summary:
      'Start in Sky-High Super-Admin seeing all hospitals in one partitioned KV table, drop into an isolated hospital coordinator role, and click Attempt Cross-Tenant Read to watch row-prefix ABAC deny neighboring partitions even if app code had a bug.',
    proofPoints: [
      '7-probe automated policy boundary suite',
      'Live Web Crypto SHA-256 across 4 subpaths',
      '$0–$1.50/mo cloud-agnostic floor',
    ],
    image: 'previews/clinical-portal.jpg',
    liveUrl: 'https://build-once-spa-platform.web.app/',
    ctaLabel: 'Open Clinical Portal ↗',
  },
  {
    id: 'enclave',
    indexLabel: WALKTHROUGH_UI_COPY.stepCounterTotal,
    tabLabel: 'Sovereign 4-Enclave SHA',
    duration: '1:08–1:30',
    title: 'Zero-Rebuild Low-to-High Enclave Promotion & Offline FMV',
    summary:
      'Watch one byte-identical SHA-256 artifact promote across NIPR Dev, Sovereign IL4/5 previews (HTTP 403 gated), air-gapped SCIF, and offline file:// alongside a zero-iframe 24fps Daylight/FLIR telemetry console.',
    proofPoints: [
      '0 rebuilds across 4 security tiers',
      '0 external egress / 0 iframes',
      'Frame-accurate (-1/+1) JSON debrief export',
    ],
    image: 'previews/defense-fmv.jpg',
    liveUrl: 'https://build-once-spa-platform.web.app/defense/',
    ctaLabel: 'Open Defense FMV Console ↗',
  },
]);

/** Canonical English UI copy for stacked architecture flow diagrams. */
export const DIAGRAM_FLOW_COPY = Object.freeze({
  ariaLabel: 'Architecture Flow Stages',
  connectorGlyph: '↓',
});
