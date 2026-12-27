import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  isRecord,
  parseCdpMessage,
  parseRouteAuditResult,
  parseTargetWsUrl,
  parseVersionManifest,
} from '../verifyLiveOriginParsers.ts';

describe('verifyLiveOriginParsers', () => {
  it('parses version manifests, CDP WebSocket targets, route audits, and CDP event frames cleanly', () => {
    assert.equal(isRecord({ a: 1 }), true);
    assert.equal(isRecord([]), false);
    assert.equal(isRecord(null), false);
    assert.equal(isRecord('str'), false);

    assert.deepEqual(parseVersionManifest({ releaseId: 'r1', commitSha: 'abc123' }), {
      releaseId: 'r1',
      commitSha: 'abc123',
    });
    assert.deepEqual(parseVersionManifest({ releaseId: 1, commitSha: 'abcdef' }), { commitSha: 'abcdef' });
    assert.deepEqual(parseVersionManifest('bad'), {});

    assert.equal(parseTargetWsUrl({ webSocketDebuggerUrl: 'ws://127.0.0.1:9222/x' }), 'ws://127.0.0.1:9222/x');
    assert.throws(() => parseTargetWsUrl({}));
    assert.throws(() => parseTargetWsUrl({ bad: true }), /did not return/);

    assert.deepEqual(parseRouteAuditResult({ len: 500, overflow: 0, navLinks: 6, svgLeaks: [] }), {
      len: 500,
      overflow: 0,
      navLinks: 6,
      svgLeaks: [],
      htmlEscapes: [],
      stuckOpacity: [],
    });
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
    assert.equal(parseRouteAuditResult(null), undefined);
    assert.equal(parseRouteAuditResult('not-object'), undefined);

    const frame = parseCdpMessage(
      JSON.stringify({
        method: 'Runtime.consoleAPICalled',
        params: { type: 'error', args: [{ value: 'boom' }], response: { status: 404, url: '/x.js' } },
      }),
    );
    assert.equal(frame.consoleType, 'error');
    assert.equal(frame.consoleText, 'boom');
    assert.equal(frame.responseStatus, 404);

    const cdpErr = parseCdpMessage(JSON.stringify({ id: 7, error: { message: 'boom' } }));
    assert.equal(cdpErr.id, 7);
    assert.equal(cdpErr.errorMessage, 'boom');
    assert.deepEqual(parseCdpMessage('null'), {});
  });
});
