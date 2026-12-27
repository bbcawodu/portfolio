import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(TEST_DIR, '..', '..');
const INDEX_HTML_PATH = path.join(REPO_ROOT, 'index.html');
const DIST_HTML_PATH = path.join(REPO_ROOT, 'dist', 'index.html');

function extractCriticalCss(html: string): string {
  const match = html.match(/<style\s+id=["']portfolio-critical-css["'][^>]*>([\s\S]*?)<\/style>/i);
  assert.ok(match && match[1], 'Expected #portfolio-critical-css style block in HTML');
  return match[1];
}

function extractBootRule(css: string): string {
  const match = css.match(/\.portfolio-boot\s*\{([^}]*)\}/);
  assert.ok(match && match[1], 'Expected .portfolio-boot rule in #portfolio-critical-css');
  return match[1];
}

function toMs(rawValue: string, unit: string): number {
  const num = Number.parseFloat(rawValue);
  return unit.toLowerCase() === 's' ? num * 1000 : num;
}

function parseAnimationDelayMs(ruleBody: string): number {
  const explicitDelay = ruleBody.match(/animation-delay:\s*([0-9]*\.?[0-9]+)(ms|s)/i);
  if (explicitDelay && explicitDelay[1] && explicitDelay[2]) {
    return toMs(explicitDelay[1], explicitDelay[2]);
  }
  const shorthand = ruleBody.match(/animation:\s*([^;]+)/i);
  assert.ok(
    shorthand && shorthand[1],
    `Expected delayed animation in .portfolio-boot rule (0ms flash detected): ${ruleBody.trim()}`,
  );
  const times = Array.from(shorthand[1].matchAll(/(?:^|\s)([0-9]*\.?[0-9]+)(ms|s)(?=$|\s|;)/gi));
  assert.ok(
    times.length >= 2 && times[1]?.[1] && times[1]?.[2],
    `Expected animation-delay >= 150ms in .portfolio-boot rule: ${ruleBody.trim()}`,
  );
  return toMs(times[1][1], times[1][2]);
}

/**
 * Pure regression check validating zero-flash delayed boot shell invariants against an HTML string.
 */
export function assertZeroFlashBootHtml(html: string): void {
  assert.equal(
    /Loading\.{3}|Loading\u2026/i.test(html),
    false,
    'HTML must not contain raw Loading... text flashes',
  );
  assert.match(html, /class=["']portfolio-boot["']/);
  assert.match(html, /<span class=["']portfolio-boot-mark["'] aria-hidden=["']true["']>BA<\/span>/);

  const css = extractCriticalCss(html);
  const bootRule = extractBootRule(css);

  assert.match(bootRule, /opacity:\s*0\b/, 'Expected .portfolio-boot to start hidden at opacity: 0');
  assert.match(css, /@keyframes\s+portfolioBootReveal\s*\{/);

  const delayMs = parseAnimationDelayMs(bootRule);
  assert.ok(delayMs >= 150, `Expected .portfolio-boot animation-delay >= 150ms, got ${delayMs}ms`);

  const reducedMotionMatch = css.match(
    /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{([\s\S]*?\})\s*\}/,
  );
  assert.ok(
    reducedMotionMatch && reducedMotionMatch[1],
    'Expected @media (prefers-reduced-motion: reduce) block in #portfolio-critical-css',
  );
  assert.match(reducedMotionMatch[1], /\.portfolio-boot\s*\{/);
  assert.match(reducedMotionMatch[1], /animation-duration:\s*0?\.01ms/);
  const reducedDelayMs = parseAnimationDelayMs(reducedMotionMatch[1]);
  assert.ok(
    reducedDelayMs >= 150,
    `Expected reduced-motion .portfolio-boot animation-delay >= 150ms, got ${reducedDelayMs}ms`,
  );

  assert.match(css, /color-scheme:\s*dark/);
  assert.match(css, /background:\s*#0b0c10/);
  assert.match(css, /html\[data-theme=['"]?light['"]?\]/);
  assert.match(css, /color-scheme:\s*light/);
  assert.match(css, /background:\s*#fafafa/);
  assert.match(css, /\.portfolio-boot-mark\s*\{/);
  assert.match(css, /html\[data-theme=['"]?light['"]?\]\s+\.portfolio-boot-mark\s*\{/);
}

describe('portfolio zero-flash delayed boot shell regression (#421)', () => {
  it('passes assertZeroFlashBootHtml on fixed index.html and enforces 180ms reveal', () => {
    const html = readFileSync(INDEX_HTML_PATH, 'utf8');
    assertZeroFlashBootHtml(html);

    const css = extractCriticalCss(html);
    const bootRule = extractBootRule(css);
    assert.match(bootRule, /animation:\s*portfolioBootReveal\s+160ms\s+ease\s+180ms\s+forwards/);
    assert.equal(parseAnimationDelayMs(bootRule), 180);
    assert.match(html, /setAttribute\('data-theme',\s*saved\)/);
  });

  it('rejects 0ms un-delayed .portfolio-boot markup and raw Loading... text flashes', () => {
    const zeroDelayBootHtml = `<!doctype html>
<html>
  <head>
    <style id="portfolio-critical-css">
      html, body { background: #0b0c10; color-scheme: dark; }
      html[data-theme='light'], html[data-theme='light'] body { background: #fafafa; color-scheme: light; }
      .portfolio-boot { min-height: 100dvh; display: grid; place-items: center; }
      .portfolio-boot-mark { width: 44px; height: 44px; }
      html[data-theme='light'] .portfolio-boot-mark { background: #ffffff; }
    </style>
  </head>
  <body>
    <div id="app">
      <div class="portfolio-boot"><span class="portfolio-boot-mark" aria-hidden="true">BA</span></div>
    </div>
  </body>
</html>`;

    assert.throws(
      () => assertZeroFlashBootHtml(zeroDelayBootHtml),
      /opacity:\s*0|delayed animation|0ms flash/i,
    );

    const loadingTextHtml = zeroDelayBootHtml.replace(
      '<span class="portfolio-boot-mark" aria-hidden="true">BA</span>',
      'Loading...',
    );
    assert.throws(() => assertZeroFlashBootHtml(loadingTextHtml), /Loading\.\.\./);
  });

  it('keeps built dist/index.html valid without raw .ts modulepreload links when built', () => {
    if (!existsSync(DIST_HTML_PATH)) return;
    const distHtml = readFileSync(DIST_HTML_PATH, 'utf8');

    assert.equal(/\.ts["']/.test(distHtml), false, 'dist/index.html must not reference uncompiled .ts files');
    assertZeroFlashBootHtml(distHtml);
  });
});
