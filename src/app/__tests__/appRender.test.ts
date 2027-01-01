import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { PORTFOLIO_PAGES } from '#dist/app/router/index.js';
import { renderPortfolioHtml, renderPortfolioHtmlAsync } from '#dist/app/appRender.js';

describe('renderPortfolio', () => {
  it('renders Bradley Awodu shell, footer progression, progressive panels, and zero inline styles across routes', async () => {
    const homeHtml = renderPortfolioHtml('/', 'home');
    assert.ok(homeHtml.includes('sbc-side-nav'));
    assert.ok(homeHtml.includes('sbc-layout-inspector'));
    assert.ok(homeHtml.includes('sbc-devtools-overlay'));

    const skillsHtml = await renderPortfolioHtmlAsync('/', 'skills');
    assert.ok(skillsHtml.includes('Page 6 of 6') && skillsHtml.includes('Back to Overview'));
    assert.ok(skillsHtml.includes('class="section-intro contact-intro"'));

    for (const page of PORTFOLIO_PAGES) {
      const html = await renderPortfolioHtmlAsync('/', page.id);
      assert.ok(html.includes('Direct Contact Information'));
      assert.ok(html.includes('Clean-Room Independence Notice:'));
      assert.ok(html.includes('https://github.com/bbcawodu/portfolio/blob/main/PROVENANCE.md'));
      assert.ok(html.includes('sbc-glossary-panel id="portfolio-glossary"'));
      assert.ok(html.includes('sbc-persona-lens id="portfolio-persona-lens"'));
      assert.ok(html.includes('sbc-guided-tour id="portfolio-guided-tour"'));
      assert.ok(
        html.indexOf('id="portfolio-view"') < html.indexOf('id="portfolio-persona-lens"'),
        `Hero/page view must precede #portfolio-persona-lens on ${page.id}`,
      );
      assert.ok(
        html.indexOf('id="portfolio-view"') < html.indexOf('id="portfolio-tour-slot"'),
        `Hero/page view must precede #portfolio-tour-slot on ${page.id}`,
      );
      assert.ok(!/<sbc-persona-lens[^>]*\bexpanded\b/.test(html));
      assert.ok(!/\sstyle="/.test(html), `Inline style attribute leaked in rendered ${page.id} HTML`);
    }
    assert.ok(homeHtml.includes('.persona-lens-pill'), 'Inline styles must include .persona-lens-pill styling');
  });
});
