import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  ACTIVE_RFC_COUNT,
  BUILD_ONCE_PACKAGES,
  BUILD_ONCE_ROI_ROWS,
  DISPLAY_LAYOUT_MATRIX,
  EXECUTABLE_RFC_RULE_COUNT,
  GUIDED_TOUR_STEPS,
  LATEST_RFC_MANIFEST_VERSION,
  LAYOUT_DEVICE_PRESETS,
  OPENCLIENT_CUSTOM_ELEMENT_COUNT,
  OPENCLIENT_PACKAGES,
  PERSONA_HERO_LENSES,
  PERSONA_LENS_ORDER,
  PORTFOLIO_ALL_STYLES,
  PORTFOLIO_GLOSSARY_DICTIONARY,
  PORTFOLIO_GLOSSARY_TERMS,
  PORTFOLIO_PAGES,
  PORTFOLIO_SYSTEMS,
  POST_MORTEM_COUNT,
  PRIOR_CAREER_ROLES,
  ROLE_PERSPECTIVES,
  SCALE_BREAKPOINT_TICKS,
  SELF_TOOLING_STACK,
  STREAMING_CAREER_DELIVERABLES,
  TOTAL_PUBLISHED_PACKAGES,
  buildPortfolioHref,
  containerWidthToScale,
  createEcosystemStore,
  extractJwksKeys,
  fetchLiveEcosystemSnapshot,
  getPublishedPackageVersion,
  parseLayoutQueryFlags,
  parsePersonaLens,
  portfolioEcosystemStore,
  probeAwsJwksEndpoint,
  renderPortfolioHtml,
  resolveDisplayLayout,
  resolvePortfolioRoute,
  sampleContinuousScaleSteps,
  scaleToContainerWidth,
  selectEcosystemStats,
  selectPackageVersion,
  selectPublishedPackages,
  selectReleaseManifestLoaded,
  selectReleaseProvenanceLabel,
  selectSelfToolingStack,
  selectTotalPublishedPackages,
} from '../../dist-lib/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../..');

interface ProductSpecFile {
  schemaVersion: string;
  product: string;
  surfaces: string[];
  invariants: Array<{
    id: string;
    category: string;
    title: string;
    contract: string;
    blocking?: boolean;
    verification?: { testFile: string; testTag?: string };
  }>;
}

describe('Bradley Awodu Platform-Agnostic Multi-Page Portfolio', () => {
  it('[SPEC-BIZ-001] should resolve routes cleanly across root /, subpaths, and offline file:// hashes', () => {
    assert.equal(PORTFOLIO_PAGES.length, 6);
    assert.equal(resolvePortfolioRoute('/', '', '/'), 'home');
    assert.equal(resolvePortfolioRoute('/impact', '', '/'), 'impact');
    assert.equal(resolvePortfolioRoute('/previews/pr-42/systems', '', '/previews/pr-42'), 'systems');
    assert.equal(resolvePortfolioRoute('/opt/site/index.html', '#/packages', ''), 'packages');
    assert.equal(buildPortfolioHref('impact', '/previews/pr-42', false), '/previews/pr-42/impact');
    assert.equal(buildPortfolioHref('skills', '', true), '#/skills');
  });

  it('[SPEC-BIZ-001] should parse both raw RFC 7517 { keys } and API Gateway { data: { keys } } JWKS envelopes', async () => {
    assert.equal(
      extractJwksKeys({ keys: [{ kid: 'raw-kid-1', kty: 'EC', crv: 'P-256', alg: 'ES256' }] }).length,
      1,
    );
    assert.equal(
      extractJwksKeys({
        data: { keys: [{ kid: 'wrapped-kid-1', kty: 'EC', crv: 'P-256', alg: 'ES256' }] },
      }).length,
      1,
    );

    const server = http.createServer((req, res) => {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      if (req.url === '/wrapped') {
        res.end(
          JSON.stringify({
            code: 200,
            type: 'Success',
            data: { keys: [{ kid: 'kms-es256-wrapped', kty: 'EC', crv: 'P-256', alg: 'ES256' }] },
          }),
        );
        return;
      }

      res.end(
        JSON.stringify({
          keys: [{ kid: 'kms-es256-raw', kty: 'EC', crv: 'P-256', alg: 'ES256' }],
        }),
      );
    });

    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });
    const { port } = server.address() as AddressInfo;

    try {
      const rawRes = await probeAwsJwksEndpoint(`http://127.0.0.1:${port}/raw`);
      assert.equal(rawRes.ok, true);
      assert.equal(rawRes.keyCount, 1);
      assert.equal(rawRes.kid, 'kms-es256-raw');
      assert.equal(rawRes.alg, 'ES256');

      const wrappedRes = await probeAwsJwksEndpoint(`http://127.0.0.1:${port}/wrapped`);
      assert.equal(wrappedRes.ok, true);
      assert.equal(wrappedRes.keyCount, 1);
      assert.equal(wrappedRes.kid, 'kms-es256-wrapped');
      assert.equal(wrappedRes.crv, 'P-256');
    } finally {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  });

  it('[SPEC-VIS-002] should enforce semantic z-index hierarchy, elevation rims, typography, a11y media queries, and zero chrome emojis', () => {
    for (const token of ['--z-base', '--z-raised', '--z-sticky', '--z-popover', '--z-modal', '--z-toast']) {
      assert.ok(PORTFOLIO_ALL_STYLES.includes(token), `Missing semantic z-index token ${token}`);
    }

    assert.ok(!/z-index:\s*(60|80|81)\b/.test(PORTFOLIO_ALL_STYLES), 'Ad-hoc z-index values must be replaced by semantic tokens');
    assert.ok(PORTFOLIO_ALL_STYLES.includes('inset 0 1px 0 rgba(255, 255, 255, 0.08)'), 'Missing top-edge specular hairline rim');
    assert.ok(PORTFOLIO_ALL_STYLES.includes('text-wrap: balance'), 'Missing text-wrap: balance on headings');
    assert.ok(PORTFOLIO_ALL_STYLES.includes('text-wrap: pretty'), 'Missing text-wrap: pretty on body copy');
    assert.ok(PORTFOLIO_ALL_STYLES.includes('font-variant-numeric: tabular-nums'), 'Missing tabular-nums on metrics');
    assert.ok(PORTFOLIO_ALL_STYLES.includes('min-width: 0'), 'Missing min-width: 0 inside flex/grid items');
    assert.ok(PORTFOLIO_ALL_STYLES.includes('touch-action: manipulation'), 'Missing touch-action: manipulation');
    assert.ok(PORTFOLIO_ALL_STYLES.includes('scrollbar-width: thin'), 'Missing subtle dark thin scrollbar rule');
    assert.ok(PORTFOLIO_ALL_STYLES.includes(':focus:not(:focus-visible)'), 'Missing :focus:not(:focus-visible) reset');
    assert.ok(PORTFOLIO_ALL_STYLES.includes('@media (prefers-reduced-motion: reduce)'), 'Missing prefers-reduced-motion support');
    assert.ok(PORTFOLIO_ALL_STYLES.includes('@media (forced-colors: active)'), 'Missing forced-colors high-contrast support');

    for (const page of PORTFOLIO_PAGES) {
      const html = renderPortfolioHtml('/', page.id);
      assert.ok(html.includes('class="skip-link" href="#main"'), `Missing skip-to-main-content link on ${page.id}`);
      assert.ok(html.includes('<main id="main"'), `Missing #main landmark target on ${page.id}`);
      assert.ok(!/[\u{1F300}-\u{1FAFF}]/u.test(html), `Rendered product chrome on ${page.id} must contain zero raw emojis`);
      assert.ok(!/<button(?![^>]*\btype="button")/i.test(html), `All non-submit buttons on ${page.id} must declare type="button"`);
    }
  });

  it('should render each dedicated page cleanly with active nav state and Where-to-Go-Next footer', () => {
    const homeHtml = renderPortfolioHtml('/', 'home');
    assert.ok(homeHtml.includes('Bradley Awodu'));
    assert.ok(homeHtml.includes('0-to-1'), 'Overview must highlight 0-to-1 Samsung Tizen & LG webOS launch leadership');
    assert.ok(homeHtml.includes('Samsung Tizen') && homeHtml.includes('LG webOS'), 'Overview must explicitly cite Samsung Tizen and LG webOS');
    assert.ok(homeHtml.includes('&gt;99% Crash-Free') && homeHtml.includes('&gt;=95% Clean RUM'), 'Overview must distinguish >99% crash-free reliability from >=95% console-error-free RUM sessions');
    assert.ok(!/95%\s+(?:crash-free|error-free)/i.test(homeHtml), 'Overview must never conflate >=95% console-error-free sessions with crash-free or generic error-free rates');
    assert.ok(homeHtml.includes('Structural Impact &amp; Leverage'));
    assert.ok(homeHtml.includes('Build Provenance'));
    assert.ok(homeHtml.includes('<sbc-app-version'));
    assert.ok(homeHtml.includes('aria-current="page"'));
    assert.ok(homeHtml.includes('Page 1 of 6'));
    assert.ok(homeHtml.includes('bradley-awodu-principal-brief.pdf'), 'Overview must expose 1-Page Principal Brief PDF');
    assert.equal(ACTIVE_RFC_COUNT, 7);
    assert.ok(EXECUTABLE_RFC_RULE_COUNT >= 84, `Expected >= 84 executable RFC rules, got ${EXECUTABLE_RFC_RULE_COUNT}`);
    assert.equal(LATEST_RFC_MANIFEST_VERSION, 'v2.46');
    assert.ok(OPENCLIENT_CUSTOM_ELEMENT_COUNT >= 66, `Expected >= 66 Custom Elements, got ${OPENCLIENT_CUSTOM_ELEMENT_COUNT}`);
    assert.ok(POST_MORTEM_COUNT >= 5, `Expected >= 5 post-mortems, got ${POST_MORTEM_COUNT}`);
    assert.equal(GUIDED_TOUR_STEPS.length, 4);
    assert.ok(homeHtml.includes('id="guided-tour-bar"'), 'Overview must render dismissible Guided Walkthrough Quest Bar');
    assert.ok(homeHtml.includes('data-hero-lens="researcher"'), 'Overview hero must render above-the-fold persona lens strip');
    assert.equal(PERSONA_LENS_ORDER.length, 7);
    assert.equal(parsePersonaLens('cto'), 'executive');
    assert.equal(parsePersonaLens('founder-ceo'), 'founder');
    assert.equal(parsePersonaLens('academic-researcher'), 'researcher');
    assert.equal(parsePersonaLens('em-pm'), 'manager');
    for (const id of PERSONA_LENS_ORDER) {
      assert.equal(PERSONA_HERO_LENSES[id].metrics.length, 4, `Persona lens ${id} must provide 4 verified metrics`);
    }
    assert.ok(homeHtml.includes('id="guided-tour-dismiss"'), 'Guided Tour must include 1-click Hide Tour button');
    assert.ok(homeHtml.includes('id="layout-inspector-toggle"'), 'Header must include subtle Inspect Layout trigger');
    assert.ok(homeHtml.includes('id="layout-inspector-drawer"'), 'Shell must include progressive-disclosure layout inspector drawer');
    assert.ok(homeHtml.includes('id="layout-inspector-drawer" class="inspector-drawer" role="dialog" aria-modal="false" aria-label="Layout &amp; Device Dogfooding Inspector" hidden'), 'Layout inspector drawer must stay hidden by default');

    const impactHtml = renderPortfolioHtml('/', 'impact');
    assert.ok(impactHtml.includes('All Sony Streaming (9)'), 'Impact page must show 9 Sony Streaming deliverables');
    assert.ok(impactHtml.includes('Crunchyroll (5)'), 'Impact page must show 5 Crunchyroll deliverables including 0-to-1 Samsung & LG launch');
    assert.ok(impactHtml.includes('Funimation (4)'), 'Impact page must show 4 Funimation deliverables');
    assert.ok(impactHtml.includes('0-to-1 Samsung Tizen &amp; LG webOS Smart TV Apps &amp; Production Launch Leadership'), 'Impact page must include dedicated 0-to-1 Samsung & LG launch deliverable');
    assert.ok(impactHtml.includes('&gt;99% crash-free') && impactHtml.includes('&gt;=95% console-error-free sessions'), 'Impact page must distinguish >99% crash-free from >=95% console-error-free sessions');
    assert.ok(!/95%\s+(?:crash-free|error-free)/i.test(impactHtml), 'Impact page must never conflate >=95% console-error-free sessions with crash-free or generic error-free rates');
    for (const deliv of STREAMING_CAREER_DELIVERABLES) {
      assert.ok(impactHtml.includes(deliv.title.replace(/&/g, '&amp;')), `Expected deliverable: ${deliv.title}`);
    }
    assert.deepEqual(
      PRIOR_CAREER_ROLES.map((r) => r.org),
      ['JPMorgan Chase', 'The Home Depot (Global Custom Commerce / Blinds.com)', 'Care Advisors'],
      'Prior career roles must match verified resume history with zero fabricated entries',
    );
    assert.ok(impactHtml.includes('Global Custom Commerce / Blinds.com'), 'Impact page must highlight GCC / Blinds.com');
    assert.ok(impactHtml.includes('RabbitMQ') && impactHtml.includes('NServiceBus') && impactHtml.includes('MongoDB'), 'Impact page must include GCC C#/ASP.NET, RabbitMQ, NServiceBus, and MongoDB migration scope');
    assert.ok(impactHtml.includes('AmericanBlinds.com') && impactHtml.includes('JustBlinds.com'), 'Impact page must include GCC multi-brand scope');
    assert.ok(impactHtml.includes('Corporate &amp; Investment Bank (CIB)'), 'Impact page must highlight J.P. Morgan CIB scope');
    assert.ok(impactHtml.includes('Django') && impactHtml.includes('pandas') && impactHtml.includes('kdb+') && impactHtml.includes('AGGraph'), 'Impact page must list J.P. Morgan CIB Python/kdb+/React/AGGraph stack');
    assert.ok(impactHtml.includes('attempted to match an external offer to retain'), 'Impact page must include honest retention impact');
    assert.ok(impactHtml.includes('Care Advisors'));
    assert.ok(impactHtml.includes('Multi-OEM Platform Unification'), 'Impact page must embed inline SVG unification diagram');
    assert.ok(!/texas a&m/i.test(impactHtml), 'Portfolio must not contain unverified biographical entries');

    const systemsHtml = renderPortfolioHtml('/', 'systems');
    const systemsText = systemsHtml.replace(/<[^>]+>/g, '');
    for (const sys of PORTFOLIO_SYSTEMS) {
      assert.ok(systemsText.includes(sys.title.replace(/&/g, '&amp;')), `Expected system title: ${sys.title}`);
    }
    assert.ok(systemsHtml.includes('WebGL Bio-Imaging &amp; 2-Bit Genetic Codec Workbench'), 'Systems page must include WebGL Bio-Imaging card');
    assert.ok(systemsHtml.includes('https://build-once-spa-platform.web.app/bio/'), 'WebGL Bio-Imaging card must link to live /bio/ demo');
    assert.ok(systemsHtml.includes('Global Financial PnL &amp; Forecast Time-Series Explorer'), 'Systems page must include Financial PnL Explorer card');
    assert.ok(systemsHtml.includes('https://build-once-spa-platform.web.app/finance/'), 'Financial PnL card must link to live /finance/ demo');
    assert.ok(
      systemsHtml.includes(`OpenClient Component Workbench (${OPENCLIENT_CUSTOM_ELEMENT_COUNT} Web Components)`),
      'Systems page must render dynamic Custom Element count from upstream source',
    );
    assert.ok(systemsHtml.includes('140/140 dual-mode wire'), 'Systems page must reflect 140 Media Composer tests');
    assert.ok(systemsHtml.includes('continuous [0, 1] typing topology'), 'Systems page must reflect accurate continuous [0, 1] typing topology copy');
    assert.ok(systemsHtml.includes('id="guided-tour-bar"'), 'Systems page must render dismissible Guided Walkthrough Quest Bar');
    assert.ok(systemsHtml.includes('Role-Perspective Deep Dive Switcher'), 'Systems page must render Role-Perspective Switcher');
    assert.equal(ROLE_PERSPECTIVES.length, 7);
    assert.deepEqual(
      ROLE_PERSPECTIVES.map((r) => r.tabLabel),
      ['Default', 'Product Designer', 'Staff Engineer', 'EM / PM', 'CTO', 'Founder / CEO', 'Academic / CS Researcher'],
    );
    assert.ok(!/<a class="sys-preview"[\s\S]*?loading="lazy"/.test(systemsHtml), 'System preview card images must use loading="eager"');
    assert.equal(LAYOUT_DEVICE_PRESETS.length, 7);
    assert.deepEqual(SCALE_BREAKPOINT_TICKS, [320, 640, 1024, 1440, 1920]);
    assert.ok(systemsHtml.includes('data-filter="healthcare"'));
    assert.ok(systemsHtml.includes('data-filter="defense"'));
    assert.ok(systemsHtml.includes('Healthcare / HIPAA Multi-Tenant Clinical Portal'));
    assert.ok(systemsHtml.includes('Defense / Sovereign Air-Gapped Enclave'));
    assert.ok(systemsHtml.includes('previews/clinical-portal.jpg'), 'Expected embedded Clinical Portal preview image');
    assert.ok(systemsHtml.includes('previews/defense-fmv.jpg'), 'Expected embedded Defense FMV preview image');
    assert.ok(systemsHtml.includes('id="btn-verify-aws-jwks"'), 'Expected Live ES256 JWKS verification trigger');
    assert.ok(systemsHtml.includes('90-Second Executive Walkthrough'), 'Systems page must render interactive 90-second walkthrough');
    assert.ok(systemsHtml.includes('From Executable RFCs to Cloud-Agnostic Edge Delivery'), 'Systems page must embed inline SVG ecosystem diagram');
    assert.ok(systemsHtml.includes('https://build-once-spa-platform.web.app/'));
    assert.ok(systemsHtml.includes('https://build-once-spa-platform.web.app/defense/'));

    const toolingHtml = renderPortfolioHtml('/', 'tooling');
    assert.ok(toolingHtml.includes('Role-Perspective Deep Dive Switcher'), 'Tooling page must render Role-Perspective Switcher');
    for (const tool of SELF_TOOLING_STACK) {
      assert.ok(toolingHtml.includes(tool.pkg), `Expected tooling package: ${tool.pkg}`);
      assert.ok(toolingHtml.includes(tool.valueLabel.replace(/&/g, '&amp;')), `Expected value label for ${tool.pkg}`);
      assert.ok(toolingHtml.includes(`href="${tool.repoUrl}"`), `Expected GitHub source link for ${tool.pkg}`);
    }
    assert.equal(BUILD_ONCE_ROI_ROWS.length, 7);
    assert.ok(toolingHtml.includes('Deterministic 5-State Delivery FSM'), 'Expected Row 7 Deterministic 5-State Delivery FSM on Tooling page');
    for (const row of BUILD_ONCE_ROI_ROWS) {
      assert.ok(row.deliveredBy.length >= 1, `Expected package attribution on ROI row: ${row.problem}`);
      for (const ref of row.deliveredBy) {
        assert.ok(toolingHtml.includes(`href="${ref.githubUrl}"`), `Expected GitHub link for ${ref.name} on Tooling page`);
      }
    }

    const packagesHtml = renderPortfolioHtml('/', 'packages');
    const allPackages = [...BUILD_ONCE_PACKAGES, ...OPENCLIENT_PACKAGES];
    assert.equal(allPackages.length, TOTAL_PUBLISHED_PACKAGES);
    assert.equal(TOTAL_PUBLISHED_PACKAGES, 24);
    assert.ok(allPackages.some((p) => p.name === '@build-once-spa/agentic'), 'Packages must include dynamically discovered @build-once-spa/agentic');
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
      assert.ok(html.includes('class="glossary-panel" data-glossary-skip="true"'), `Expected glossary panel with data-glossary-skip on ${page.id}`);
      assert.ok(html.includes('class="perspective-disclosure" id="role-perspectives" data-glossary-skip="true"'), `Expected top collapsed 6-Role Deep Dive disclosure on ${page.id}`);
      assert.ok(!/<details[^>]*id="role-perspectives"[^>]*\bopen\b/.test(html), `6-Role Deep Dive must be collapsed by default on ${page.id}`);
    }
    assert.equal(Object.keys(PORTFOLIO_GLOSSARY_DICTIONARY).length, PORTFOLIO_GLOSSARY_TERMS.length);
    assert.ok(homeHtml.includes('id="inspector-strict-reason"'), 'Layout inspector must render plain-language strict-binding reason');
    assert.ok(homeHtml.includes('id="inspector-scale-range"') && homeHtml.includes('disabled aria-disabled="true"'), 'Layout inspector controls must be inert by default when Auto: ON');
  });

  it('[SPEC-BIZ-001] should emit a host-neutral dist/ bundle (no hardcoded .nojekyll) with runtime bootstrap and version.json', async () => {
    const distDir = path.join(REPO_ROOT, 'dist');
    const indexHtml = await fs.readFile(path.join(distDir, 'index.html'), 'utf8');
    const hashed = /assets\/portfolio\.([A-Za-z0-9_-]{8})\.js/.exec(indexHtml);

    assert.ok(hashed?.[0], 'Expected content-hashed assets/portfolio.<hash>.js in dist/index.html');
    assert.ok(indexHtml.includes('__BUILD_ONCE_RESOLVE_ASSET__'), 'Expected build-once runtime bootstrap');

    await fs.access(path.join(distDir, hashed[0]));
    await fs.access(path.join(distDir, 'bradley-awodu-principal-brief.pdf'));
    await fs.access(path.join(distDir, 'og-preview.jpg'));
    assert.ok(indexHtml.includes('property="og:image" content="https://bradleyawodu.com/og-preview.jpg"'), 'Expected absolute HTTPS og:image for LinkedIn preview');
    assert.ok(indexHtml.includes('property="og:image:width" content="1200"'), 'Expected 1200px og:image:width');
    assert.ok(indexHtml.includes('property="og:image:height" content="630"'), 'Expected 630px og:image:height');
    assert.ok(
      indexHtml.includes('<style id="portfolio-critical-css">'),
      'dist/index.html must inline render-blocking critical CSS in <head> to prevent FOUC',
    );
    const headEndIdx = indexHtml.indexOf('</head>');
    const criticalIdx = indexHtml.indexOf('<style id="portfolio-critical-css">');
    assert.ok(criticalIdx > -1 && criticalIdx < headEndIdx, 'Critical CSS must be placed inside <head>');
    assert.ok(indexHtml.includes('#0b0c10') && indexHtml.includes('#fafafa'), 'Critical CSS must declare dark and light canvas backgrounds');
    assert.ok(!indexHtml.includes('Loading Bradley Awodu...'), 'Must replace raw unstyled boot text with styled boot shell');
    await assert.rejects(() => fs.access(path.join(distDir, '.nojekyll')), 'Raw build must stay platform-agnostic (no .nojekyll)');

    const version = JSON.parse(await fs.readFile(path.join(distDir, 'version.json'), 'utf8')) as {
      appName?: string;
    };
    assert.equal(version.appName, 'bradley-awodu-portfolio');
  });

  it('should bind every blocking RFC-005 spec/product-spec.json invariant 1:1 to an active test assertion', async () => {
    const raw = await fs.readFile(path.join(REPO_ROOT, 'spec', 'product-spec.json'), 'utf8');
    const spec = JSON.parse(raw) as ProductSpecFile;

    assert.equal(spec.schemaVersion, '1.0');
    assert.ok(spec.invariants.length >= 5 && spec.invariants.length <= 15);

    const seenIds = new Set<string>();
    for (const inv of spec.invariants) {
      assert.match(inv.id, /^SPEC-(VIS|LAY|INT|BIZ|PERF)-/);
      assert.ok(!seenIds.has(inv.id), `Duplicate invariant id ${inv.id}`);
      seenIds.add(inv.id);

      if (inv.blocking !== false) {
        assert.ok(inv.verification?.testFile, `Blocking invariant ${inv.id} must declare verification.testFile`);
        const testSrc = await fs.readFile(path.join(REPO_ROOT, inv.verification.testFile), 'utf8');
        const expectedTag = `[${inv.verification.testTag ?? inv.id}]`;
        assert.ok(
          testSrc.includes(expectedTag),
          `Expected ${expectedTag} assertion inside ${inv.verification.testFile}`,
        );
      }
    }
  });

  it('should hydrate live upstream RFC manifest and npm scope counts with TTL caching', async () => {
    const store = new Map<string, string>();
    const fakeStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, v); },
    };
    let fetchCalls = 0;
    const fakeFetch = (async (input: string | URL | Request) => {
      fetchCalls += 1;
      const url = String(input);
      if (url.includes('rfc-manifest.json')) {
        return new Response(
          JSON.stringify({
            version: 'v2.30',
            rules: [{ rfc: 'RFC-001' }, { rfc: 'RFC-004' }, { rfc: 'RFC-007' }],
          }),
          { status: 200 },
        );
      }
      if (url.includes('build-once-spa')) {
        return new Response(
          JSON.stringify({
            objects: [
              { package: { name: '@build-once-spa/agentic', version: '0.14.1', description: 'Agentic CLI' } },
              { package: { name: '@build-once-spa/governance', version: '0.17.0', description: 'Governance CLI' } },
              {
                package: {
                  name: '@build-once-spa/azure-hosting',
                  version: '0.1.0',
                  description: 'Keyless Azure Static Web Apps hosting adapter.',
                },
              },
            ],
          }),
          { status: 200 },
        );
      }
      return new Response(
        JSON.stringify({ objects: [{ package: { name: '@openwebclient/ui-kit', version: '0.1.99' } }] }),
        { status: 200 },
      );
    }) as typeof fetch;

    const first = await fetchLiveEcosystemSnapshot({ fetchFn: fakeFetch, storage: fakeStorage, nowMs: () => 1000 });
    assert.ok(first);
    assert.equal(first.activeRfcCount, 3);
    assert.equal(first.executableRuleCount, 3);
    assert.equal(first.latestManifestVersion, 'v2.30');
    assert.equal(first.buildOncePackageCount, 3);
    assert.equal(first.openclientPackageCount, 2);
    assert.equal(first.totalPublishedPackages, 5);
    assert.equal(first.packageVersions?.['@build-once-spa/governance'], '0.17.0');
    assert.equal(first.packageVersions?.['@openwebclient/ui-kit'], '0.1.99');
    assert.ok(first.discoveredPackages?.some((p) => p.name === '@build-once-spa/azure-hosting' && p.version === '0.1.0'));
    assert.equal(fetchCalls, 3);

    const cached = await fetchLiveEcosystemSnapshot({ fetchFn: fakeFetch, storage: fakeStorage, nowMs: () => 2000 });
    assert.deepEqual(cached, first);
    assert.equal(fetchCalls, 3);

    const partialSnap = await fetchLiveEcosystemSnapshot({
      fetchFn: (async (input: string | URL | Request) => {
        if (String(input).includes('rfc-manifest.json')) {
          return new Response(JSON.stringify({ rules: [{ rfc: 'RFC-001' }] }), { status: 200 });
        }
        return new Response('npm temporarily unavailable', { status: 503 });
      }) as typeof fetch,
      storage: null,
      nowMs: () => 5000,
    });
    assert.ok(partialSnap);
    assert.equal(partialSnap.latestManifestVersion, LATEST_RFC_MANIFEST_VERSION);
    assert.equal(partialSnap.packageVersions, undefined);
    assert.equal(partialSnap.totalPublishedPackages, undefined);
  });

  it('should expose reactive single-source ecosystemStore via selectors and propagate updates with graceful fallbacks', () => {
    const store = createEcosystemStore();
    assert.equal(selectTotalPublishedPackages(store.getState()), TOTAL_PUBLISHED_PACKAGES);
    assert.equal(selectEcosystemStats(store.getState()).isLiveHydrated, false);
    assert.equal(selectReleaseManifestLoaded(store.getState()), false);
    assert.equal(selectReleaseProvenanceLabel(store.getState()), 'loading version.json...');

    // Partial/truncated upstream payload must never regress build-time package totals or versions
    store.hydrate({
      activeRfcCount: 0,
      executableRuleCount: 0,
      latestManifestVersion: '',
      totalPublishedPackages: 4,
    });
    assert.equal(selectTotalPublishedPackages(store.getState()), TOTAL_PUBLISHED_PACKAGES);
    assert.equal(selectEcosystemStats(store.getState()).executableRuleCount, EXECUTABLE_RFC_RULE_COUNT);
    assert.equal(selectEcosystemStats(store.getState()).latestManifestVersion, LATEST_RFC_MANIFEST_VERSION);
    assert.equal(
      selectPackageVersion(store.getState(), '@build-once-spa/governance'),
      getPublishedPackageVersion('@build-once-spa/governance'),
    );

    let notifications = 0;
    const unsubscribe = store.subscribe(() => {
      notifications += 1;
    });

    store.hydrate({
      activeRfcCount: 8,
      executableRuleCount: 92,
      latestManifestVersion: 'v2.99',
      buildOncePackageCount: 10,
      openclientPackageCount: 16,
      totalPublishedPackages: 26,
      packageVersions: {
        '@build-once-spa/governance': '0.99.0',
        '@openwebclient/ui-kit': '0.9.0',
      },
      discoveredPackages: [
        {
          name: '@build-once-spa/azure-hosting',
          version: '0.1.0',
          description: 'Keyless Azure Static Web Apps hosting adapter.',
          npmUrl: 'https://www.npmjs.com/package/@build-once-spa/azure-hosting',
          githubUrl: 'https://github.com/build-once-spa/Build-Once-SPA-Platform',
        },
      ],
    });
    assert.equal(notifications, 1);
    assert.equal(selectEcosystemStats(store.getState()).isLiveHydrated, true);
    assert.equal(selectPackageVersion(store.getState(), '@build-once-spa/governance'), '0.99.0');
    assert.ok(
      selectPublishedPackages(store.getState(), 'build-once').some(
        (p) => p.name === '@build-once-spa/azure-hosting' && p.version === '0.1.0',
      ),
      'Selector must expose newly discovered live npm packages',
    );
    assert.equal(
      selectSelfToolingStack(store.getState()).find((t) => t.pkg === '@openwebclient/ui-kit')?.version,
      '0.9.0',
    );

    store.setReleaseManifest({ commitSha: 'abcdef1234567890', releaseId: 'sha-abcdef12' });
    assert.equal(notifications, 2);
    assert.equal(selectReleaseManifestLoaded(store.getState()), true);
    assert.equal(selectReleaseProvenanceLabel(store.getState()), 'abcdef12 · sha-abcdef12');

    unsubscribe();
    store.setReleaseManifest(null);
    assert.equal(notifications, 2);
    assert.equal(selectReleaseProvenanceLabel(store.getState()), 'immutable build-once bundle');

    try {
      portfolioEcosystemStore.hydrate({
        activeRfcCount: 7,
        executableRuleCount: 90,
        latestManifestVersion: 'v2.50',
        totalPublishedPackages: 25,
        packageVersions: { '@build-once-spa/governance': '0.88.0' },
        discoveredPackages: [
          {
            name: '@build-once-spa/azure-hosting',
            version: '0.1.0',
            description: 'Keyless Azure Static Web Apps hosting adapter.',
            npmUrl: 'https://www.npmjs.com/package/@build-once-spa/azure-hosting',
            githubUrl: 'https://github.com/build-once-spa/Build-Once-SPA-Platform',
          },
        ],
      });
      portfolioEcosystemStore.setReleaseManifest({ commitSha: 'deadbeef00', releaseId: 'sha-deadbeef' });

      const toolingHtml = renderPortfolioHtml('/', 'tooling');
      const packagesHtml = renderPortfolioHtml('/', 'packages');
      assert.ok(toolingHtml.includes('deadbeef · sha-deadbeef'), 'Provenance drawer must render store release label');
      assert.ok(toolingHtml.includes('data-live-pkg-ver="@build-once-spa/governance">0.88.0</span>'), 'Tooling card must reflect store package version');
      assert.ok(packagesHtml.includes('All <span data-live-stat="npm-total">25</span> Published npm Packages.'), 'Packages heading must reflect store package total');
      assert.ok(packagesHtml.includes('<span data-live-stat="npm-total">25</span> Packages'), 'Nav must reflect store package total');
      assert.ok(packagesHtml.includes('data-live-pkg-ver="@build-once-spa/governance">0.88.0</span>'), 'Packages grid must reflect store package version');
      assert.ok(packagesHtml.includes('data-live-pkg-card="@build-once-spa/azure-hosting"'), 'Packages grid must render dynamically discovered npm packages');
    } finally {
      portfolioEcosystemStore.reset();
    }
  });

  it('should guard against stale RFC pins, flex-gap double spaces, mid-scope package wrapping, and kicker glossary clutter', async () => {
    const srcFiles = [
      'src/data/ecosystemStats.ts',
      'src/services/liveEcosystemClient.ts',
      'src/services/ecosystemStore.ts',
      'scripts/generate-principal-brief.ts',
    ];
    for (const relPath of srcFiles) {
      const content = await fs.readFile(path.join(REPO_ROOT, relPath), 'utf8');
      assert.ok(!/v2\.(?:38|41)\b/.test(content), `Found stale RFC version literal in ${relPath}`);
    }

    const pdfBytes = await fs.readFile(path.join(REPO_ROOT, 'public', 'bradley-awodu-principal-brief.pdf'));
    assert.ok(pdfBytes.subarray(0, 5).toString('ascii') === '%PDF-', 'Principal brief must be a valid PDF');
    assert.ok(pdfBytes.length > 50_000, 'Principal brief PDF must be non-empty');

    const homeHtml = renderPortfolioHtml('/', 'home');
    assert.ok(
      homeHtml.includes('<span><span data-live-stat="npm-total">'),
      'Overview CTA and nav must wrap dynamic package count inside <span> to avoid flex-gap double spacing',
    );
    assert.ok(
      !homeHtml.includes('class="btn" href="/packages" data-route-id="packages"><span data-live-stat="npm-total">'),
      'Overview package CTA must not leave <span data-live-stat> as a direct flex child next to bare text',
    );

    const packagesHtml = renderPortfolioHtml('/', 'packages');
    const toolingHtml = renderPortfolioHtml('/', 'tooling');
    assert.ok(packagesHtml.includes('@build-once-spa/<wbr>governance'), 'Scoped packages must expose /<wbr> break hints');
    assert.ok(toolingHtml.includes('@build-once-spa/<wbr>governance'), 'Tooling cards must expose /<wbr> break hints');
    const pkgValueMatches = [...packagesHtml.matchAll(/<span class="pkg-value"([^>]*)>/g)];
    assert.ok(pkgValueMatches.length === TOTAL_PUBLISHED_PACKAGES, 'Expected one .pkg-value kicker per package card');
    assert.ok(
      pkgValueMatches.every((m) => (m[1] ?? '').includes('data-glossary-skip="true"')),
      'All uppercase .pkg-value kickers must opt out of glossary annotation',
    );
  });

  it('should fail soft without throwing when upstream manifest persistently returns 503', async () => {
    let fetchCalls = 0;
    let writes = 0;
    const fakeFetch = (async () => {
      fetchCalls += 1;
      return new Response('service unavailable', { status: 503 });
    }) as typeof fetch;
    const fakeStorage = {
      getItem: () => null,
      setItem: () => {
        writes += 1;
      },
    };

    const snapshot = await fetchLiveEcosystemSnapshot({
      fetchFn: fakeFetch,
      storage: fakeStorage,
      nowMs: () => 1000,
    });

    assert.equal(snapshot, null);
    assert.equal(fetchCalls, 3);
    assert.equal(writes, 0);
  });

  it('should fail soft when the upstream manifest request rejects with a network error', async () => {
    let fetchCalls = 0;
    const fakeFetch = (async (input: string | URL | Request) => {
      fetchCalls += 1;
      const url = String(input);
      if (url.includes('rfc-manifest.json')) throw new TypeError('network down');
      return new Response(JSON.stringify({ objects: [] }), { status: 200 });
    }) as typeof fetch;

    const snapshot = await fetchLiveEcosystemSnapshot({
      fetchFn: fakeFetch,
      storage: null,
      nowMs: () => 1000,
    });

    assert.equal(snapshot, null);
    assert.equal(fetchCalls, 3);
  });

  it('[SPEC-LAY-001] should deterministically resolve every Display Matrix row, height clamp, strictBinding flag toggle, query override, and 0..1 continuous scale', () => {
    const desktopCtx = { clientClass: 'desktop', inputMode: 'pointer' } as const;
    const tvCtx = { clientClass: 'tv', inputMode: 'dpad' } as const;
    const consoleCtx = { clientClass: 'console', inputMode: 'dpad' } as const;

    assert.equal(Object.keys(DISPLAY_LAYOUT_MATRIX).length, 6);

    const tv10ft = resolveDisplayLayout(tvCtx, { width: 1920, height: 1080 });
    assert.equal(tv10ft.mode, 'tv-10ft');
    assert.equal(tv10ft.navChrome, 'collapsed-rail');
    assert.equal(tv10ft.gridColumns, 4);
    assert.equal(tv10ft.minHitTargetPx, 48);
    assert.equal(tv10ft.strictBinding, true);
    assert.equal(tv10ft.isOverridden, false);

    const tvCompact = resolveDisplayLayout(consoleCtx, { width: 960, height: 540 });
    assert.equal(tvCompact.mode, 'tv-compact');
    assert.equal(tvCompact.gridColumns, 3);
    assert.equal(tvCompact.minHitTargetPx, 48);

    const mobile = resolveDisplayLayout(desktopCtx, { width: 390, height: 844 });
    assert.equal(mobile.mode, 'mobile-compact');
    assert.equal(mobile.navChrome, 'bottom-bar');
    assert.equal(mobile.gridColumns, 1);
    assert.equal(mobile.density, 'compact');
    assert.equal(mobile.diagramMode, 'stacked');

    const tablet = resolveDisplayLayout(desktopCtx, { width: 768, height: 1024 });
    assert.equal(tablet.mode, 'tablet-split');
    assert.equal(tablet.navChrome, 'top-bar-drawer');
    assert.equal(tablet.gridColumns, 2);
    assert.equal(tablet.diagramMode, 'horizontal');

    const stdDesktop = resolveDisplayLayout(desktopCtx, { width: 1280, height: 720 });
    assert.equal(stdDesktop.mode, 'desktop-standard');
    assert.equal(stdDesktop.navChrome, 'top-bar');
    assert.equal(stdDesktop.gridColumns, 3);
    assert.equal(stdDesktop.heroDensity, 'standard');

    const wideDesktop = resolveDisplayLayout(desktopCtx, { width: 1440, height: 900 });
    assert.equal(wideDesktop.mode, 'desktop-wide');
    assert.equal(wideDesktop.gridColumns, 4);
    assert.equal(wideDesktop.density, 'spacious');

    const shortLandscape = resolveDisplayLayout(desktopCtx, { width: 1280, height: 480 });
    assert.equal(shortLandscape.heroDensity, 'compact');

    const backToDesktop = resolveDisplayLayout(desktopCtx, { width: 1280, height: 720 });
    assert.equal(backToDesktop.mode, 'desktop-standard');
    assert.equal(backToDesktop.navChrome, 'top-bar');

    const strictLocked = resolveDisplayLayout(desktopCtx, { width: 1280, height: 720 }, {
      strictBinding: true,
      overrideMode: 'mobile-compact',
      querySearch: '?layout=tablet-split',
    });
    assert.equal(strictLocked.mode, 'desktop-standard');
    assert.equal(strictLocked.strictBinding, true);
    assert.equal(strictLocked.isOverridden, false);
    assert.equal(strictLocked.overrideSource, 'none');

    const apiOverridden = resolveDisplayLayout(desktopCtx, { width: 1280, height: 720 }, 'mobile-compact');
    assert.equal(apiOverridden.mode, 'mobile-compact');
    assert.equal(apiOverridden.navChrome, 'bottom-bar');
    assert.equal(apiOverridden.strictBinding, false);
    assert.equal(apiOverridden.isOverridden, true);
    assert.equal(apiOverridden.overrideSource, 'api');

    const queryOverridden = resolveDisplayLayout(desktopCtx, { width: 1280, height: 720 }, {
      querySearch: '?layout=mobile-compact',
    });
    assert.equal(queryOverridden.mode, 'mobile-compact');
    assert.equal(queryOverridden.strictBinding, false);
    assert.equal(queryOverridden.isOverridden, true);
    assert.equal(queryOverridden.overrideSource, 'query');

    const apiBeatsQuery = resolveDisplayLayout(desktopCtx, { width: 1280, height: 720 }, {
      strictBinding: false,
      overrideMode: 'tablet-split',
      querySearch: '?layout=mobile-compact',
    });
    assert.equal(apiBeatsQuery.mode, 'tablet-split');
    assert.equal(apiBeatsQuery.overrideSource, 'api');

    const queryAutoReset = resolveDisplayLayout(desktopCtx, { width: 1280, height: 720 }, {
      querySearch: '?layout=auto',
    });
    assert.equal(queryAutoReset.mode, 'desktop-standard');
    assert.equal(queryAutoReset.strictBinding, true);
    assert.equal(queryAutoReset.isOverridden, false);

    assert.equal(scaleToContainerWidth(0), 320);
    assert.equal(scaleToContainerWidth(0.5), 1120);
    assert.equal(scaleToContainerWidth(1), 1920);
    assert.equal(containerWidthToScale(320), 0);
    assert.equal(containerWidthToScale(1120), 0.5);
    assert.equal(containerWidthToScale(1920), 1);

    const steps = sampleContinuousScaleSteps(9);
    assert.equal(steps.length, 9);
    assert.equal(steps[0], 0);
    assert.equal(steps[8], 1);

    const parsedScale = parseLayoutQueryFlags('?strictLayout=false&layoutScale=0.15');
    assert.equal(parsedScale.strictBinding, false);
    assert.equal(parsedScale.overrideScale, 0.15);

    const scaleOverridden = resolveDisplayLayout(desktopCtx, { width: 1280, height: 720 }, {
      querySearch: '?layoutScale=0.15',
    });
    assert.equal(scaleOverridden.width, 560);
    assert.equal(scaleOverridden.mode, 'mobile-compact');
    assert.equal(scaleOverridden.isOverridden, true);
    assert.equal(scaleOverridden.overrideSource, 'query');

    const dimOverridden = resolveDisplayLayout(
      { clientClass: 'mobile', inputMode: 'touch' },
      { width: 1280, height: 720 },
      { strictBinding: false, overrideDimensions: { width: 667, height: 375 } },
    );
    assert.equal(dimOverridden.width, 667);
    assert.equal(dimOverridden.height, 375);
    assert.equal(dimOverridden.mode, 'tablet-split');
    assert.equal(dimOverridden.heroDensity, 'compact');
    assert.equal(dimOverridden.isOverridden, true);
    assert.equal(dimOverridden.overrideSource, 'api');
  });
});
