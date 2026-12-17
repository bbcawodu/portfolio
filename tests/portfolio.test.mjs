import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  BUILD_ONCE_PACKAGES,
  BUILD_ONCE_ROI_ROWS,
  OPENCLIENT_PACKAGES,
  PORTFOLIO_SYSTEMS,
  SELF_TOOLING_STACK,
  STREAMING_CAREER_DELIVERABLES,
  renderPortfolioHtml,
} from '../dist-lib/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

describe('Bradley Awodu Portfolio (Built With Own Tooling)', () => {
  it('should render all flagship projects, Funimation/Crunchyroll cost impact cards, and all 22 clickable npm package links', () => {
    const html = renderPortfolioHtml('/');
    assert.ok(html.includes('Bradley Awodu'));
    assert.ok(html.includes('Built With My Own Tooling'));
    assert.ok(html.includes('<sbc-app-version'));

    for (const sys of PORTFOLIO_SYSTEMS) {
      assert.ok(html.includes(sys.title.replace(/&/g, '&amp;')), `Expected system title: ${sys.title}`);
    }
    for (const tool of SELF_TOOLING_STACK) {
      assert.ok(html.includes(tool.pkg), `Expected tooling package: ${tool.pkg}`);
    }
    for (const deliv of STREAMING_CAREER_DELIVERABLES) {
      assert.ok(html.includes(deliv.title.replace(/&/g, '&amp;')), `Expected deliverable: ${deliv.title}`);
    }

    const allPackages = [...BUILD_ONCE_PACKAGES, ...OPENCLIENT_PACKAGES];
    assert.equal(allPackages.length, 22);
    for (const pkg of allPackages) {
      assert.ok(
        html.includes(`href="https://www.npmjs.com/package/${pkg.name}"`),
        `Expected direct npm link for ${pkg.name}`,
      );
    }

    assert.ok(html.includes('data-filter="healthcare"'), 'Expected Healthcare / HIPAA filter tab');
    assert.ok(html.includes('Regulated Clinical &amp; Air-Gapped Enclave Portal Architecture'));
    assert.ok(html.includes('https://build-once-spa.github.io/Build-Once-SPA-Platform/'));
    assert.equal(BUILD_ONCE_ROI_ROWS.length, 5);
  });

  it('should emit a content-hashed portfolio bundle, runtime bootstrap, and version.json in dist/', async () => {
    const distDir = path.join(REPO_ROOT, 'dist');
    const indexHtml = await fs.readFile(path.join(distDir, 'index.html'), 'utf8');
    const hashed = /assets\/portfolio\.([A-Za-z0-9_-]{8})\.js/.exec(indexHtml);

    assert.ok(hashed?.[0], 'Expected content-hashed assets/portfolio.<hash>.js in dist/index.html');
    assert.ok(indexHtml.includes('__BUILD_ONCE_RESOLVE_ASSET__'), 'Expected build-once runtime bootstrap');

    await fs.access(path.join(distDir, hashed[0]));
    const version = JSON.parse(await fs.readFile(path.join(distDir, 'version.json'), 'utf8'));
    assert.equal(version.appName, 'bbcawodu-portfolio');
  });
});
