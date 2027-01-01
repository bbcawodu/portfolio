import { ensureHeadStylesheet } from '@build-once-spa/app-boot/styles';
import { selectPageMeta, type createPortfolioRouter } from './router/index.ts';
import { renderPortfolioFooterHtml, renderPortfolioHtml } from './appRender.ts';
import { formatRouteStatus } from './shellCopy.ts';
import {
  isRouteCached,
  renderActivePageBody,
  renderActivePageBodySync,
} from './appRoutesRender.ts';
import { runWithRouteBoundary } from './routeErrorBoundary.ts';
import { bindPortfolioInteractions, type bindShellChrome } from './controllers/index.ts';
import {
  readPortfolioEcosystemState,
  type PortfolioVersionManifest,
} from '../features/ecosystem-stats/index.ts';
import { GUIDED_TOUR_STEP_ID } from '../features/guided-tour/index.ts';
import { probeAwsJwksEndpoint } from '../features/jwks-probe/index.ts';
import type { DisplayMatrixController } from '../features/layout-inspector/index.ts';
import { PORTFOLIO_ALL_STYLES } from '../shared/styles/index.ts';
import { runViewTransition } from '../shared/utils/index.ts';
import type { PortfolioPageId } from '../shared/types.ts';

/** Dependencies required by the portfolio route page renderer. */
export interface RoutePageRendererDeps {
  rootEl: HTMLElement;
  router: ReturnType<typeof createPortfolioRouter>;
  basePath: string;
  isHashRouting: boolean;
  loadVersion: () => Promise<PortfolioVersionManifest | null>;
  displayMatrix: DisplayMatrixController;
  navigateToPage: (nextId: PortfolioPageId) => void;
  shellChrome: ReturnType<typeof bindShellChrome>;
}

/** Creates an async-aware, race-safe route renderer that keeps `home` and cached routes synchronous. */
export function createRoutePageRenderer(deps: RoutePageRendererDeps): {
  renderPage: (pageId: PortfolioPageId) => void;
  dispose: () => void;
} {
  const {
    rootEl, router, basePath, isHashRouting, loadVersion,
    displayMatrix, navigateToPage, shellChrome,
  } = deps;
  let activeRouteCleanup: (() => void) | null = null;
  let hasRenderedInitial = false;
  let activeNavigationSeq = 0;

  const commitRenderedPage = (pageId: PortfolioPageId, renderBody: () => string): void => {
    activeRouteCleanup?.();
    activeRouteCleanup = null;
    const pageMeta = selectPageMeta(pageId, readPortfolioEcosystemState());
    if (typeof document !== 'undefined') document.title = pageMeta.title;
    ensureHeadStylesheet('portfolio-styles', PORTFOLIO_ALL_STYLES);

    const swapView = (): void => {
      const routeStatus = rootEl.querySelector<HTMLElement>('#portfolio-route-status');
      if (routeStatus) routeStatus.textContent = formatRouteStatus(pageMeta.navLabel, pageMeta.title);
      const viewHost = rootEl.querySelector<HTMLElement>('#portfolio-view');
      const footerHost = rootEl.querySelector<HTMLElement>('#portfolio-footer');
      const renderTarget = () => {
        const bodyHtml = renderBody();
        if (viewHost && footerHost) {
          viewHost.innerHTML = bodyHtml;
          footerHost.innerHTML = renderPortfolioFooterHtml(pageId, basePath, isHashRouting);
        } else rootEl.innerHTML = renderPortfolioHtml(basePath, pageId, isHashRouting, false);
      };

      if (!runWithRouteBoundary(router.getCurrent(), viewHost, renderTarget, { onRetry: () => renderPage(pageId), onGoHome: () => navigateToPage('home') })) {
        if (footerHost) footerHost.innerHTML = renderPortfolioFooterHtml('home', basePath, isHashRouting);
        return;
      }

      shellChrome.syncRoute(pageId);
      displayMatrix.refresh();
      activeRouteCleanup = bindPortfolioInteractions(rootEl, loadVersion, navigateToPage, () => probeAwsJwksEndpoint(), displayMatrix, basePath, isHashRouting, () => shellChrome.completeTourStep(GUIDED_TOUR_STEP_ID.jwks));
    };

    if (hasRenderedInitial) runViewTransition(swapView);
    else swapView();
    hasRenderedInitial = true;
  };

  const renderPage = (pageId: PortfolioPageId): void => {
    const seq = ++activeNavigationSeq;
    if (isRouteCached(pageId)) {
      commitRenderedPage(pageId, () => renderActivePageBodySync(pageId, basePath, isHashRouting));
      return;
    }

    void renderActivePageBody(pageId, basePath, isHashRouting)
      .then((bodyHtml) => {
        if (seq !== activeNavigationSeq) return;
        commitRenderedPage(pageId, () => bodyHtml);
      })
      .catch((error: unknown) => {
        if (seq !== activeNavigationSeq) return;
        commitRenderedPage(pageId, () => {
          throw error;
        });
      });
  };

  return {
    renderPage,
    dispose: () => {
      activeRouteCleanup?.();
      activeRouteCleanup = null;
    },
  };
}
