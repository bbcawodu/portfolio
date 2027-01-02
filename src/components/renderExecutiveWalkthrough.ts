import { resolveStaticAssetUrl } from '@build-once-spa/runtime-base-path';
import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import { DEFAULT_ROUTE_PATH } from '../shared/config/index.ts';
import {
  OPENCLIENT_CUSTOM_ELEMENT_COUNT,
  OPENCLIENT_PACKAGE_COUNT,
} from '../shared/data/index.ts';
import {
  EXECUTIVE_WALKTHROUGH_STEPS,
  WALKTHROUGH_UI_COPY,
  formatWalkthroughStepMeta,
} from './componentsCopy.ts';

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
    <section class="walkthrough-shell reveal" aria-label="${escapeHtml(WALKTHROUGH_UI_COPY.sectionAriaLabel)}">
      <div class="arch-diagram-head">
        <div>
          <span class="sys-tag">${escapeHtml(WALKTHROUGH_UI_COPY.kicker)}</span>
          <h3>${escapeHtml(WALKTHROUGH_UI_COPY.heading)}</h3>
        </div>
        <div class="wt-tabs" role="tablist" aria-label="${escapeHtml(WALKTHROUGH_UI_COPY.tablistAriaLabel)}">
          ${EXECUTIVE_WALKTHROUGH_STEPS.map(
            (s, i) =>
              `<button type="button" role="tab" id="wt-tab-${escapeHtml(s.id)}" aria-controls="wt-panel-${escapeHtml(s.id)}" tabindex="${i === 0 ? '0' : '-1'}" aria-selected="${i === 0}" class="filter-btn ${i === 0 ? 'active' : ''}" data-walkthrough-step="${escapeHtml(s.id)}">${escapeHtml(s.indexLabel)} · ${escapeHtml(s.tabLabel)}</button>`,
          ).join('')}
        </div>
      </div>
      ${EXECUTIVE_WALKTHROUGH_STEPS.map((s, i) => {
        const imgUrl = resolveStaticAssetUrl(s.image, { basePath });
        return `
          <div class="wt-panel" id="wt-panel-${escapeHtml(s.id)}" role="tabpanel" aria-labelledby="wt-tab-${escapeHtml(s.id)}" data-walkthrough-panel="${escapeHtml(s.id)}" ${i === 0 ? '' : 'hidden'}>
            <a class="wt-media" href="${escapeHtml(s.liveUrl)}" aria-label="${escapeHtml(s.ctaLabel)}: ${escapeHtml(s.title)}" target="_blank" rel="noopener">
              <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(s.title)}" width="960" height="540" decoding="async" loading="eager" />
            </a>
            <div class="wt-copy">
              <span class="wt-time">${escapeHtml(formatWalkthroughStepMeta(s.duration, s.indexLabel))}</span>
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
