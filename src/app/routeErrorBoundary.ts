import type { RouteState } from '@build-once-spa/client-router';
import { DEFAULT_ROUTE_PATH, DOM_EVENT } from '../shared/config/index.ts';
import { UserSafeError, toUserSafeError } from '../shared/errors/index.ts';
import type { PortfolioPageId } from '../shared/types.ts';

/** Recovery actions wired to `<sbc-error-screen>` inside the portfolio route boundary. */
export interface RouteErrorBoundaryHandlers {
  readonly onRetry: () => void;
  readonly onGoHome: () => void;
}

/** Builds a `ERR-ROUTE-404` `UserSafeError` for unmatched portfolio paths. */
export function createRouteNotFoundError(routePath: string): UserSafeError {
  return new UserSafeError({
    code: 'ERR-ROUTE-404',
    category: 'route',
    userMessage: `Route not found: ${routePath || DEFAULT_ROUTE_PATH}`,
    retryable: false,
  });
}

/** Returns `true` when the client router did not match any known portfolio route. */
export function isUnmatchedPortfolioRoute(state: RouteState<PortfolioPageId>): boolean {
  return !state.matched;
}

/** Mounts `<sbc-error-screen>` into `viewHost` with diagnostic correlation ID and recovery handlers. */
export function renderRouteErrorScreen(
  viewHost: HTMLElement,
  err: unknown,
  handlers: RouteErrorBoundaryHandlers,
): UserSafeError {
  const safeErr = toUserSafeError(err, { code: 'ERR-GENERIC', category: 'unknown' });
  viewHost.innerHTML = '';

  const wrap = document.createElement('section');
  wrap.className = 'route-error-boundary';
  wrap.setAttribute('data-error-code', safeErr.code);
  wrap.setAttribute('data-correlation-id', safeErr.correlationId);

  const screen = document.createElement('sbc-error-screen');
  Object.assign(screen, { errorInfo: safeErr.toErrorScreenInfo() });

  screen.addEventListener(DOM_EVENT.errorRecovery, (ev: Event) => {
    const detail = Reflect.get(ev, 'detail');
    const action = detail && typeof detail === 'object' ? Reflect.get(detail, 'action') : null;
    if (action === 'retry') handlers.onRetry();
    else if (action === 'home') handlers.onGoHome();
  });

  wrap.appendChild(screen);
  viewHost.appendChild(wrap);
  return safeErr;
}

/** Executes a route view swap inside a `try/catch` + 404 boundary, rendering `<sbc-error-screen>` on error. */
export function runWithRouteBoundary(
  routeState: RouteState<PortfolioPageId>,
  viewHost: HTMLElement | null,
  renderView: () => void,
  handlers: RouteErrorBoundaryHandlers,
): boolean {
  if (viewHost && isUnmatchedPortfolioRoute(routeState)) {
    renderRouteErrorScreen(viewHost, createRouteNotFoundError(routeState.path), handlers);
    return false;
  }

  try {
    renderView();
    return true;
  } catch (err: unknown) {
    if (viewHost) renderRouteErrorScreen(viewHost, err, handlers);
    return false;
  }
}
