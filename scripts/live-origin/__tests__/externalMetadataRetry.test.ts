import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  retryTransientExternalMetadata,
  type ExternalMetadataRetryEvent,
} from '../externalMetadataRetry.ts';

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

describe('externalMetadataRetry', () => {
  it('retries a transient external metadata 503 and recovers on a later GET 200', async () => {
    const { fetchFn, calls } = scriptedFetch([503, 200]);
    const retryEvents: ExternalMetadataRetryEvent[] = [];
    const sleeps: number[] = [];

    const result = await retryTransientExternalMetadata({
      url: MANIFEST_URL,
      method: 'GET',
      initialStatus: 503,
      maxRetries: 3,
      baseDelayMs: 100,
      maxDelayMs: 1000,
      jitterRatio: 0,
      fetchFn,
      randomFn: () => 0.5,
      sleepFn: async (ms) => {
        sleeps.push(ms);
      },
      onRetry: (event) => retryEvents.push(event),
    });

    assert.equal(result.recovered, true);
    assert.equal(result.retries, 2);
    assert.equal(result.lastStatus, 200);
    assert.deepEqual(sleeps, [100, 200]);
    assert.deepEqual(
      calls.map((call) => call.method),
      ['GET', 'GET'],
    );
    assert.ok(calls.every((call) => call.url === MANIFEST_URL));
    assert.deepEqual(
      retryEvents.map((event) => event.attempt),
      [1, 2],
    );
    assert.equal(retryEvents[1]?.previousStatus, 503);
  });

  it('logs every bounded retry and reports persistent external metadata failure transparently', async () => {
    const { fetchFn, calls } = scriptedFetch([503]);
    const retryEvents: ExternalMetadataRetryEvent[] = [];

    const result = await retryTransientExternalMetadata({
      url: MANIFEST_URL,
      method: 'GET',
      initialStatus: 503,
      maxRetries: 3,
      baseDelayMs: 0,
      jitterRatio: 0,
      fetchFn,
      randomFn: () => 0.5,
      sleepFn: async () => undefined,
      onRetry: (event) => retryEvents.push(event),
    });

    assert.equal(result.recovered, false);
    assert.equal(result.retries, 3);
    assert.equal(result.lastStatus, 503);
    assert.match(
      result.failureReason ?? '',
      /persistent external metadata failure after 3 GET retries: HTTP 503/,
    );
    assert.equal(calls.length, 3);
    assert.deepEqual(
      retryEvents.map((event) => event.attempt),
      [1, 2, 3],
    );
  });

  it('caps retries at the ceiling and applies bounded exponential backoff with jitter', async () => {
    const { fetchFn, calls } = scriptedFetch([503, 503, 503, 503, 503, 503]);
    const sleeps: number[] = [];

    const result = await retryTransientExternalMetadata({
      url: MANIFEST_URL,
      method: 'GET',
      initialStatus: 503,
      maxRetries: 99,
      baseDelayMs: 1000,
      maxDelayMs: 2000,
      jitterRatio: 0.25,
      fetchFn,
      randomFn: () => 1,
      sleepFn: async (ms) => {
        sleeps.push(ms);
      },
    });

    assert.equal(result.recovered, false);
    assert.equal(result.retries, 5);
    assert.equal(result.lastStatus, 503);
    assert.equal(calls.length, 5);
    assert.deepEqual(sleeps, [1250, 2000, 2000, 2000, 2000]);
  });

  it('never retries non-GET or non-5xx external metadata failures', async () => {
    const { fetchFn, calls } = scriptedFetch([200]);

    const nonGet = await retryTransientExternalMetadata({
      url: MANIFEST_URL,
      method: 'POST',
      initialStatus: 503,
      maxRetries: 3,
      fetchFn,
      sleepFn: async () => undefined,
    });
    const nonTransient = await retryTransientExternalMetadata({
      url: MANIFEST_URL,
      method: 'GET',
      initialStatus: 404,
      maxRetries: 3,
      fetchFn,
      sleepFn: async () => undefined,
    });

    assert.equal(calls.length, 0);
    assert.equal(nonGet.recovered, false);
    assert.equal(nonGet.retries, 0);
    assert.match(nonGet.failureReason ?? '', /GET only/);
    assert.equal(nonTransient.recovered, false);
    assert.equal(nonTransient.retries, 0);
    assert.match(nonTransient.failureReason ?? '', /not a retryable 5xx/);
  });
});
