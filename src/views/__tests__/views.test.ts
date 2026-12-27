import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  BUILD_ONCE_PACKAGES,
  OPENCLIENT_CUSTOM_ELEMENT_COUNT,
  OPENCLIENT_PACKAGES,
  PORTFOLIO_SYSTEMS,
  PRIOR_CAREER_ROLES,
  SELF_TOOLING_STACK,
  STREAMING_CAREER_DELIVERABLES,
  TOTAL_PUBLISHED_PACKAGES,
} from '../../../dist-lib/data/index.js';
import { PORTFOLIO_PAGES } from '../../../dist-lib/router/index.js';
import { renderPortfolioHtml } from '../../../dist-lib/views/index.js';

describe('portfolio multi-page HTML shell & route renderers', () => {
  it('renders dedicated Home, Impact, Systems, Tooling, Packages, and Skills routes cleanly', () => {
    const homeHtml = renderPortfolioHtml('/', 'home');
    assert.ok(homeHtml.includes('Bradley Awodu'));
    assert.ok(homeHtml.includes('0-to-1') && homeHtml.includes('Samsung Tizen') && homeHtml.includes('LG webOS'));
    assert.ok(homeHtml.includes('&gt;99% Crash-Free') && homeHtml.includes('&gt;=95% Clean RUM'));
    assert.ok(!/95%\s+(?:crash-free|error-free)/i.test(homeHtml));
    assert.ok(homeHtml.includes('id="guided-tour-bar"') && homeHtml.includes('data-hero-lens="researcher"'));
    assert.ok(homeHtml.includes('bradley-awodu-principal-brief.pdf'));
    assert.ok(homeHtml.includes('<span><span data-live-stat="npm-total">'));

    const impactHtml = renderPortfolioHtml('/', 'impact');
    assert.ok(impactHtml.includes('All Sony Streaming (9)'));
    assert.ok(impactHtml.includes('Crunchyroll (5)') && impactHtml.includes('Funimation (4)'));
    assert.ok(!/95%\s+(?:crash-free|error-free)/i.test(impactHtml));
    for (const deliv of STREAMING_CAREER_DELIVERABLES) {
      assert.ok(impactHtml.includes(deliv.title.replace(/&/g, '&amp;')));
    }
    for (const role of PRIOR_CAREER_ROLES) {
      assert.ok(impactHtml.includes(role.org.replace(/&/g, '&amp;')));
    }
    assert.ok(!/texas a&m/i.test(impactHtml));

    const systemsHtml = renderPortfolioHtml('/', 'systems');
    const systemsText = systemsHtml.replace(/<[^>]+>/g, '');
    for (const sys of PORTFOLIO_SYSTEMS) {
      assert.ok(systemsText.includes(sys.title.replace(/&/g, '&amp;')));
    }
    assert.ok(systemsHtml.includes(`OpenClient Component Workbench (${OPENCLIENT_CUSTOM_ELEMENT_COUNT} Web Components)`));
    assert.ok(systemsHtml.includes('140/140 dual-mode wire'));
    assert.ok(!/<a class="sys-preview"[\s\S]*?loading="lazy"/.test(systemsHtml));
    assert.ok(systemsHtml.includes('id="btn-verify-aws-jwks"'));

    const toolingHtml = renderPortfolioHtml('/', 'tooling');
    for (const tool of SELF_TOOLING_STACK) {
      assert.ok(toolingHtml.includes(tool.pkg) && toolingHtml.includes(`href="${tool.repoUrl}"`));
    }
    assert.ok(toolingHtml.includes('@build-once-spa/<wbr>governance'));

    const packagesHtml = renderPortfolioHtml('/', 'packages');
    for (const pkg of [...BUILD_ONCE_PACKAGES, ...OPENCLIENT_PACKAGES]) {
      assert.ok(packagesHtml.includes(`href="https://www.npmjs.com/package/${pkg.name}"`));
      assert.ok(packagesHtml.includes(`href="${pkg.githubUrl}"`));
    }
    const pkgValueMatches = [...packagesHtml.matchAll(/<span class="pkg-value"([^>]*)>/g)];
    assert.equal(pkgValueMatches.length, TOTAL_PUBLISHED_PACKAGES);
    assert.ok(pkgValueMatches.every((m) => (m[1] ?? '').includes('data-glossary-skip="true"')));

    const skillsHtml = renderPortfolioHtml('/', 'skills');
    assert.ok(skillsHtml.includes('Page 6 of 6') && skillsHtml.includes('Back to Overview'));
    assert.ok(skillsHtml.includes('class="section-intro contact-intro"'));
  });

  it('renders progressive disclosure panels and zero inline style= attributes across all routes', () => {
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
