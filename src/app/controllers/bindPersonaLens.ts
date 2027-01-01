import type { SbcPersonaLens } from '@openwebclient/ui-chrome';
import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import {
  readPortfolioEcosystemState,
  readPortfolioEcosystemStats,
  selectEcosystemStats,
  type EcosystemState,
} from '../../features/ecosystem-stats/index.ts';
import {
  ROLE_PERSPECTIVE_ID,
  buildPersonaHeroLenses,
  buildRolePerspectives,
  parsePersonaLens,
  persistPersonaLens,
  renderHeroImpactMetricRowHtml,
  resolveInitialPersonaLens,
  type PersonaLensId,
} from '../../features/persona-lens/index.ts';
import { ARIA_ATTR, DOM_SELECTOR } from '../../shared/config/index.ts';
import { bindRovingTablist } from '../../shared/utils/index.ts';
import { resolvePortfolioHref, selectPageMeta } from '../router/index.ts';

/** Applies the selected persona lens framing in-place to the hero and syncs any role perspective tabs on the page. */
export function applyPersonaLensToDom(
  rootEl: HTMLElement,
  lens: PersonaLensId,
  basePath: string,
  isFile: boolean,
): void {
  const ecoStats = readPortfolioEcosystemStats();
  const config = buildPersonaHeroLenses(ecoStats)[lens];

  const kickerEl = rootEl.querySelector<HTMLElement>('#hero-lens-kicker');
  const titleEl = rootEl.querySelector<HTMLElement>('#hero-lens-headline');
  const leadEl = rootEl.querySelector<HTMLElement>('#hero-lens-lead');
  const ctaEl = rootEl.querySelector<HTMLAnchorElement>('#hero-primary-cta');
  const impactPanelEl = rootEl.querySelector<HTMLElement>('.impact-panel');

  if (kickerEl) kickerEl.innerHTML = `<span class="kicker-dot" aria-hidden="true"></span>${escapeHtml(config.kicker)}`;
  if (titleEl) titleEl.textContent = config.headline;
  if (leadEl) leadEl.textContent = config.lead;

  for (const el of [titleEl, leadEl, impactPanelEl]) {
    if (!el) continue;
    el.classList.remove('lens-updated');
    void el.offsetWidth;
    el.classList.add('lens-updated');
  }

  if (ctaEl) {
    const targetPage = selectPageMeta(config.primaryCta.pageId).id;
    ctaEl.textContent = config.primaryCta.label;
    ctaEl.setAttribute('data-route-id', targetPage);
    ctaEl.setAttribute('href', resolvePortfolioHref(targetPage, basePath, isFile));
  }

  const panelLeftEl = rootEl.querySelector<HTMLElement>('#hero-panel-left');
  const panelRightEl = rootEl.querySelector<HTMLElement>('#hero-panel-right');
  const metricsHost = rootEl.querySelector<HTMLElement>('#hero-impact-metrics');

  if (panelLeftEl) panelLeftEl.textContent = config.panelLeft;
  if (panelRightEl) panelRightEl.textContent = config.panelRight;

  if (metricsHost) {
    metricsHost.innerHTML = config.metrics
      .map((item) => renderHeroImpactMetricRowHtml(item, ecoStats))
      .join('');
  }

  rootEl.querySelectorAll<HTMLButtonElement>('button[data-hero-lens]').forEach((btn) => {
    const active = btn.dataset['heroLens'] === lens;
    btn.classList.toggle('active', active);
    btn.setAttribute(ARIA_ATTR.selected, active ? 'true' : 'false');
    btn.tabIndex = active ? 0 : -1;
  });

  const matchingTab = rootEl.querySelector<HTMLButtonElement>(`button[data-perspective-tab="${lens}"]`);
  if (matchingTab && matchingTab.getAttribute(ARIA_ATTR.selected) !== 'true') {
    rootEl.querySelectorAll<HTMLButtonElement>('button[data-perspective-tab]').forEach((b) => {
      const active = b === matchingTab;
      b.classList.toggle('active', active);
      b.setAttribute(ARIA_ATTR.selected, active ? 'true' : 'false');
      b.tabIndex = active ? 0 : -1;
    });
    rootEl.querySelectorAll<HTMLElement>(DOM_SELECTOR.perspectivePanel).forEach((p) => {
      p.hidden = p.dataset['perspectivePanel'] !== lens;
    });
  }

  const entry = buildRolePerspectives(ecoStats).find((item) => item.id === lens);
  if (entry) {
    const roleBadge = rootEl.querySelector<HTMLElement>('#perspective-active-role');
    const summaryHeadline = rootEl.querySelector<HTMLElement>('#perspective-summary-headline');
    if (roleBadge) roleBadge.textContent = entry.tabLabel;
    if (summaryHeadline) summaryHeadline.textContent = entry.headline;
  }
}

/** Syncs `<sbc-persona-lens>` entries from `EcosystemState` so package & RFC counts stay reactive. */
export function syncPersonaLensEntries(
  personaEl: SbcPersonaLens | null,
  state: EcosystemState = readPortfolioEcosystemState(),
): void {
  if (!personaEl) return;

  personaEl.entries = buildRolePerspectives(selectEcosystemStats(state)).map((entry) => ({
    id: entry.id,
    label: entry.tabLabel,
    headline: entry.headline,
    summary: entry.assumptionNote || entry.roleTitle,
    metrics: entry.metrics,
    highlights: entry.bullets,
  }));
}

/** Wires the above-the-fold hero persona lens strip with roving keyboard access, localStorage, and `?lens=` URL sync. */
export function bindHeroPersonaLens(rootEl: HTMLElement, basePath: string, isFile: boolean): () => void {
  const initialLens = resolveInitialPersonaLens();
  applyPersonaLensToDom(rootEl, initialLens, basePath, isFile);

  const heroLensBtns = Array.from(rootEl.querySelectorAll<HTMLButtonElement>('button[data-hero-lens]'));
  return bindRovingTablist(heroLensBtns, (btn) => {
    const next = parsePersonaLens(btn.dataset['heroLens']) ?? ROLE_PERSPECTIVE_ID.default;
    applyPersonaLensToDom(rootEl, next, basePath, isFile);
    persistPersonaLens(next);
  });
}
