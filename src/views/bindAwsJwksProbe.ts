import type { AwsJwksProbeResult } from '../services/index.ts';

/** Binds the 1-click Live AWS KMS JWKS verification button on `/systems` (zero raw fetch in views). */
export function bindAwsJwksProbe(
  rootEl: HTMLElement,
  verifyAwsJwks?: () => Promise<AwsJwksProbeResult>,
): void {
  const btn = rootEl.querySelector('#btn-verify-aws-jwks') as HTMLButtonElement | null;
  const statusEl = rootEl.querySelector('#aws-jwks-status');
  if (!btn || !statusEl || !verifyAwsJwks) return;

  btn.addEventListener('click', () => {
    btn.disabled = true;
    btn.textContent = 'Probing AWS us-east-1...';
    statusEl.className = 'jwks-status';
    statusEl.textContent = 'Requesting /.well-known/jwks.json from live AWS API Gateway...';

    void verifyAwsJwks().then((res) => {
      btn.disabled = false;
      btn.textContent = res.ok ? '↻ Re-Verify Live AWS KMS Key' : '↻ Retry Live AWS Check';

      if (res.ok) {
        statusEl.className = 'jwks-status ok';
        statusEl.textContent = `✓ Live AWS HTTP 200 · ${res.latencyMs}ms · ${res.keyCount} active key(s) · kid=${res.kid ?? 'n/a'} · ${res.kty ?? 'EC'} ${res.crv ?? 'P-256'} (${res.alg ?? 'ES256'})`;
        return;
      }

      statusEl.className = 'jwks-status fail';
      statusEl.textContent = `Offline / fallback (${res.latencyMs}ms): ${res.errorMessage ?? 'endpoint unreachable'}`;
    });
  });
}
