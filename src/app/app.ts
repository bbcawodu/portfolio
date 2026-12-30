import { createSpaBootPipeline } from '@build-once-spa/app-boot';
import { ensureHeadStylesheet } from '@build-once-spa/app-boot/styles';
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
import { applyPortfolioThemePreset, resolveInitialThemePresetId } from '../features/theme/index.ts';
import { PORTFOLIO_ALL_STYLES } from '../shared/styles/index.ts';
import { detectDeviceContext } from '../shared/platform/index.ts';
import type { PortfolioPageId } from '../shared/types.ts';

declare global {
  interface Window {
    __PORTFOLIO_DISPLAY_MATRIX__?: DisplayMatrixController;
    __PORTFOLIO_ECOSYSTEM_STORE__?: EcosystemStore;
  }
}

/** Mounts Bradley Awodu's platform-agnostic multi-page portfolio on the shared SPA boot pipeline and client router. */
export async function mountPortfolio(rootEl: HTMLElement | null): Promise<() => Promise<void>> {
  if (!rootEl) return async () => {};

  const pipeline = createSpaBootPipeline({
    env: () => {
      if (typeof document !== 'undefined' && document.documentElement) {
        document.documentElement.classList.add('js');
      }
      return { rootEl };
    },
    prepare: async () => {
      registerPortfolioCustomElements();
      ensureHeadStylesheet('portfolio-styles', PORTFOLIO_ALL_STYLES);
      const savedPresetId = resolveInitialThemePresetId();
      if (savedPresetId) await applyPortfolioThemePreset(savedPresetId, false);
    },
    services: ({ onDispose }) => {
      const router = createPortfolioRouter();
      const basePath = router.basePath;
      const isHashRouting = router.historyMode === 'hash';
      const loadVersion = () => fetchVersionManifest(router.resolveAsset('version.json'));
      const displayMatrix = bindContainerDisplayMatrix(rootEl, detectDeviceContext());
      onDispose(() => displayMatrix.dispose());

      if (typeof window !== 'undefined') {
        window.__PORTFOLIO_DISPLAY_MATRIX__ = displayMatrix;
        window.__PORTFOLIO_ECOSYSTEM_STORE__ = portfolioEcosystemStore;
      }

      const navigateToPage = (nextId: PortfolioPageId): void => {
        const nextPage = PORTFOLIO_PAGES.find((p) => p.id === nextId) ?? PORTFOLIO_PAGES[0];
        if (!nextPage) return;
        const search = !isHashRouting && typeof location !== 'undefined' ? location.search : '';
        router.navigate(`${nextPage.path}${search}`);
        if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
          window.scrollTo(0, 0);
        }
      };

      return { router, basePath, isHashRouting, loadVersion, displayMatrix, navigateToPage };
    },
    mount: ({ services, onDispose }) => {
      if (!services) return undefined;

      const initialPageId = resolvePortfolioPageId(services.router.getCurrent());
      rootEl.innerHTML = renderPortfolioHtml(
        services.basePath,
        initialPageId,
        services.isHashRouting,
        false,
      );

      const shellChrome = bindShellChrome(
        rootEl,
        services.displayMatrix,
        services.navigateToPage,
        services.basePath,
        services.isHashRouting,
      );
      onDispose(() => shellChrome.teardown());
      return { shellChrome };
    },
    start: ({ services, mounted, onDispose }) => {
      if (!services || !mounted) return;
      const { router, basePath, isHashRouting, loadVersion, displayMatrix, navigateToPage } =
        services;
      const { shellChrome } = mounted;
      let activeRouteCleanup: (() => void) | null = null;
      onDispose(() => {
        activeRouteCleanup?.();
        activeRouteCleanup = null;
      });

      const renderPage = (pageId: PortfolioPageId): void => {
        activeRouteCleanup?.();
        activeRouteCleanup = null;

        const pageMeta = PORTFOLIO_PAGES.find((p) => p.id === pageId) ?? PORTFOLIO_PAGES[0];
        if (pageMeta && typeof document !== 'undefined') document.title = pageMeta.title;

        ensureHeadStylesheet('portfolio-styles', PORTFOLIO_ALL_STYLES);
        const viewHost = rootEl.querySelector<HTMLElement>('#portfolio-view');
        const footerHost = rootEl.querySelector<HTMLElement>('#portfolio-footer');
        if (viewHost && footerHost) {
          viewHost.innerHTML = renderActivePageBody(pageId, basePath, isHashRouting);
          footerHost.innerHTML = renderPortfolioFooterHtml(pageId, basePath, isHashRouting);
        } else {
          rootEl.innerHTML = renderPortfolioHtml(basePath, pageId, isHashRouting, false);
        }

        shellChrome.syncRoute(pageId);
        displayMatrix.refresh();

        activeRouteCleanup = bindPortfolioInteractions(
          rootEl,
          loadVersion,
          navigateToPage,
          () => probeAwsJwksEndpoint(),
          displayMatrix,
          basePath,
          isHashRouting,
          () => shellChrome.completeTourStep('jwks'),
        );
      };

      onDispose(router.subscribe((state) => renderPage(resolvePortfolioPageId(state))));
      onDispose(router.start());
    },
  });

  const handle = await pipeline.boot();
  return () => handle.dispose();
}
