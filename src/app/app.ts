import { createSpaBootPipeline } from '@build-once-spa/app-boot';
import { ensureHeadStylesheet } from '@build-once-spa/app-boot/styles';
import {
  createPortfolioRouter,
  PORTFOLIO_ROUTES,
  resolvePortfolioPageId,
  selectPageMeta,
} from './router/index.ts';
import { assertAllRoutesHaveLoaders, ROUTE_LOADERS } from './appRoutesRender.ts';
import { renderPortfolioFooterHtml, renderPortfolioHtml } from './appRender.ts';
import { createRoutePageRenderer } from './routePageRenderer.ts';
import { bindShellChrome } from './controllers/index.ts';
import { registerPortfolioCustomElements } from './controllers/shellChromeHydrate.ts';
import {
  fetchVersionManifest,
  portfolioEcosystemStore,
  readPortfolioEcosystemState,
  readReleaseManifestLoaded,
  type EcosystemStore,
  type PortfolioVersionManifest,
} from '../features/ecosystem-stats/index.ts';
import { bindContainerDisplayMatrix, type DisplayMatrixController } from '../features/layout-inspector/index.ts';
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
      assertAllRoutesHaveLoaders(PORTFOLIO_ROUTES, ROUTE_LOADERS);
      registerPortfolioCustomElements();
      ensureHeadStylesheet('portfolio-styles', PORTFOLIO_ALL_STYLES);
      const savedPresetId = resolveInitialThemePresetId();
      if (savedPresetId) await applyPortfolioThemePreset(savedPresetId, false);
    },
    services: ({ onDispose }) => {
      const router = createPortfolioRouter();
      const basePath = router.basePath;
      const isHashRouting = router.historyMode === 'hash';

      let cachedVersionPromise: Promise<PortfolioVersionManifest | null> | null = null;
      const loadVersion = (): Promise<PortfolioVersionManifest | null> => {
        if (!cachedVersionPromise) {
          cachedVersionPromise = fetchVersionManifest(router.resolveAsset('version.json'));
        }
        return cachedVersionPromise;
      };

      const displayMatrix = bindContainerDisplayMatrix(rootEl, detectDeviceContext());
      onDispose(() => displayMatrix.dispose());

      if (typeof window !== 'undefined') {
        window.__PORTFOLIO_DISPLAY_MATRIX__ = displayMatrix;
        window.__PORTFOLIO_ECOSYSTEM_STORE__ = portfolioEcosystemStore;
      }

      const navigateToPage = (nextId: PortfolioPageId): void => {
        const nextPage = selectPageMeta(nextId, readPortfolioEcosystemState());
        const search = !isHashRouting && typeof location !== 'undefined' ? location.search : '';
        router.navigate(`${nextPage.path}${search}`);
        if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') window.scrollTo(0, 0);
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

      const renderer = createRoutePageRenderer({
        rootEl,
        router,
        basePath,
        isHashRouting,
        loadVersion,
        displayMatrix,
        navigateToPage,
        shellChrome,
      });
      onDispose(() => renderer.dispose());

      onDispose(portfolioEcosystemStore.subscribe((state) => {
        const activeId = resolvePortfolioPageId(router.getCurrent());
        if (typeof document !== 'undefined') document.title = selectPageMeta(activeId, state).title;
        const footerHost = rootEl.querySelector<HTMLElement>('#portfolio-footer');
        if (footerHost) footerHost.innerHTML = renderPortfolioFooterHtml(activeId, basePath, isHashRouting);
      }));
      onDispose(router.subscribe((state) => renderer.renderPage(resolvePortfolioPageId(state))));
      onDispose(router.start());

      if (!readReleaseManifestLoaded()) {
        let startDisposed = false;
        onDispose(() => {
          startDisposed = true;
        });
        void loadVersion().then((data) => {
          if (startDisposed || readReleaseManifestLoaded()) return;

          portfolioEcosystemStore.setReleaseManifest(data);
        });
      }
    },
  });

  const handle = await pipeline.boot();
  return () => handle.dispose();
}
