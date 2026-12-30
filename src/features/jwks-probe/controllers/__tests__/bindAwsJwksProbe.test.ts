import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { bindAwsJwksProbe } from '#dist/features/jwks-probe/controllers/bindAwsJwksProbe.js';
import { FakeElement, installFakeBrowserGlobals } from '#src/__tests__/domTestHarness.js';

describe('bindAwsJwksProbe', () => {
  it('renders live ES256 JWKS verification success and offline fallback states', async () => {
    const { rootEl, restore } = installFakeBrowserGlobals();
    try {
      const btn = rootEl.appendChild(new FakeElement('button', 'btn-verify-aws-jwks'));
      const status = rootEl.appendChild(new FakeElement('p', 'aws-jwks-status'));

      const completed: boolean[] = [];
      Reflect.apply(bindAwsJwksProbe, undefined, [
        rootEl,
        async () => ({
          ok: true,
          latencyMs: 12,
          keyCount: 1,
          kid: 'k1',
          kty: 'EC',
          crv: 'P-256',
          alg: 'ES256',
          sourceUrl: 'https://x',
        }),
        (res: { ok: boolean }) => completed.push(res.ok),
      ]);

      assert.deepEqual(completed, []);
      btn.click();
      await new Promise((r) => setTimeout(r, 10));
      assert.match(status.textContent, /Live JWKS HTTP 200/);
      assert.equal(btn.disabled, false);
      assert.deepEqual(completed, [true]);

      const failBtn = rootEl.appendChild(new FakeElement('button', 'btn-verify-aws-jwks'));
      const failRoot = new FakeElement('div');
      failRoot.appendChild(failBtn);
      const failStatus = failRoot.appendChild(new FakeElement('p', 'aws-jwks-status'));

      Reflect.apply(bindAwsJwksProbe, undefined, [
        failRoot,
        async () => ({
          ok: false,
          latencyMs: 25,
          keyCount: 0,
          sourceUrl: 'https://x',
          errorMessage: 'HTTP 503',
        }),
      ]);

      failBtn.click();
      await new Promise((r) => setTimeout(r, 10));
      assert.match(failStatus.textContent, /Offline \/ fallback/);
      assert.match(failStatus.textContent, /HTTP 503/);
    } finally {
      restore();
    }
  });
});
