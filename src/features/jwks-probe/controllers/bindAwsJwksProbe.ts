import type { AwsJwksProbeResult } from '../api/index.ts';

/** Binds the 1-click Live AWS KMS JWKS verification button on `/systems` (zero raw fetch in views). */
export function bindAwsJwksProbe(
  rootEl: HTMLElement,
  verifyAwsJwks?: () => Promise<AwsJwksProbeResult>,
  onProbeComplete?: (result: AwsJwksProbeResult) => void,
): void {
  const rawBtn = rootEl.querySelector('#btn-verify-aws-jwks');
  const btn = rawBtn instanceof HTMLButtonElement ? rawBtn : null;
  const statusEl = rootEl.querySelector('#aws-jwks-status');
  if (!btn || !statusEl || !verifyAwsJwks) return;

  btn.addEventListener('click', () => {
    btn.disabled = true;
    btn.textContent = 'Probing live JWKS ingress...';
    statusEl.className = 'jwks-status';
    statusEl.textContent = 'Requesting /.well-known/jwks.json from live zero-trust security plane ingress...';

    void verifyAwsJwks().then((res) => {
      btn.disabled = false;
      btn.textContent = res.ok ? '↻ Re-Verify Live ES256 JWKS Key' : '↻ Retry Live JWKS Check';

      if (res.ok) {
        statusEl.className = 'jwks-status ok';
        statusEl.textContent = `✓ Live JWKS HTTP 200 · ${res.latencyMs}ms · ${res.keyCount} active key(s) · kid=${res.kid ?? 'n/a'} · ${res.kty ?? 'EC'} ${res.crv ?? 'P-256'} (${res.alg ?? 'ES256'})`;
      } else {
        statusEl.className = 'jwks-status fail';
        statusEl.textContent = `Offline / fallback (${res.latencyMs}ms): ${res.errorMessage ?? 'endpoint unreachable'}`;
      }

      onProbeComplete?.(res);
    });
  });
}
