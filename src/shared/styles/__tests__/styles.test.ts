import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  PORTFOLIO_ALL_STYLES,
  PORTFOLIO_PAGES,
  renderPortfolioHtmlAsync,
} from '#dist/index.js';

describe('portfolio styles & visual chrome tokens', () => {
  it('[SPEC-VIS-002] enforces semantic z-index hierarchy, tokens, typography, a11y media queries, and zero chrome emojis', async () => {
    for (const token of ['--z-base', '--z-raised', '--z-sticky', '--z-popover', '--z-modal', '--z-toast', '--status-ok', '--diagram-gold']) {
      assert.ok(PORTFOLIO_ALL_STYLES.includes(token), `Missing semantic CSS token ${token}`);
    }

    assert.ok(!/z-index:\s*(60|80|81)\b/.test(PORTFOLIO_ALL_STYLES));
    assert.ok(PORTFOLIO_ALL_STYLES.includes('inset 0 1px 0 rgba(255, 255, 255, 0.08)'));
    assert.ok(PORTFOLIO_ALL_STYLES.includes('text-wrap: balance'));
    assert.ok(PORTFOLIO_ALL_STYLES.includes('text-wrap: pretty'));
    assert.ok(PORTFOLIO_ALL_STYLES.includes('font-variant-numeric: tabular-nums'));
    assert.ok(PORTFOLIO_ALL_STYLES.includes('min-width: 0'));
    assert.ok(PORTFOLIO_ALL_STYLES.includes('touch-action: manipulation'));
    assert.ok(PORTFOLIO_ALL_STYLES.includes('scrollbar-width: thin'));
    assert.ok(PORTFOLIO_ALL_STYLES.includes(':focus:not(:focus-visible)'));
    assert.ok(PORTFOLIO_ALL_STYLES.includes('@media (prefers-reduced-motion: reduce)'));
    assert.ok(PORTFOLIO_ALL_STYLES.includes('@media (forced-colors: active)'));

    for (const page of PORTFOLIO_PAGES) {
      const html = await renderPortfolioHtmlAsync('/', page.id);
      assert.ok(html.includes('class="skip-link" href="#main"'));
      assert.ok(html.includes('<main id="main"'));
      assert.ok(!/[\u{1F300}-\u{1FAFF}]/u.test(html), `Raw emoji chrome found on ${page.id}`);
      assert.ok(!/<button(?![^>]*\btype="button")/i.test(html), `Missing type="button" on ${page.id}`);
    }
  });
});
