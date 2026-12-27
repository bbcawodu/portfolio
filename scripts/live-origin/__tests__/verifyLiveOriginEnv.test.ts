import assert from 'node:assert/strict';
import http from 'node:http';
import { describe, it } from 'node:test';

import {
  appendRouteAuditFailures,
  argValue,
  numericArg,
  waitForVersionManifest,
} from '../verifyLiveOriginEnv.ts';

describe('verifyLiveOriginEnv', () => {
  it('parses CLI defaults and records desktop/mobile containment failures', () => {
    assert.equal(argValue('--missing-cli-flag', 'fallback'), 'fallback');
    assert.equal(numericArg('--missing-num-flag', 5, 1), 5);
    assert.equal(argValue('--missing', 'fallback'), 'fallback');
    assert.equal(numericArg('--missing-num', 42, 1), 42);

    const errs: string[] = [];
    appendRouteAuditFailures(errs, 'systems', 'desktop', undefined);
    assert.equal(errs.length, 1);

    const desktopFailures: string[] = [];
    appendRouteAuditFailures(desktopFailures, 'systems', 'desktop', {
      len: 50,
      overflow: 4,
      navLinks: 6,
      svgLeaks: ['text overflow'],
      htmlEscapes: [],
      stuckOpacity: [],
    });
    assert.equal(desktopFailures.length, 3);

    const mobileFailures: string[] = [];
    appendRouteAuditFailures(mobileFailures, 'systems', 'mobile', {
      len: 500,
      overflow: 2,
      navLinks: 6,
      svgLeaks: [],
      htmlEscapes: ['card escaped'],
      stuckOpacity: ['hero stuck'],
    });
    assert.equal(mobileFailures.length, 3);

    const errs2: string[] = [];
    appendRouteAuditFailures(errs2, 'impact', 'desktop', {
      len: 10,
      overflow: 5,
      navLinks: 1,
      svgLeaks: ['s1'],
      htmlEscapes: ['h1'],
      stuckOpacity: ['o1'],
    });
    assert.equal(errs2.length, 5);
    assert.equal(errs2.some((e) => e.includes('overflow')), true);
    assert.equal(errs2.some((e) => e.includes('SVG leaks')), true);
  });

  it('exposes waitForVersionManifest for loopback origin checks', async () => {
    assert.equal(typeof waitForVersionManifest, 'function');
    const server = http.createServer((_req, res) => {
      res.writeHead(404);
      res.end();
    });
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
    server.close();
  });
});
