import { bindGlossaryTooltips } from '@openwebclient/ui-kit/glossary';
import { PORTFOLIO_GLOSSARY_DICTIONARY } from '../data/index.ts';
import { PORTFOLIO_PAGES, type PortfolioPageId } from '../router/index.ts';
import {
  readPortfolioEcosystemState,
  readReleaseManifestLoaded,
} from '../selectors/index.ts';
import {
  fetchLiveEcosystemSnapshot,
  type AwsJwksProbeResult,
  type PortfolioVersionManifest,
} from '../api/index.ts';
import { portfolioEcosystemStore } from '../state/index.ts';
import type { DisplayMatrixController } from './bindDisplayMatrix.ts';
import { bindLayoutInspector } from './bindLayoutInspector.ts';
import { PORTFOLIO_ICONS } from '../components/icons.ts';
import { bindGuidedTour } from './bindGuidedTour.ts';
import { bindAwsJwksProbe } from './bindAwsJwksProbe.ts';
import { bindPageTablists } from './bindPageTablists.ts';
import { bindHeroPersonaLens } from './bindPersonaLens.ts';
import { bindDrawerDialog, bindMediaFallbackGuards } from './drawerAndMediaGuards.ts';
import { applyEcosystemStateToDom } from './ecosystemDomSync.ts';
import { bindRovingNav } from './keyboardNavigation.ts';
import { bindRevealObserver, toggleThemeWithTransition } from './themeAndReveal.ts';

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

        const rawRouteId = link.dataset['routeId'];
        const matchedPage = PORTFOLIO_PAGES.find((p) => p.id === rawRouteId);
        if (!matchedPage) return;

        event.preventDefault();
        onNavigate(matchedPage.id);
      });
    });
  }

  const rawThemeBtn = rootEl.querySelector('#theme-toggle');
  const themeBtn = rawThemeBtn instanceof HTMLButtonElement ? rawThemeBtn : null;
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

  teardowns.push(...bindPageTablists(rootEl, basePath, isFile));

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

  if (!readReleaseManifestLoaded()) {
    void loadVersion().then((data) => {
      if (disposed) return;

      portfolioEcosystemStore.setReleaseManifest(data);
    });
  }

  applyEcosystemStateToDom(rootEl, readPortfolioEcosystemState());
  teardowns.push(
    portfolioEcosystemStore.subscribe((state) => {
      if (!disposed) applyEcosystemStateToDom(rootEl, state);
    }),
  );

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

      portfolioEcosystemStore.hydrate(snap);
    });
  }

  return () => {
    disposed = true;
    teardowns.forEach((fn) => fn());
  };
}
