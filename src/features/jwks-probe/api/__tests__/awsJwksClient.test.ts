import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { describe, it } from 'node:test';

import {
  DEFAULT_AWS_JWKS_URL,
  extractJwksKeys,
  probeAwsJwksEndpoint,
} from '#dist/features/jwks-probe/api/awsJwksClient.js';

describe('awsJwksClient', () => {
  it('[SPEC-BIZ-001] parses raw RFC 7517 { keys }, API Gateway envelopes, and HTTP error responses', async () => {
    assert.match(DEFAULT_AWS_JWKS_URL, /^https:\/\//);
    assert.equal(extractJwksKeys(null).length, 0);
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
      if (req.url === '/error') {
        res.writeHead(503, { 'Content-Type': 'text/plain' });
        res.end('unavailable');
        return;
      }
      if (req.url === '/empty') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ keys: [] }));
        return;
      }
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
      res.end(JSON.stringify({ keys: [{ kid: 'kms-es256-raw', kty: 'EC', crv: 'P-256', alg: 'ES256' }] }));
    });

    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Expected TCP port');
    const { port }: AddressInfo = address;

    try {
      const rawRes = await probeAwsJwksEndpoint(`http://127.0.0.1:${port}/raw`);
      assert.equal(rawRes.ok, true);
      assert.equal(rawRes.kid, 'kms-es256-raw');

      const wrappedRes = await probeAwsJwksEndpoint(`http://127.0.0.1:${port}/wrapped`);
      assert.equal(wrappedRes.ok, true);
      assert.equal(wrappedRes.kid, 'kms-es256-wrapped');

      const errRes = await probeAwsJwksEndpoint(`http://127.0.0.1:${port}/error`);
      assert.equal(errRes.ok, false);
      assert.equal(errRes.errorMessage, 'HTTP 503');

      const emptyRes = await probeAwsJwksEndpoint(`http://127.0.0.1:${port}/empty`);
      assert.equal(emptyRes.ok, false);
      assert.equal(emptyRes.errorMessage, 'No active JWK returned');
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });
});
