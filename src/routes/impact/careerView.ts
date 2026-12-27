import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import {
  PRIOR_CAREER_ROLES,
  STREAMING_CAREER_DELIVERABLES,
} from '../../shared/data/index.ts';

/** Renders Funimation & Crunchyroll deliverables with explicit before-vs-after cost & time impact. */
export function renderCareerDeliverablesHtml(): string {
  const deliverables = STREAMING_CAREER_DELIVERABLES.map((d) => {
    const coKey = d.company.startsWith('Crunchyroll') ? 'crunchyroll' : 'funimation';
    return `
      <article class="deliv-card reveal" data-company="${coKey}">
        <div class="deliv-top">
          <span class="deliv-co">${escapeHtml(d.company)} · ${escapeHtml(d.role)} (${escapeHtml(d.period)})</span>
          <span class="deliv-scope">${escapeHtml(d.evidenceScope)}</span>
        </div>
        <h3>${escapeHtml(d.title)}</h3>
        <p class="deliv-desc">${escapeHtml(d.whatIDelivered)}</p>
        <div class="ba-grid">
          <div class="ba-box"><span class="ba-label">Before</span>${escapeHtml(d.beforeState)}</div>
          <div class="ba-box"><span class="ba-label">After My Delivery</span>${escapeHtml(d.afterState)}</div>
          <div class="ba-box impact"><span class="ba-label">Cost &amp; Time Impact</span><strong>${escapeHtml(d.costAndTimeImpact)}</strong></div>
        </div>
      </article>
    `;
  }).join('');

  const prior = PRIOR_CAREER_ROLES.map((r) => {
    const chips = r.stack?.length
      ? `<div class="chip-row">${r.stack.map((s) => `<span class="chip">${escapeHtml(s)}</span>`).join('')}</div>`
      : '';
    return `
      <div class="prior-card reveal">
        <span class="exp-meta">${escapeHtml(r.period)} · ${escapeHtml(r.org)}</span>
        <h4>${escapeHtml(r.role)}</h4>
        <span class="deliv-scope">${escapeHtml(r.scope)}</span>
        <p>${escapeHtml(r.summary)}</p>
        ${chips}
      </div>
    `;
  }).join('');

  return `<div class="deliverables-grid">${deliverables}</div><div class="prior-grid">${prior}</div>`;
}
