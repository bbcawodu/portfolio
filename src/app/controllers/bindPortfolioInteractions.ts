import {
  applyEcosystemStateToDom,
  fetchLiveEcosystemSnapshot,
  portfolioEcosystemStore,
  readPortfolioEcosystemState,
  readReleaseManifestLoaded,
  type PortfolioVersionManifest,
} from '../../features/ecosystem-stats/index.ts';
import { bindAwsJwksProbe, type AwsJwksProbeResult } from '../../features/jwks-probe/index.ts';
import type { DisplayMatrixController } from '../../features/layout-inspector/index.ts';
import { bindRevealObserver } from '../../features/theme/index.ts';
import { DEFAULT_ROUTE_PATH, HTTP_PROTOCOL_RE } from '../../shared/config/index.ts';
import type { PortfolioPageId } from '../../shared/types.ts';
import { PORTFOLIO_PAGES } from '../router/index.ts';
import { bindPageTablists } from './bindPageTablists.ts';
import { bindHeroPersonaLens } from './bindPersonaLens.ts';
import { bindMediaFallbackGuards } from './drawerAndMediaGuards.ts';

/** Wires multi-page SPA route links, page tablists, hero persona lens, reveal animations, and version proof. */
export function bindPortfolioInteractions(
  rootEl: HTMLElement,
  loadVersion: () => Promise<PortfolioVersionManifest | null>,
  onNavigate?: (pageId: PortfolioPageId) => void,
  verifyAwsJwks?: () => Promise<AwsJwksProbeResult>,
  _displayMatrix?: DisplayMatrixController,
  basePath = DEFAULT_ROUTE_PATH,
  isFile = false,
  onJwksProbeComplete?: (result: AwsJwksProbeResult) => void,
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

  teardowns.push(...bindPageTablists(rootEl, basePath, isFile));
  teardowns.push(bindHeroPersonaLens(rootEl, basePath, isFile));
  teardowns.push(bindRevealObserver(rootEl));
  teardowns.push(bindMediaFallbackGuards(rootEl));
  bindAwsJwksProbe(rootEl, verifyAwsJwks, onJwksProbeComplete);

  if (!readReleaseManifestLoaded()) {
    void loadVersion().then((data) => {
      if (disposed || readReleaseManifestLoaded()) return;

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
    HTTP_PROTOCOL_RE.test(location.protocol) &&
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
