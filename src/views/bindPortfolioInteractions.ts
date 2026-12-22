import { bindGlossaryTooltips } from '@openwebclient/ui-kit/glossary';
import { PORTFOLIO_GLOSSARY_DICTIONARY, ROLE_PERSPECTIVES } from '../data/index.ts';
import { parsePersonaLens } from '../data/personaHeroData.ts';
import type { PortfolioPageId } from '../router.ts';
import {
  fetchLiveEcosystemSnapshot,
  type AwsJwksProbeResult,
  type PortfolioVersionManifest,
} from '../services/index.ts';
import { bindAwsJwksProbe } from './bindAwsJwksProbe.ts';
import type { DisplayMatrixController } from './bindDisplayMatrix.ts';
import { bindGuidedTour } from './bindGuidedTour.ts';
import { bindLayoutInspector } from './bindLayoutInspector.ts';
import { bindDrawerDialog, bindMediaFallbackGuards } from './drawerAndMediaGuards.ts';
import { PORTFOLIO_ICONS } from './icons.ts';
import { bindRovingNav, bindRovingTablist } from './keyboardNavigation.ts';
import { applyPersonaLensToDom, bindHeroPersonaLens, persistPersonaLens } from './personaLensState.ts';
import { bindRevealObserver, revealAllElements, toggleThemeWithTransition } from './themeAndReveal.ts';

/** Wires multi-page SPA navigation, light/dark transitions, roving keyboard controls, drawer focus trap, inspector, and version proof. */
export function bindPortfolioInteractions(
  rootEl: HTMLElement,
  loadVersion: () => Promise<PortfolioVersionManifest | null>,
  onNavigate?: (pageId: PortfolioPageId) => void,
  verifyAwsJwks?: () => Promise<AwsJwksProbeResult>,
  displayMatrix?: DisplayMatrixController,
  basePath = '/',
  isFile = false,
): () => void {
  let disposed = false;
  const teardowns: Array<() => void> = [];

  if (onNavigate) {
    rootEl.querySelectorAll<HTMLAnchorElement>('a[data-route-id]').forEach((link) => {
      link.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

        const pageId = link.dataset['routeId'] as PortfolioPageId | undefined;
        if (!pageId) return;

        event.preventDefault();
        onNavigate(pageId);
      });
    });
  }

  const themeBtn = rootEl.querySelector('#theme-toggle') as HTMLButtonElement | null;
  if (themeBtn) {
    themeBtn.innerHTML =
      document.documentElement.getAttribute('data-theme') === 'light'
        ? PORTFOLIO_ICONS.moon
        : PORTFOLIO_ICONS.sun;
    themeBtn.addEventListener('click', () => toggleThemeWithTransition(themeBtn));
  }

  teardowns.push(bindRovingNav(rootEl.querySelector<HTMLElement>('.header-nav')));
  teardowns.push(
    bindDrawerDialog({
      menuBtn: rootEl.querySelector<HTMLButtonElement>('#mobile-menu-btn'),
      closeBtn: rootEl.querySelector<HTMLButtonElement>('#mobile-close-btn'),
      drawer: rootEl.querySelector<HTMLElement>('#mobile-drawer'),
      backdrop: rootEl.querySelector<HTMLElement>('#mobile-backdrop'),
    }),
  );

  const filterButtons = Array.from(rootEl.querySelectorAll<HTMLButtonElement>('button[data-filter]'));
  const cards = Array.from(rootEl.querySelectorAll<HTMLElement>('.sys-card[data-categories]'));
  teardowns.push(
    bindRovingTablist(filterButtons, (btn) => {
      const target = btn.dataset['filter'] || 'all';
      filterButtons.forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      cards.forEach((c) => {
        const cats = (c.dataset['categories'] || '').split(',');
        c.hidden = target !== 'all' && !cats.includes(target);
      });
      revealAllElements(rootEl);
    }),
  );

  const companyButtons = Array.from(rootEl.querySelectorAll<HTMLButtonElement>('button[data-company-filter]'));
  const delivCards = Array.from(rootEl.querySelectorAll<HTMLElement>('.deliv-card[data-company]'));
  teardowns.push(
    bindRovingTablist(companyButtons, (btn) => {
      const target = btn.dataset['companyFilter'] || 'all';
      companyButtons.forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      delivCards.forEach((c) => {
        c.hidden = target !== 'all' && c.dataset['company'] !== target;
      });
      revealAllElements(rootEl);
    }),
  );

  const wtButtons = Array.from(rootEl.querySelectorAll<HTMLButtonElement>('button[data-walkthrough-step]'));
  const wtPanels = Array.from(rootEl.querySelectorAll<HTMLElement>('[data-walkthrough-panel]'));
  teardowns.push(
    bindRovingTablist(wtButtons, (btn) => {
      const target = btn.dataset['walkthroughStep'] || '';
      wtButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      wtPanels.forEach((p) => {
        p.hidden = p.dataset['walkthroughPanel'] !== target;
      });
    }),
  );

  const perspectiveTabs = Array.from(rootEl.querySelectorAll<HTMLButtonElement>('button[data-perspective-tab]'));
  const perspectivePanels = Array.from(rootEl.querySelectorAll<HTMLElement>('[data-perspective-panel]'));
  teardowns.push(
    bindRovingTablist(perspectiveTabs, (btn) => {
      const target = btn.dataset['perspectiveTab'] || '';
      perspectiveTabs.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      perspectivePanels.forEach((p) => {
        p.hidden = p.dataset['perspectivePanel'] !== target;
      });

      const entry = ROLE_PERSPECTIVES.find((item) => item.id === target);
      if (entry) {
        const roleBadge = rootEl.querySelector<HTMLElement>('#perspective-active-role');
        const summaryHeadline = rootEl.querySelector<HTMLElement>('#perspective-summary-headline');
        if (roleBadge) roleBadge.textContent = entry.tabLabel;
        if (summaryHeadline) summaryHeadline.textContent = entry.headline;
      }

      const parsedLens = parsePersonaLens(target);
      if (parsedLens) {
        applyPersonaLensToDom(rootEl, parsedLens, basePath, isFile);
        persistPersonaLens(parsedLens);
      }
    }),
  );

  teardowns.push(bindHeroPersonaLens(rootEl, basePath, isFile));

  const mainEl = rootEl.querySelector<HTMLElement>('main#main');
  if (mainEl) {
    bindGlossaryTooltips(mainEl, PORTFOLIO_GLOSSARY_DICTIONARY, {
      autoAnnotate: true,
      hoverOpenDelayMs: 220,
      hoverCloseDelayMs: 140,
    });
  }

  teardowns.push(bindLayoutInspector(rootEl, displayMatrix));
  teardowns.push(bindGuidedTour(rootEl, onNavigate));
  teardowns.push(bindRevealObserver(rootEl));
  teardowns.push(bindMediaFallbackGuards(rootEl));
  bindAwsJwksProbe(rootEl, verifyAwsJwks);

  const shaEl = rootEl.querySelector('#rt-sha');
  void loadVersion().then((data) => {
    if (disposed || !shaEl) return;

    shaEl.textContent = data
      ? `${(data.commitSha || '').slice(0, 8)} · ${data.releaseId || 'live'}`
      : 'immutable build-once bundle';
  });

  const isLiveRemoteOrigin =
    !isFile &&
    typeof location !== 'undefined' &&
    /^https?:$/.test(location.protocol) &&
    location.hostname !== '127.0.0.1' &&
    location.hostname !== 'localhost';

  if (isLiveRemoteOrigin) {
    void fetchLiveEcosystemSnapshot({
      storage: typeof window !== 'undefined' ? window.sessionStorage : null,
    }).then((snap) => {
      if (disposed || !snap) return;

      rootEl.querySelectorAll<HTMLElement>('[data-live-stat="rfc-rules"]').forEach((el) => {
        el.textContent = String(snap.executableRuleCount);
      });
      rootEl.querySelectorAll<HTMLElement>('[data-live-stat="rfc-version"]').forEach((el) => {
        el.textContent = snap.latestManifestVersion;
      });
      if (snap.totalPublishedPackages) {
        rootEl.querySelectorAll<HTMLElement>('[data-live-stat="npm-total"]').forEach((el) => {
          el.textContent = String(snap.totalPublishedPackages);
        });
      }
    });
  }

  return () => {
    disposed = true;
    teardowns.forEach((fn) => fn());
  };
}
