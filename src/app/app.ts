import { SbcAppVersion } from '@openwebclient/ui-kit';
import { SbcGlossaryTerm } from '@openwebclient/ui-chrome/glossary';
import {
  createPortfolioRouter,
  PORTFOLIO_PAGES,
  resolvePortfolioPageId,
} from './router/index.ts';
import { renderPortfolioHtml } from './appRender.ts';
import { bindPortfolioInteractions } from './controllers/index.ts';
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

function registerPortfolioCustomElements(): void {
  if (typeof customElements === 'undefined') return;

  if (!customElements.get('sbc-app-version')) {
    customElements.define('sbc-app-version', SbcAppVersion);
  }
  if (!customElements.get('sbc-glossary-term')) {
    customElements.define('sbc-glossary-term', SbcGlossaryTerm);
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

  let teardownRoute: (() => void) | null = null;
  let active = true;

  const renderPage = (pageId: PortfolioPageId): void => {
    teardownRoute?.();
    teardownRoute = null;

    const pageMeta = PORTFOLIO_PAGES.find((p) => p.id === pageId) ?? PORTFOLIO_PAGES[0];
    if (pageMeta && typeof document !== 'undefined') document.title = pageMeta.title;

    ensurePortfolioHeadStyles();
    rootEl.innerHTML = renderPortfolioHtml(basePath, pageId, isHashRouting, false);
    displayMatrix.refresh();

    teardownRoute = bindPortfolioInteractions(
      rootEl,
      loadVersion,
      (nextId) => {
        const nextPage = PORTFOLIO_PAGES.find((p) => p.id === nextId) ?? PORTFOLIO_PAGES[0];
        if (!nextPage) return;
        const search =
          !isHashRouting && typeof location !== 'undefined' ? location.search : '';
        router.navigate(`${nextPage.path}${search}`);
        if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
          window.scrollTo(0, 0);
        }
      },
      () => probeAwsJwksEndpoint(),
      displayMatrix,
      basePath,
      isHashRouting,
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
    teardownRoute = null;
    displayMatrix.dispose();
  };
}
