import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import {
  ENGAGEMENT_FILTERS,
  ENGAGEMENT_FILTER_ID,
  ENGAGEMENT_GOVERNANCE_PILLARS,
  ENGAGEMENT_OFFERINGS,
  buildEngagementMailtoHref,
  type EngagementFilterOption,
  type EngagementOffering,
} from '../../shared/data/index.ts';

function countOfferingsForFilter(filterId: EngagementFilterOption['id']): number {
  if (filterId === ENGAGEMENT_FILTER_ID.all) return ENGAGEMENT_OFFERINGS.length;

  return ENGAGEMENT_OFFERINGS.filter((item) => item.category === filterId).length;
}

function renderEngagementCardHtml(item: EngagementOffering): string {
  const mailtoHref = buildEngagementMailtoHref(item.mailtoSubject);

  return `
      <article class="sys-card reveal" data-engagement-category="${escapeHtml(item.category)}">
        <span class="sys-tag">${escapeHtml(item.categoryLabel)}</span>
        <h3>${escapeHtml(item.title)}</h3>
        <div class="sys-impact">${escapeHtml(item.cadence)}</div>
        <p>${escapeHtml(item.summary)}</p>
        <div class="sys-proof">${escapeHtml(item.proof)}</div>
        <div class="chip-row">${item.deliverables.map((d) => `<span class="chip">${escapeHtml(d)}</span>`).join('')}</div>
        <div class="card-links">
          <a href="${escapeHtml(mailtoHref)}">Inquire via Email ↗</a>
        </div>
      </article>
  `;
}

/** Renders the independent engineering, advisory, audit, and commercial OSS engagements section. */
export function renderEngagementsSectionHtml(): string {
  const filterButtonsHtml = ENGAGEMENT_FILTERS.map((opt, idx) => {
    const active = idx === 0;
    const count = countOfferingsForFilter(opt.id);

    return `<button type="button" role="tab" id="engagements-filter-tab-${escapeHtml(opt.id)}" aria-controls="engagements-filter-panel" tabindex="${active ? '0' : '-1'}" aria-selected="${active ? 'true' : 'false'}" class="filter-btn${active ? ' active' : ''}" data-engagement-filter="${escapeHtml(opt.id)}">${escapeHtml(opt.label)} (${count})</button>`;
  }).join('');

  const cardsHtml = ENGAGEMENT_OFFERINGS.map(renderEngagementCardHtml).join('');
  const pillarsHtml = ENGAGEMENT_GOVERNANCE_PILLARS.map(
    (pillar) => `
      <div class="engagement-trust-pill">
        <strong>${escapeHtml(pillar.label)}</strong>
        <span>${escapeHtml(pillar.detail)}</span>
      </div>
    `,
  ).join('');

  return `<section id="engagements" class="section">
      <div class="wrap">
        <div class="section-kicker">Independent Consulting &amp; Advisory</div>
        <h2>Eight structured ways to engage directly.</h2>
        <p class="section-intro">Alongside Staff / Principal full-time roles, I partner with engineering leaders and founders through outcome-scoped SOWs, fractional retainers, fixed-scope audits, and commercial OSS adapters.</p>
        <div class="filter-bar engagements-filter-bar" role="tablist" aria-label="Filter engagement models by category">${filterButtonsHtml}</div>
        <p id="engagements-filter-status" class="filter-status" role="status" aria-live="polite">Showing ${ENGAGEMENT_OFFERINGS.length} of ${ENGAGEMENT_OFFERINGS.length} engagements · All Models</p>
        <div id="engagements-filter-panel" role="tabpanel" aria-labelledby="engagements-filter-tab-all">
          <p id="engagements-filter-empty" class="filter-empty" hidden>No engagement models match this category filter. Select All Models to view every option.</p>
          <div class="systems-grid">${cardsHtml}</div>
        </div>
        <div class="engagement-trust-strip" aria-label="Engagement Governance and Contracting Standards">${pillarsHtml}</div>
      </div>
    </section>`;
}
