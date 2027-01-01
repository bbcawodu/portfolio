import { resolveStaticAssetUrl } from '@build-once-spa/runtime-base-path';
import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import { DEFAULT_ROUTE_PATH } from '../shared/config/index.ts';
import {
  OPENCLIENT_CUSTOM_ELEMENT_COUNT,
  OPENCLIENT_PACKAGE_COUNT,
} from '../shared/data/index.ts';

interface ExecutiveWalkthroughStep {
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

const WALKTHROUGH_STEPS: ReadonlyArray<ExecutiveWalkthroughStep> = Object.freeze([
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
    proofPoints: ['7 target builds including Tizen & webOS', '140 dual-mode wire + headless Chromium tests', '12 studio key-art assets · 0 JS bloat'],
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
    proofPoints: ['7-probe automated policy boundary suite', 'Live Web Crypto SHA-256 across 4 subpaths', '$0–$1.50/mo cloud-agnostic floor'],
    image: 'previews/clinical-portal.jpg',
    liveUrl: 'https://build-once-spa-platform.web.app/',
    ctaLabel: 'Open Clinical Portal ↗',
  },
  {
    id: 'enclave',
    indexLabel: '04',
    tabLabel: 'Sovereign 4-Enclave SHA',
    duration: '1:08–1:30',
    title: 'Zero-Rebuild Low-to-High Enclave Promotion & Offline FMV',
    summary:
      'Watch one byte-identical SHA-256 artifact promote across NIPR Dev, Sovereign IL4/5 previews (HTTP 403 gated), air-gapped SCIF, and offline file:// alongside a zero-iframe 24fps Daylight/FLIR telemetry console.',
    proofPoints: ['0 rebuilds across 4 security tiers', '0 external egress / 0 iframes', 'Frame-accurate (-1/+1) JSON debrief export'],
    image: 'previews/defense-fmv.jpg',
    liveUrl: 'https://build-once-spa-platform.web.app/defense/',
    ctaLabel: 'Open Defense FMV Console ↗',
  },
]);

/** Wraps dynamic OpenClient component & package counts in live-stat spans for runtime DOM sync. */
function formatWalkthroughLiveHtml(raw: string): string {
  return escapeHtml(raw)
    .replace(
      `${OPENCLIENT_CUSTOM_ELEMENT_COUNT} Zero-Framework Web Components`,
      `<span data-live-stat="owc-wc-count">${OPENCLIENT_CUSTOM_ELEMENT_COUNT}</span> Zero-Framework Web Components`,
    )
    .replace(
      `${OPENCLIENT_PACKAGE_COUNT} published @openwebclient/* packages`,
      `<span data-live-stat="owc-pkg-count">${OPENCLIENT_PACKAGE_COUNT}</span> published @openwebclient/* packages`,
    );
}

/** Renders an interactive 90-second 4-stage executive walkthrough strip with live console previews. */
export function renderExecutiveWalkthroughHtml(basePath = DEFAULT_ROUTE_PATH): string {
  return `
    <section class="walkthrough-shell reveal" aria-label="90-Second Executive Architecture Walkthrough">
      <div class="arch-diagram-head">
        <div>
          <span class="sys-tag">90-Second Executive Walkthrough · 4 Live Systems in 4 Clicks</span>
          <h3>Inspect the Proof Without Switching Tabs</h3>
        </div>
        <div class="wt-tabs" role="tablist" aria-label="Executive Walkthrough Steps">
          ${WALKTHROUGH_STEPS.map(
            (s, i) =>
              `<button type="button" role="tab" id="wt-tab-${escapeHtml(s.id)}" aria-controls="wt-panel-${escapeHtml(s.id)}" tabindex="${i === 0 ? '0' : '-1'}" aria-selected="${i === 0}" class="filter-btn ${i === 0 ? 'active' : ''}" data-walkthrough-step="${escapeHtml(s.id)}">${escapeHtml(s.indexLabel)} · ${escapeHtml(s.tabLabel)}</button>`,
          ).join('')}
        </div>
      </div>
      ${WALKTHROUGH_STEPS.map((s, i) => {
        const imgUrl = resolveStaticAssetUrl(s.image, { basePath });
        return `
          <div class="wt-panel" id="wt-panel-${escapeHtml(s.id)}" role="tabpanel" aria-labelledby="wt-tab-${escapeHtml(s.id)}" data-walkthrough-panel="${escapeHtml(s.id)}" ${i === 0 ? '' : 'hidden'}>
            <a class="wt-media" href="${escapeHtml(s.liveUrl)}" aria-label="${escapeHtml(s.ctaLabel)}: ${escapeHtml(s.title)}" target="_blank" rel="noopener">
              <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(s.title)}" width="960" height="540" decoding="async" loading="eager" />
            </a>
            <div class="wt-copy">
              <span class="wt-time">${escapeHtml(s.duration)} · Step ${escapeHtml(s.indexLabel)} of 04</span>
              <h4>${formatWalkthroughLiveHtml(s.title)}</h4>
              <p>${escapeHtml(s.summary)}</p>
              <ul class="wt-points">${s.proofPoints.map((pt) => `<li>${formatWalkthroughLiveHtml(pt)}</li>`).join('')}</ul>
              <div class="cta-row">
                <a class="btn primary" href="${escapeHtml(s.liveUrl)}" target="_blank" rel="noopener">${escapeHtml(s.ctaLabel)}</a>
              </div>
            </div>
          </div>
        `;
      }).join('')}
    </section>
  `;
}
