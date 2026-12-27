import { buildRouterHref } from '@build-once-spa/client-router';
import { normalizeBasePath } from '@build-once-spa/runtime-base-path';

/** Resolves a canonical route path for root, subpath, or offline file:// hash navigation. */
export function resolveRoutePathHref(
  path: string,
  basePath: string,
  isFileProtocol = false,
): string {
  return buildRouterHref(path, {
    basePath: normalizeBasePath(basePath),
    mode: isFileProtocol ? 'hash' : 'history',
    packaged: isFileProtocol,
  });
}
