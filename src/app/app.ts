import {
  createPortfolioRouter,
  PORTFOLIO_PAGES,
  resolvePortfolioPageId,
} from './router/index.ts';
import { renderPortfolioFooterHtml, renderPortfolioHtml } from './appRender.ts';
import { renderActivePageBody } from './appRoutesRender.ts';
import { bindPortfolioInteractions, bindShellChrome } from './controllers/index.ts';
import { registerPortfolioCustomElements } from './controllers/shellChromeHydrate.ts';
import {
  fetchVersionManifest,
  portfolioEcosystemStore,
  type EcosystemStore,
} from '../features/ecosystem-stats/index.ts';
import { probeAwsJwksEndpoint } from '../features/jwks-probe/index.ts';
import {
  bindContainerDisplayMatrix,
  type DisplayMatrixController,
} from '../features/layout-inspector/index.ts';
import { PORTFOLIO_ALL_STYLES } from '../shared/styles/index.ts';
import { detectDeviceContext } from '../shared/platform/index.ts';
import type { PortfolioPageId } from '../shared/types.ts';

declare global {
  interface Window {
    __PORTFOLIO_DISPLAY_MATRIX__?: DisplayMatrixController;
    __PORTFOLIO_ECOSYSTEM_STORE__?: EcosystemStore;
  }
}

function ensurePortfolioHeadStyles(): void {
  if (typeof document === 'undefined' || !document.head) return;

  if (document.getElementById('portfolio-styles')) return;

  const styleEl = document.createElement('style');
  styleEl.id = 'portfolio-styles';
  styleEl.textContent = PORTFOLIO_ALL_STYLES;
  document.head.appendChild(styleEl);
}

/** Mounts Bradley Awodu's platform-agnostic multi-page portfolio on the shared SPA client router. */
export function mountPortfolio(rootEl: HTMLElement | null): () => void {
  if (!rootEl) return () => {};

  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.classList.add('js');
  }

  registerPortfolioCustomElements();
  ensurePortfolioHeadStyles();

  const router = createPortfolioRouter();
  const basePath = router.basePath;
  const isHashRouting = router.historyMode === 'hash';
  const loadVersion = () => fetchVersionManifest(router.resolveAsset('version.json'));
  const displayMatrix = bindContainerDisplayMatrix(rootEl, detectDeviceContext());

  if (typeof window !== 'undefined') {
    window.__PORTFOLIO_DISPLAY_MATRIX__ = displayMatrix;
    window.__PORTFOLIO_ECOSYSTEM_STORE__ = portfolioEcosystemStore;
  }

  let shellMounted = false;
  let teardownRoute: (() => void) | null = null;
  let active = true;

  const navigateToPage = (nextId: PortfolioPageId): void => {
    const nextPage = PORTFOLIO_PAGES.find((p) => p.id === nextId) ?? PORTFOLIO_PAGES[0];
    if (!nextPage) return;
    const search =
      !isHashRouting && typeof location !== 'undefined' ? location.search : '';
    router.navigate(`${nextPage.path}${search}`);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0);
    }
  };

  let shellChrome: ReturnType<typeof bindShellChrome> | null = null;

  const renderPage = (pageId: PortfolioPageId): void => {
    teardownRoute?.();
    teardownRoute = null;

    const pageMeta = PORTFOLIO_PAGES.find((p) => p.id === pageId) ?? PORTFOLIO_PAGES[0];
    if (pageMeta && typeof document !== 'undefined') document.title = pageMeta.title;

    ensurePortfolioHeadStyles();
    if (!shellMounted) {
      rootEl.innerHTML = renderPortfolioHtml(basePath, pageId, isHashRouting, false);
      shellChrome = bindShellChrome(rootEl, displayMatrix, navigateToPage, basePath, isHashRouting);
      shellMounted = true;
    } else {
      const viewHost = rootEl.querySelector<HTMLElement>('#portfolio-view');
      const footerHost = rootEl.querySelector<HTMLElement>('#portfolio-footer');
      if (viewHost && footerHost) {
        viewHost.innerHTML = renderActivePageBody(pageId, basePath, isHashRouting);
        footerHost.innerHTML = renderPortfolioFooterHtml(pageId, basePath, isHashRouting);
      } else {
        rootEl.innerHTML = renderPortfolioHtml(basePath, pageId, isHashRouting, false);
      }
    }

    shellChrome?.syncRoute(pageId);
    displayMatrix.refresh();

    teardownRoute = bindPortfolioInteractions(
      rootEl,
      loadVersion,
      navigateToPage,
      () => probeAwsJwksEndpoint(),
      displayMatrix,
      basePath,
      isHashRouting,
      () => shellChrome?.completeTourStep('jwks'),
    );
  };

  const stopRendering = router.subscribe((state) => {
    if (active) renderPage(resolvePortfolioPageId(state));
  });
  const stopListening = router.start();

  return () => {
    if (!active) return;

    active = false;
    stopListening();
    stopRendering();
    teardownRoute?.();
    shellChrome?.teardown();

    teardownRoute = null;
    displayMatrix.dispose();
  };
}
