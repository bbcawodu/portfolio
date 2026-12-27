import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { PORTFOLIO_PAGES } from '../../../dist-lib/router/index.js';
import { renderPortfolioHtml } from '../../../dist-lib/views/renderPortfolio.js';

describe('renderPortfolio', () => {
  it('renders Bradley Awodu shell, footer progression, progressive panels, and zero inline styles across routes', () => {
    const homeHtml = renderPortfolioHtml('/', 'home');
    assert.ok(homeHtml.includes('Bradley Awodu'));

    const skillsHtml = renderPortfolioHtml('/', 'skills');
    assert.ok(skillsHtml.includes('Page 6 of 6') && skillsHtml.includes('Back to Overview'));
    assert.ok(skillsHtml.includes('class="section-intro contact-intro"'));

    for (const page of PORTFOLIO_PAGES) {
      const html = renderPortfolioHtml('/', page.id);
      assert.ok(html.includes('Direct Contact Information'));
      assert.ok(html.includes('class="glossary-panel" data-glossary-skip="true"'));
      assert.ok(html.includes('class="perspective-disclosure" id="role-perspectives" data-glossary-skip="true"'));
      assert.ok(!/<details[^>]*id="role-perspectives"[^>]*\bopen\b/.test(html));
      assert.ok(!/\sstyle="/.test(html), `Inline style attribute leaked in rendered ${page.id} HTML`);
    }
  });
});
