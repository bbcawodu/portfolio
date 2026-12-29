import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { PORTFOLIO_PAGES } from '#dist/app/router/index.js';
import { renderPortfolioHtml } from '#dist/app/appRender.js';

describe('renderPortfolio', () => {
  it('renders Bradley Awodu shell, footer progression, progressive panels, and zero inline styles across routes', () => {
    const homeHtml = renderPortfolioHtml('/', 'home');
    assert.ok(homeHtml.includes('sbc-side-nav'));
    assert.ok(homeHtml.includes('sbc-layout-inspector'));
    assert.ok(homeHtml.includes('sbc-devtools-overlay'));

    const skillsHtml = renderPortfolioHtml('/', 'skills');
    assert.ok(skillsHtml.includes('Page 6 of 6') && skillsHtml.includes('Back to Overview'));
    assert.ok(skillsHtml.includes('class="section-intro contact-intro"'));

    for (const page of PORTFOLIO_PAGES) {
      const html = renderPortfolioHtml('/', page.id);
      assert.ok(html.includes('Direct Contact Information'));
      assert.ok(html.includes('sbc-glossary-panel id="portfolio-glossary"'));
      assert.ok(html.includes('sbc-persona-lens id="portfolio-persona-lens"'));
      assert.ok(html.includes('sbc-guided-tour id="portfolio-guided-tour"'));
      assert.ok(!/<sbc-persona-lens[^>]*\bexpanded\b/.test(html));
      assert.ok(!/\sstyle="/.test(html), `Inline style attribute leaked in rendered ${page.id} HTML`);
    }
  });
});
