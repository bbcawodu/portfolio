import { resolveBasePath, resolveStaticAssetUrl } from '@build-once-spa/runtime-base-path';
import { SbcAppVersion } from '@openwebclient/ui-kit';
import { SbcGlossaryTerm } from '@openwebclient/ui-kit/glossary';
import {
  buildPortfolioHref,
  PORTFOLIO_PAGES,
  resolvePortfolioRoute,
  type PortfolioPageId,
} from './router/index.ts';
import { portfolioEcosystemStore, type EcosystemStore } from './state/index.ts';
import { fetchVersionManifest, probeAwsJwksEndpoint } from './api/index.ts';
import { PORTFOLIO_ALL_STYLES } from './styles/index.ts';
import { detectDeviceContext } from './platform/index.ts';
import {
  bindContainerDisplayMatrix,
  bindPortfolioInteractions,
  type DisplayMatrixController,
} from './controllers/index.ts';
import { renderPortfolioHtml } from './views/index.ts';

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

/** Mounts Bradley Awodu's platform-agnostic multi-page portfolio with real SPA history routing. */
export function mountPortfolio(rootEl: HTMLElement | null): void {
  if (!rootEl) return;

  registerPortfolioCustomElements();
  ensurePortfolioHeadStyles();
  const basePath = resolveBasePath();
  const isFile = typeof location !== 'undefined' && location.protocol === 'file:';
  const loadVersion = () => fetchVersionManifest(resolveStaticAssetUrl('version.json', { basePath }));
  const displayMatrix = bindContainerDisplayMatrix(rootEl, detectDeviceContext());

  if (typeof window !== 'undefined') {
    window.__PORTFOLIO_DISPLAY_MATRIX__ = displayMatrix;
    window.__PORTFOLIO_ECOSYSTEM_STORE__ = portfolioEcosystemStore;
  }

  let teardownRoute: (() => void) | null = null;

  const renderRoute = (pageId: PortfolioPageId, pushUrl: boolean): void => {
    teardownRoute?.();
    teardownRoute = null;

    const pageMeta = PORTFOLIO_PAGES.find((p) => p.id === pageId) ?? PORTFOLIO_PAGES[0];
    if (pageMeta && typeof document !== 'undefined') document.title = pageMeta.title;

    if (pushUrl && typeof history !== 'undefined' && typeof history.pushState === 'function') {
      const nextHref = buildPortfolioHref(pageId, basePath, isFile);
      if (isFile && typeof location !== 'undefined') {
        location.hash = nextHref;
      } else {
        const search = typeof location !== 'undefined' ? location.search : '';
        history.pushState({ pageId }, '', `${nextHref}${search}`);
      }
    }

    ensurePortfolioHeadStyles();
    rootEl.innerHTML = renderPortfolioHtml(basePath, pageId, isFile, false);
    displayMatrix.refresh();

    teardownRoute = bindPortfolioInteractions(
      rootEl,
      loadVersion,
      (nextId) => {
        renderRoute(nextId, true);
        if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
          window.scrollTo(0, 0);
        }
      },
      () => probeAwsJwksEndpoint(),
      displayMatrix,
      basePath,
      isFile,
    );
  };

  const syncFromLocation = (): void => {
    const pathname = typeof location !== 'undefined' ? location.pathname : '/';
    const hash = typeof location !== 'undefined' ? location.hash : '';
    renderRoute(resolvePortfolioRoute(pathname, hash, basePath), false);
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
  }

  syncFromLocation();
}

if (typeof document !== 'undefined') {
  mountPortfolio(document.getElementById('app'));
}
