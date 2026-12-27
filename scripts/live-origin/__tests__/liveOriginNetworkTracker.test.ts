import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { LiveOriginNetworkTracker } from '../liveOriginNetworkTracker.ts';

const TARGET_URL = 'https://bbcawodu.github.io/portfolio/';
const MANIFEST_URL =
  'https://raw.githubusercontent.com/bbcawodu/engineering-rfcs/main/rules/rfc-manifest.json';

function scriptedFetch(statuses: readonly number[]): {
  fetchFn: typeof fetch;
  calls: Array<{ url: string; method: string }>;
} {
  const calls: Array<{ url: string; method: string }> = [];
  let index = 0;

  const fetchFn = (async (input: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(input), method: init?.method ?? 'GET' });
    const status = statuses[Math.min(index, statuses.length - 1)] ?? 500;
    index += 1;
    return new Response(JSON.stringify({ ok: status < 400 }), { status });
  }) as typeof fetch;

  return { fetchFn, calls };
}

describe('liveOriginNetworkTracker', () => {
  it('deduplicates repeated external 503 responses into one bounded GET recovery', async () => {
    const tracker = new LiveOriginNetworkTracker(TARGET_URL);
    tracker.recordRequest('req-1', 'GET');
    tracker.recordResponse('req-1', 503, MANIFEST_URL, 'Fetch');
    tracker.recordRequest('req-2', 'GET');
    tracker.recordResponse('req-2', 503, MANIFEST_URL, 'Fetch');
    const { fetchFn, calls } = scriptedFetch([200]);

    const outcomes = await tracker.resolveExternalMetadata({
      maxRetries: 2,
      baseDelayMs: 0,
      jitterRatio: 0,
      fetchFn,
      randomFn: () => 0.5,
      sleepFn: async () => undefined,
    });

    assert.equal(outcomes.length, 1);
    assert.equal(outcomes[0]?.recovered, true);
    assert.equal(outcomes[0]?.retries, 1);
    assert.equal(outcomes[0]?.initialStatus, 503);
    assert.equal(calls.length, 1);
    assert.equal(tracker.hardFailures.length, 0);
  });

  it('does not retry non-GET external metadata requests and returns an actionable failure', async () => {
    const tracker = new LiveOriginNetworkTracker(TARGET_URL);
    tracker.recordRequest('req-post', 'POST');
    tracker.recordResponse('req-post', 503, MANIFEST_URL, 'Fetch');
    const { fetchFn, calls } = scriptedFetch([200]);

    const outcomes = await tracker.resolveExternalMetadata({
      maxRetries: 3,
      fetchFn,
      sleepFn: async () => undefined,
    });

    assert.equal(calls.length, 0);
    assert.equal(outcomes.length, 1);
    assert.equal(outcomes[0]?.recovered, false);
    assert.equal(outcomes[0]?.retries, 0);
    assert.match(outcomes[0]?.failureReason ?? '', /GET only/);
    assert.equal(tracker.hardFailures.length, 0);
  });

  it('records same-origin 404/500 responses as hard failures with no external retries', async () => {
    const tracker = new LiveOriginNetworkTracker(TARGET_URL);
    tracker.recordRequest('req-404', 'GET');
    tracker.recordResponse(
      'req-404',
      404,
      'https://bbcawodu.github.io/portfolio/assets/missing.js',
      'Script',
    );
    tracker.recordRequest('req-500', 'GET');
    tracker.recordResponse('req-500', 500, 'https://bbcawodu.github.io/portfolio/version.json', 'Fetch');
    const { fetchFn, calls } = scriptedFetch([200]);

    const outcomes = await tracker.resolveExternalMetadata({
      fetchFn,
      sleepFn: async () => undefined,
    });

    assert.deepEqual(tracker.hardFailures, [
      '404 https://bbcawodu.github.io/portfolio/assets/missing.js',
      '500 https://bbcawodu.github.io/portfolio/version.json',
    ]);
    assert.equal(outcomes.length, 0);
    assert.equal(calls.length, 0);
  });
});
