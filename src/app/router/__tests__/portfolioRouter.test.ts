import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  PORTFOLIO_PAGES,
  PORTFOLIO_ROUTES,
  createPortfolioRouter,
  getAdjacentPages,
  resolvePortfolioHref,
  resolvePortfolioPageId,
  selectNavPages,
  selectPageMeta,
} from '#dist/app/router/index.js';
import {
  PORTFOLIO_ROUTE_SPECS,
  PORTFOLIO_VIEW_ID,
} from '#dist/shared/config/index.js';
import type { PortfolioViewId } from '#dist/shared/types.js';

describe('portfolio SPA router adapter over @build-once-spa/client-router', () => {
  it('resolves canonical root routes, trailing slashes, subpaths, and file:// hashes deterministically', () => {
    assert.equal(PORTFOLIO_PAGES.length, 6);
    const canonical: ReadonlyArray<readonly [string, string]> = [
      ['/', 'home'],
      ['/impact', 'impact'],
      ['/systems', 'systems'],
      ['/tooling', 'tooling'],
      ['/packages', 'packages'],
      ['/skills', 'skills'],
    ];

    for (const [pathname, expectedId] of canonical) {
      const router = createPortfolioRouter({
        runtimeGlobal: { location: { protocol: 'https:', pathname } },
      });
      const state = router.resolveCurrent();
      assert.equal(router.basePath, '/');
      assert.equal(state.path, pathname);
      assert.equal(resolvePortfolioPageId(state), expectedId);
      assert.equal(router.resolveHref(pathname), pathname);
    }

    const trailing = createPortfolioRouter({
      runtimeGlobal: { location: { protocol: 'https:', pathname: '/impact/' } },
    });
    assert.equal(resolvePortfolioPageId(trailing.resolveCurrent()), 'impact');

    const subpath = createPortfolioRouter({
      runtimeGlobal: { location: { protocol: 'https:', pathname: '/previews/pr-99/tooling' } },
    });
    assert.equal(subpath.basePath, '/previews/pr-99');
    const subState = subpath.resolveCurrent();
    assert.equal(subState.path, '/tooling');
    assert.equal(resolvePortfolioPageId(subState), 'tooling');
    assert.equal(subpath.resolveHref('/'), '/previews/pr-99/');
    assert.equal(subpath.resolveHref('/impact'), '/previews/pr-99/impact');

    const fileRouter = createPortfolioRouter({
      runtimeGlobal: {
        location: { protocol: 'file:', pathname: '/opt/site/index.html', hash: '#/systems' },
      },
    });
    assert.equal(fileRouter.packaged, true);
    assert.equal(fileRouter.historyMode, 'hash');
    const fileState = fileRouter.resolveCurrent();
    assert.equal(fileState.path, '/systems');
    assert.equal(resolvePortfolioPageId(fileState), 'systems');
    assert.equal(fileRouter.resolveHref('/'), '#/');
    assert.equal(fileRouter.resolveHref('/skills'), '#/skills');

    const fileRoot = createPortfolioRouter({
      runtimeGlobal: {
        location: { protocol: 'file:', pathname: '/opt/site/index.html', hash: '' },
      },
    });
    assert.equal(resolvePortfolioPageId(fileRoot.resolveCurrent()), 'home');

    const unknown = createPortfolioRouter({
      runtimeGlobal: { location: { protocol: 'https:', pathname: '/nonexistent' } },
    });
    assert.equal(resolvePortfolioPageId(unknown.resolveCurrent()), 'home');
  });

  it('builds portable hrefs for root, subpaths, and offline file:// hashes with linear pagination', () => {
    assert.equal(resolvePortfolioHref('home', '/', false), '/');
    assert.equal(resolvePortfolioHref('packages', '/sub/', false), '/sub/packages');
    assert.equal(resolvePortfolioHref('home', '', true), '#/');
    assert.equal(resolvePortfolioHref('skills', '', true), '#/skills');

    const middle = getAdjacentPages('systems');
    assert.equal(middle.index, 2);
    assert.equal(middle.prev?.id, 'impact');
    assert.equal(middle.next?.id, 'tooling');
    assert.equal(middle.total, 6);

    assert.equal(selectPageMeta('packages', 57).navLabel, '57 Packages');
    assert.equal(selectPageMeta('packages', 57).title, '57 Published npm Packages — Bradley Awodu');
    assert.equal(selectNavPages(57).find((p) => p.id === 'packages')?.label, '57 Packages');
    assert.equal(getAdjacentPages('tooling', 57).next?.navLabel, '57 Packages');
  });

  it('navigates shared history, handles popstate, and tears down listeners idempotently', () => {
    interface FakeLocation {
      protocol: string;
      pathname: string;
      search: string;
      hash: string;
      href: string;
    }
    interface FakeHistory {
      state: unknown;
      pushState: (data: unknown, unused: string, url?: string | URL | null) => void;
      replaceState: (data: unknown, unused: string, url?: string | URL | null) => void;
    }
    const location: FakeLocation = {
      protocol: 'https:',
      pathname: '/',
      search: '',
      hash: '',
      href: 'https://bradleyawodu.com/',
    };
    const applyUrl = (next?: string | URL | null): void => {
      if (next === undefined || next === null) return;
      const parsed = new URL(String(next), location.href);
      location.pathname = parsed.pathname;
      location.search = parsed.search;
      location.hash = parsed.hash;
      location.href = parsed.href;
    };
    const history: FakeHistory = {
      state: null,
      pushState: (data, _unused, next) => {
        history.state = data;
        applyUrl(next);
      },
      replaceState: (data, _unused, next) => {
        history.state = data;
        applyUrl(next);
      },
    };
    const listeners = new Map<string, Set<() => void>>();
    const runtimeGlobal = {
      location,
      history,
      addEventListener: (type: string, listener: () => void) => {
        const set = listeners.get(type) ?? new Set<() => void>();
        set.add(listener);
        listeners.set(type, set);
      },
      removeEventListener: (type: string, listener: () => void) => {
        listeners.get(type)?.delete(listener);
      },
    };
    const emit = (type: string): void => {
      listeners.get(type)?.forEach((listener) => listener());
    };

    const router = createPortfolioRouter({ runtimeGlobal });
    const seen: string[] = [];
    const unsubscribe = router.subscribe((state) => seen.push(resolvePortfolioPageId(state)));
    const stop = router.start();

    assert.deepEqual(seen, ['home']);
    router.navigate('/impact?lens=engineer');
    assert.equal(location.pathname, '/impact');
    assert.equal(location.search, '?lens=engineer');
    assert.equal(seen.at(-1), 'impact');

    location.pathname = '/systems';
    location.search = '';
    location.href = 'https://bradleyawodu.com/systems';
    emit('popstate');
    assert.equal(seen.at(-1), 'systems');

    stop();
    stop();
    location.pathname = '/skills';
    emit('popstate');
    assert.equal(seen.at(-1), 'systems');
    assert.equal(listeners.get('popstate')?.size ?? 0, 0);
    unsubscribe();
  });

  it('derives PORTFOLIO_VIEW_ID exhaustively and throws on unknown registered view IDs', () => {
    assert.equal(PORTFOLIO_ROUTE_SPECS.length, PORTFOLIO_PAGES.length);
    assert.equal(PORTFOLIO_ROUTES.length, PORTFOLIO_PAGES.length);
    assert.deepEqual(
      Object.keys(PORTFOLIO_VIEW_ID).sort(),
      PORTFOLIO_ROUTE_SPECS.map((spec) => spec.id).sort(),
    );

    const unknownViewId = JSON.parse('"nonexistent-view"') as PortfolioViewId;
    assert.throws(() => resolvePortfolioHref(unknownViewId, '/'), /Unknown portfolio view ID: "nonexistent-view"/);
    assert.throws(() => selectPageMeta(unknownViewId), /Unknown portfolio view ID: "nonexistent-view"/);
    assert.throws(() => getAdjacentPages(unknownViewId), /Unknown portfolio view ID: "nonexistent-view"/);
  });
});
