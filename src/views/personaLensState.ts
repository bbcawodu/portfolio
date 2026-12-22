import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import {
  parsePersonaLens,
  PERSONA_HERO_LENSES,
  type PersonaLensId,
} from '../data/personaHeroData.ts';
import { ROLE_PERSPECTIVES } from '../data/perspectivesData.ts';
import { buildPortfolioHref, type PortfolioPageId } from '../router.ts';
import { bindRovingTablist } from './keyboardNavigation.ts';

const STORAGE_KEY = 'ba-portfolio-lens';

/** Resolves the initial persona lens with precedence: URL `?lens=`/`?persona=` > `localStorage` > `'default'`. */
export function resolveInitialPersonaLens(search?: string): PersonaLensId {
  const query = search ?? (typeof location !== 'undefined' ? location.search : '');

  if (query) {
    const params = new URLSearchParams(query.startsWith('?') ? query.slice(1) : query);
    const fromQuery = parsePersonaLens(params.get('lens') ?? params.get('persona'));
    if (fromQuery) return fromQuery;
  }

  try {
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
    const fromStorage = parsePersonaLens(saved);
    if (fromStorage) return fromStorage;
  } catch {
    // Storage unavailable in restricted/private contexts
  }

  return 'default';
}

/** Persists the active persona lens to `localStorage` and synchronizes `?lens=` cleanly in the address bar. */
export function persistPersonaLens(lens: PersonaLensId): void {
  try {
    if (typeof localStorage !== 'undefined') {
      if (lens === 'default') localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, lens);
    }
  } catch {
    // Storage unavailable
  }

  if (typeof window === 'undefined' || typeof history === 'undefined' || typeof history.replaceState !== 'function') {
    return;
  }

  if (location.protocol === 'file:') return;

  const url = new URL(window.location.href);
  url.searchParams.delete('persona');
  if (lens === 'default') url.searchParams.delete('lens');
  else url.searchParams.set('lens', PERSONA_HERO_LENSES[lens].urlSlug);
  history.replaceState(history.state, '', `${url.pathname}${url.search}${url.hash}`);
}

/** Applies the selected persona lens framing in-place to the hero and syncs any role perspective tabs on the page. */
export function applyPersonaLensToDom(
  rootEl: HTMLElement,
  lens: PersonaLensId,
  basePath: string,
  isFile: boolean,
): void {
  const config = PERSONA_HERO_LENSES[lens];
  const kickerEl = rootEl.querySelector<HTMLElement>('#hero-lens-kicker');
  const titleEl = rootEl.querySelector<HTMLElement>('#hero-lens-headline');
  const leadEl = rootEl.querySelector<HTMLElement>('#hero-lens-lead');
  const ctaEl = rootEl.querySelector<HTMLAnchorElement>('#hero-primary-cta');

  if (kickerEl) kickerEl.innerHTML = `<span class="kicker-dot" aria-hidden="true"></span>${escapeHtml(config.kicker)}`;
  if (titleEl) titleEl.textContent = config.headline;
  if (leadEl) leadEl.textContent = config.lead;

  if (ctaEl) {
    ctaEl.textContent = config.primaryCta.label;
    ctaEl.setAttribute('data-route-id', config.primaryCta.pageId);
    ctaEl.setAttribute('href', buildPortfolioHref(config.primaryCta.pageId as PortfolioPageId, basePath, isFile));
  }

  const panelLeftEl = rootEl.querySelector<HTMLElement>('#hero-panel-left');
  const panelRightEl = rootEl.querySelector<HTMLElement>('#hero-panel-right');
  const metricsHost = rootEl.querySelector<HTMLElement>('#hero-impact-metrics');

  if (panelLeftEl) panelLeftEl.textContent = config.panelLeft;
  if (panelRightEl) panelRightEl.textContent = config.panelRight;

  if (metricsHost) {
    metricsHost.innerHTML = config.metrics
      .map(
        (item) => `
          <div class="impact-metric-row">
            <span class="impact-metric-label">${escapeHtml(item.label)}</span>
            <span class="impact-metric-val">${escapeHtml(item.metric)}</span>
            <span class="impact-metric-detail">${escapeHtml(item.detail)}</span>
          </div>
        `,
      )
      .join('');
  }

  rootEl.querySelectorAll<HTMLButtonElement>('button[data-hero-lens]').forEach((btn) => {
    const active = btn.dataset['heroLens'] === lens;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
    btn.tabIndex = active ? 0 : -1;
  });

  if (lens !== 'default') {
    const matchingTab = rootEl.querySelector<HTMLButtonElement>(`button[data-perspective-tab="${lens}"]`);
    if (matchingTab && matchingTab.getAttribute('aria-selected') !== 'true') {
      rootEl.querySelectorAll<HTMLButtonElement>('button[data-perspective-tab]').forEach((b) => {
        const active = b === matchingTab;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
        b.tabIndex = active ? 0 : -1;
      });
      rootEl.querySelectorAll<HTMLElement>('[data-perspective-panel]').forEach((p) => {
        p.hidden = p.dataset['perspectivePanel'] !== lens;
      });
    }

    const entry = ROLE_PERSPECTIVES.find((item) => item.id === lens);
    if (entry) {
      const roleBadge = rootEl.querySelector<HTMLElement>('#perspective-active-role');
      const summaryHeadline = rootEl.querySelector<HTMLElement>('#perspective-summary-headline');
      if (roleBadge) roleBadge.textContent = entry.tabLabel;
      if (summaryHeadline) summaryHeadline.textContent = entry.headline;
    }
  }
}

/** Wires the above-the-fold hero persona lens strip with roving keyboard access, localStorage, and `?lens=` URL sync. */
export function bindHeroPersonaLens(rootEl: HTMLElement, basePath: string, isFile: boolean): () => void {
  const initialLens = resolveInitialPersonaLens();
  applyPersonaLensToDom(rootEl, initialLens, basePath, isFile);

  const heroLensBtns = Array.from(rootEl.querySelectorAll<HTMLButtonElement>('button[data-hero-lens]'));
  return bindRovingTablist(heroLensBtns, (btn) => {
    const next = parsePersonaLens(btn.dataset['heroLens']) ?? 'default';
    applyPersonaLensToDom(rootEl, next, basePath, isFile);
    persistPersonaLens(next);
  });
}
