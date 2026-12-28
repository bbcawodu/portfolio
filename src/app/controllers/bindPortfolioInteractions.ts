import { bindGlossaryTooltips } from '@openwebclient/ui-chrome/glossary';
import { SBC_UI_CONSTANTS } from '@openwebclient/ui-tokens/styles';
import { PORTFOLIO_GLOSSARY_DICTIONARY } from '../../features/glossary/index.ts';
import {
  applyEcosystemStateToDom,
  fetchLiveEcosystemSnapshot,
  portfolioEcosystemStore,
  readPortfolioEcosystemState,
  readReleaseManifestLoaded,
  type PortfolioVersionManifest,
} from '../../features/ecosystem-stats/index.ts';
import { bindGuidedTour } from '../../features/guided-tour/index.ts';
import { bindAwsJwksProbe, type AwsJwksProbeResult } from '../../features/jwks-probe/index.ts';
import {
  bindLayoutInspector,
  type DisplayMatrixController,
} from '../../features/layout-inspector/index.ts';
import {
  applyPortfolioTheme,
  bindRevealObserver,
  toggleThemeWithTransition,
} from '../../features/theme/index.ts';
import { PORTFOLIO_ICONS } from '../../components/icons.ts';
import { bindRovingNav } from '../../shared/utils/index.ts';
import type { PortfolioPageId } from '../../shared/types.ts';
import { PORTFOLIO_PAGES } from '../router/index.ts';
import { bindPageTablists } from './bindPageTablists.ts';
import { bindHeroPersonaLens } from './bindPersonaLens.ts';
import { bindDrawerDialog, bindMediaFallbackGuards } from './drawerAndMediaGuards.ts';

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
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    if (isLight) applyPortfolioTheme('light');
    themeBtn.innerHTML = isLight ? PORTFOLIO_ICONS.moon : PORTFOLIO_ICONS.sun;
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
      hoverOpenDelayMs: SBC_UI_CONSTANTS.HOVER_INTENT_OPEN_MS,
      hoverCloseDelayMs: SBC_UI_CONSTANTS.HOVER_INTENT_CLOSE_MS,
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
