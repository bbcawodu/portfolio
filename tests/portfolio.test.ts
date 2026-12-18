import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  ACTIVE_RFC_COUNT,
  BUILD_ONCE_PACKAGES,
  BUILD_ONCE_ROI_ROWS,
  EXECUTABLE_RFC_RULE_COUNT,
  OPENCLIENT_PACKAGES,
  PORTFOLIO_PAGES,
  PORTFOLIO_SYSTEMS,
  PRIOR_CAREER_ROLES,
  SELF_TOOLING_STACK,
  STREAMING_CAREER_DELIVERABLES,
  TOTAL_PUBLISHED_PACKAGES,
  buildPortfolioHref,
  renderPortfolioHtml,
  resolvePortfolioRoute,
} from '../dist-lib/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

describe('Bradley Awodu Platform-Agnostic Multi-Page Portfolio', () => {
  it('should resolve routes cleanly across root /, subpaths, and offline file:// hashes', () => {
    assert.equal(PORTFOLIO_PAGES.length, 6);
    assert.equal(resolvePortfolioRoute('/', '', '/'), 'home');
    assert.equal(resolvePortfolioRoute('/impact', '', '/'), 'impact');
    assert.equal(resolvePortfolioRoute('/previews/pr-42/systems', '', '/previews/pr-42'), 'systems');
    assert.equal(resolvePortfolioRoute('/opt/site/index.html', '#/packages', ''), 'packages');
    assert.equal(buildPortfolioHref('impact', '/previews/pr-42', false), '/previews/pr-42/impact');
    assert.equal(buildPortfolioHref('skills', '', true), '#/skills');
  });

  it('should render each dedicated page cleanly with active nav state and Where-to-Go-Next footer', () => {
    const homeHtml = renderPortfolioHtml('/', 'home');
    assert.ok(homeHtml.includes('Bradley Awodu'));
    assert.ok(homeHtml.includes('Structural Impact &amp; Leverage'));
    assert.ok(homeHtml.includes('Build Provenance'));
    assert.ok(homeHtml.includes('<sbc-app-version'));
    assert.ok(homeHtml.includes('aria-current="page"'));
    assert.ok(homeHtml.includes('Page 1 of 6'));
    assert.ok(homeHtml.includes('bradley-awodu-principal-brief.pdf'), 'Overview must expose 1-Page Principal Brief PDF');
    assert.equal(ACTIVE_RFC_COUNT, 4);
    assert.ok(EXECUTABLE_RFC_RULE_COUNT >= 28);

    const impactHtml = renderPortfolioHtml('/', 'impact');
    for (const deliv of STREAMING_CAREER_DELIVERABLES) {
      assert.ok(impactHtml.includes(deliv.title.replace(/&/g, '&amp;')), `Expected deliverable: ${deliv.title}`);
    }
    assert.deepEqual(
      PRIOR_CAREER_ROLES.map((r) => r.org),
      ['JPMorgan Chase', 'The Home Depot (Blinds.com)', 'Care Advisors'],
      'Prior career roles must match verified resume history with zero fabricated entries',
    );
    assert.ok(impactHtml.includes('Care Advisors'));
    assert.ok(impactHtml.includes('Multi-OEM Platform Unification'), 'Impact page must embed inline SVG unification diagram');
    assert.ok(!/texas a&m/i.test(impactHtml), 'Portfolio must not contain unverified biographical entries');

    const systemsHtml = renderPortfolioHtml('/', 'systems');
    for (const sys of PORTFOLIO_SYSTEMS) {
      assert.ok(systemsHtml.includes(sys.title.replace(/&/g, '&amp;')), `Expected system title: ${sys.title}`);
    }
    assert.ok(systemsHtml.includes('data-filter="healthcare"'));
    assert.ok(systemsHtml.includes('data-filter="defense"'));
    assert.ok(systemsHtml.includes('Healthcare / HIPAA Private AWS Clinical Portal'));
    assert.ok(systemsHtml.includes('Defense / GovCloud Air-Gapped Enclave'));
    assert.ok(systemsHtml.includes('previews/clinical-portal.jpg'), 'Expected embedded Clinical Portal preview image');
    assert.ok(systemsHtml.includes('previews/defense-fmv.jpg'), 'Expected embedded Defense FMV preview image');
    assert.ok(systemsHtml.includes('id="btn-verify-aws-jwks"'), 'Expected Live AWS KMS JWKS verification trigger');
    assert.ok(systemsHtml.includes('90-Second Executive Walkthrough'), 'Systems page must render interactive 90-second walkthrough');
    assert.ok(systemsHtml.includes('From Executable RFCs to Multi-Cloud Delivery'), 'Systems page must embed inline SVG ecosystem diagram');
    assert.ok(systemsHtml.includes('https://build-once-spa.github.io/Build-Once-SPA-Platform/'));
    assert.ok(systemsHtml.includes('https://build-once-spa.github.io/Build-Once-SPA-Platform/defense/'));

    const toolingHtml = renderPortfolioHtml('/', 'tooling');
    for (const tool of SELF_TOOLING_STACK) {
      assert.ok(toolingHtml.includes(tool.pkg), `Expected tooling package: ${tool.pkg}`);
      assert.ok(toolingHtml.includes(tool.valueLabel.replace(/&/g, '&amp;')), `Expected value label for ${tool.pkg}`);
      assert.ok(toolingHtml.includes(`href="${tool.repoUrl}"`), `Expected GitHub source link for ${tool.pkg}`);
    }
    assert.equal(BUILD_ONCE_ROI_ROWS.length, 6);
    for (const row of BUILD_ONCE_ROI_ROWS) {
      assert.ok(row.deliveredBy.length >= 1, `Expected package attribution on ROI row: ${row.problem}`);
      for (const ref of row.deliveredBy) {
        assert.ok(toolingHtml.includes(`href="${ref.githubUrl}"`), `Expected GitHub link for ${ref.name} on Tooling page`);
      }
    }

    const packagesHtml = renderPortfolioHtml('/', 'packages');
    const allPackages = [...BUILD_ONCE_PACKAGES, ...OPENCLIENT_PACKAGES];
    assert.equal(allPackages.length, TOTAL_PUBLISHED_PACKAGES);
    assert.equal(TOTAL_PUBLISHED_PACKAGES, 23);
    for (const pkg of allPackages) {
      assert.ok(
        packagesHtml.includes(`href="https://www.npmjs.com/package/${pkg.name}"`),
        `Expected direct npm link for ${pkg.name}`,
      );
      assert.ok(
        packagesHtml.includes(`href="${pkg.githubUrl}"`),
        `Expected direct GitHub source link for ${pkg.name}`,
      );
      assert.ok(packagesHtml.includes(pkg.valueLabel.replace(/&/g, '&amp;')), `Expected value label for ${pkg.name}`);
    }

    const skillsHtml = renderPortfolioHtml('/', 'skills');
    assert.ok(skillsHtml.includes('Page 6 of 6'));
    assert.ok(skillsHtml.includes('Back to Overview'));
    for (const page of PORTFOLIO_PAGES) {
      const html = renderPortfolioHtml('/', page.id);
      assert.ok(html.includes('Direct Contact Information'), `Expected persistent contact strip on ${page.id}`);
      assert.ok(html.includes('https://www.linkedin.com/in/bradley-awodu/'), `Expected LinkedIn contact on ${page.id}`);
      assert.ok(html.includes('Technical Terminology — Formal Definitions &amp; Plain-English Guide'), `Expected glossary reference on ${page.id}`);
    }
  });

  it('should emit a host-neutral dist/ bundle (no hardcoded .nojekyll) with runtime bootstrap and version.json', async () => {
    const distDir = path.join(REPO_ROOT, 'dist');
    const indexHtml = await fs.readFile(path.join(distDir, 'index.html'), 'utf8');
    const hashed = /assets\/portfolio\.([A-Za-z0-9_-]{8})\.js/.exec(indexHtml);

    assert.ok(hashed?.[0], 'Expected content-hashed assets/portfolio.<hash>.js in dist/index.html');
    assert.ok(indexHtml.includes('__BUILD_ONCE_RESOLVE_ASSET__'), 'Expected build-once runtime bootstrap');

    await fs.access(path.join(distDir, hashed[0]));
    await fs.access(path.join(distDir, 'bradley-awodu-principal-brief.pdf'));
    await fs.access(path.join(distDir, 'og-preview.jpg'));
    assert.ok(indexHtml.includes('property="og:image" content="https://bbcawodu.github.io/og-preview.jpg"'), 'Expected absolute HTTPS og:image for LinkedIn preview');
    assert.ok(indexHtml.includes('property="og:image:width" content="1200"'), 'Expected 1200px og:image:width');
    assert.ok(indexHtml.includes('property="og:image:height" content="630"'), 'Expected 630px og:image:height');
    await assert.rejects(() => fs.access(path.join(distDir, '.nojekyll')), 'Raw build must stay platform-agnostic (no .nojekyll)');

    const version = JSON.parse(await fs.readFile(path.join(distDir, 'version.json'), 'utf8')) as {
      appName?: string;
    };
    assert.equal(version.appName, 'bradley-awodu-portfolio');
  });
});
