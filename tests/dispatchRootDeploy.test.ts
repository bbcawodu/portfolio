import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { describe, it } from 'node:test';

import {
  dispatchRootPortfolioDeploy,
  type DispatchFetchLike,
  type DispatchResponseLike,
} from '../scripts/dispatch-root-deploy.ts';

function mockResponse(status: number, body: unknown): DispatchResponseLike {
  return {
    ok: status >= 200 && status < 300,
    status,
    async json() {
      return body;
    },
    async text() {
      return typeof body === 'string' ? body : JSON.stringify(body);
    },
  };
}

describe('dispatchRootPortfolioDeploy', () => {
  it('should mint an installation token and dispatch portfolio-updated (HTTP 204)', async () => {
    const { privateKey } = crypto.generateKeyPairSync('rsa', {
      modulusLength: 2048,
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
      publicKeyEncoding: { type: 'spki', format: 'pem' },
    });
    const calls: string[] = [];

    const fetchImpl: DispatchFetchLike = async (url) => {
      calls.push(url);
      if (url.endsWith('/installation')) return mockResponse(200, { id: 42 });
      if (url.endsWith('/access_tokens')) return mockResponse(201, { token: 'ghs_test_token' });
      return mockResponse(204, '');
    };

    const res = await dispatchRootPortfolioDeploy({
      sha: '6c2811a7',
      appId: '12345',
      privateKeyPem: String(privateKey),
      fetchImpl,
    });

    assert.equal(res.dispatched, true);
    assert.equal(res.status, 204);
    assert.equal(calls.length, 3);
    assert.ok(calls[2]?.endsWith('/repos/bbcawodu/bbcawodu.github.io/dispatches'));
  });

  it('should skip gracefully when credentials are absent', async () => {
    const res = await dispatchRootPortfolioDeploy({ sha: '6c2811a7' });

    assert.equal(res.dispatched, false);
    assert.match(res.reason, /No GOV_APP_ID/);
  });

  it('should return actionable warning when GitHub App lacks access to target repo (HTTP 404)', async () => {
    const { privateKey } = crypto.generateKeyPairSync('rsa', {
      modulusLength: 2048,
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
      publicKeyEncoding: { type: 'spki', format: 'pem' },
    });

    const fetchImpl: DispatchFetchLike = async () => mockResponse(404, { message: 'Not Found' });
    const res = await dispatchRootPortfolioDeploy({
      sha: '6c2811a7',
      appId: '12345',
      privateKeyPem: String(privateKey),
      fetchImpl,
    });

    assert.equal(res.dispatched, false);
    assert.match(res.reason, /grant App access/);
  });
});
