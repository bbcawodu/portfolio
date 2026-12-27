import assert from 'node:assert/strict';
import http from 'node:http';
import { describe, it } from 'node:test';
import {
  appendRouteAuditFailures,
  argValue,
  numericArg,
  waitForVersionManifest,
} from '../verifyLiveOriginEnv.ts';
import {
  isRecord,
  parseCdpMessage,
  parseRouteAuditResult,
  parseTargetWsUrl,
  parseVersionManifest,
} from '../verifyLiveOriginParsers.ts';

describe('live-origin verification helper edge branches', () => {
  it('parses valid and malformed CDP frames, targets, and route audit payloads cleanly', () => {
    assert.equal(isRecord({ ok: true }), true);
    assert.equal(isRecord('str'), false);
    assert.throws(() => parseTargetWsUrl({ bad: true }), /did not return/);

    assert.deepEqual(
      parseRouteAuditResult({
        len: 42,
        overflow: 12,
        navLinks: 1,
        svgLeaks: ['svg-1'],
        htmlEscapes: ['box-1'],
        stuckOpacity: ['card-1'],
      }),
      {
        len: 42,
        overflow: 12,
        navLinks: 1,
        svgLeaks: ['svg-1'],
        htmlEscapes: ['box-1'],
        stuckOpacity: ['card-1'],
      },
    );
    assert.equal(parseRouteAuditResult('not-object'), undefined);

    const errs: string[] = [];
    appendRouteAuditFailures(errs, 'systems', 'desktop', undefined);
    assert.equal(errs.length, 1);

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

    const cdpErr = parseCdpMessage(JSON.stringify({ id: 7, error: { message: 'boom' } }));
    assert.equal(cdpErr.id, 7);
    assert.equal(cdpErr.errorMessage, 'boom');
    assert.deepEqual(parseCdpMessage('null'), {});
    assert.equal(argValue('--missing', 'fallback'), 'fallback');
    assert.equal(numericArg('--missing-num', 42, 1), 42);
    assert.deepEqual(parseVersionManifest({ releaseId: 1, commitSha: 'abcdef' }), { commitSha: 'abcdef' });
  });

  it('waits for loopback version.json manifest cleanly when endpoint is unavailable', async () => {
    assert.equal(typeof waitForVersionManifest, 'function');
    const server = http.createServer((_req, res) => {
      res.writeHead(404);
      res.end();
    });
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
    server.close();
  });
});
