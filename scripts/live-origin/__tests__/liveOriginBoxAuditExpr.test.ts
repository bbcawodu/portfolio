import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import vm from 'node:vm';

import { LIVE_BOX_AUDIT_EXPR } from '../liveOriginBoxAuditExpr.ts';

describe('liveOriginBoxAuditExpr', () => {
  it('compiles as valid browser JS expression and returns expected box-audit keys', () => {
    assert.doesNotThrow(() => new vm.Script(LIVE_BOX_AUDIT_EXPR));

    for (const field of ['len:', 'overflow:', 'navLinks:', 'svgLeaks', 'htmlEscapes', 'stuckOpacity']) {
      assert.ok(LIVE_BOX_AUDIT_EXPR.includes(field), `Missing return field ${field}`);
    }
    for (const selector of ['svg', '.reveal, .sys-card, .deliv-card', 'nav a, header a', 'sbc-side-nav', 'button[data-path], a[href]']) {
      assert.ok(LIVE_BOX_AUDIT_EXPR.includes(selector), `Missing selector ${selector}`);
    }
  });

  it('counts both light-DOM nav links and Shadow DOM <sbc-side-nav> interactive links', () => {
    const queryMap: Record<string, unknown[]> = {
      svg: [],
      'header *, main *, footer *, nav.mobile-bottom-bar *': [],
      '.reveal, .sys-card, .deliv-card': [],
      'nav a, header a': [{}, {}],
      'sbc-side-nav': [
        {
          shadowRoot: {
            querySelectorAll: (sel: string) => (sel === 'button[data-path], a[href]' ? [{}, {}, {}, {}] : []),
          },
        },
        { shadowRoot: null },
      ],
    };

    const result = vm.runInNewContext(LIVE_BOX_AUDIT_EXPR, {
      window: { innerWidth: 1280 },
      SVGElement: class {},
      getComputedStyle: () => ({ display: 'block', visibility: 'visible', opacity: '1', overflowX: 'visible' }),
      document: {
        body: { innerText: 'Portfolio content' },
        documentElement: { scrollWidth: 1280 },
        querySelectorAll: (selector: string) => queryMap[selector] ?? [],
      },
    }) as { navLinks: number; overflow: number; svgLeaks: string[]; htmlEscapes: string[]; stuckOpacity: string[] };

    assert.equal(result.navLinks, 6);
    assert.equal(result.overflow, 0);
    assert.equal(result.svgLeaks.length, 0);
    assert.equal(result.htmlEscapes.length, 0);
    assert.equal(result.stuckOpacity.length, 0);
  });
});
