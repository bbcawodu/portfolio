import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import { ROLE_PERSPECTIVES } from '../data/index.ts';

/** Renders a calm, single-panel Role-Perspective Deep Dive switcher using WAI-ARIA roving tabs. */
export function renderRolePerspectivesHtml(): string {
  const tabsHtml = ROLE_PERSPECTIVES.map((entry, idx) => {
    const active = idx === 0;
    const id = escapeHtml(entry.id);

    return `<button type="button" role="tab" id="perspective-tab-${id}" aria-controls="perspective-panel-${id}" tabindex="${active ? '0' : '-1'}" aria-selected="${active}" class="filter-btn perspective-tab ${active ? 'active' : ''}" data-perspective-tab="${id}">${escapeHtml(entry.tabLabel)}</button>`;
  }).join('');

  const panelsHtml = ROLE_PERSPECTIVES.map((entry, idx) => {
    const active = idx === 0;
    const id = escapeHtml(entry.id);
    const bulletsHtml = entry.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('');

    const metricsHtml = entry.metrics
      .map(
        (m) => `<div class="perspective-metric"><span class="perspective-metric-val">${escapeHtml(m.value)}</span><span class="perspective-metric-label">${escapeHtml(m.label)}</span></div>`,
      )
      .join('');

    return `
      <div class="perspective-panel" id="perspective-panel-${id}" role="tabpanel" aria-labelledby="perspective-tab-${id}" data-perspective-panel="${id}" ${active ? '' : 'hidden'}>
        <div class="perspective-body">
          <div class="perspective-copy">
            <span class="sys-tag">${escapeHtml(entry.roleTitle)}</span>
            <h4>${escapeHtml(entry.headline)}</h4>
            <ul class="perspective-bullets">${bulletsHtml}</ul>
            <p class="perspective-note">${escapeHtml(entry.assumptionNote)}</p>
          </div>
          <div class="perspective-metrics" aria-label="${escapeHtml(entry.tabLabel)} key metrics">
            ${metricsHtml}
          </div>
        </div>
      </div>
    `;
  }).join('');

  return `
    <section class="perspective-shell reveal" aria-label="Role-Perspective Deep Dive Switcher">
      <div class="perspective-head">
        <div>
          <span class="sys-tag">Role-Perspective Deep Dive · Single-View Progressive Disclosure</span>
          <h3>Inspect Through Your Lens</h3>
        </div>
        <div class="perspective-tabs" role="tablist" aria-label="Stakeholder perspectives">
          ${tabsHtml}
        </div>
      </div>
      ${panelsHtml}
    </section>
  `;
}
