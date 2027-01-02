import { DOM_EVENT, DOM_SELECTOR } from '../../../shared/config/index.ts';
import { USER_SAFE_ERROR_CODE, toUserSafeError } from '../../../shared/errors/index.ts';
import type { AwsJwksProbeResult } from '../api/index.ts';

function renderProbeErrorScreen(
  rootEl: HTMLElement,
  res: AwsJwksProbeResult,
  onRetry: () => void,
): void {
  const host = rootEl.querySelector('#aws-jwks-error-host');
  if (!host || typeof document === 'undefined') return;

  const safeErr =
    res.error ??
    toUserSafeError(new Error(res.errorMessage ?? 'Endpoint unreachable'), {
      code: USER_SAFE_ERROR_CODE.netUnreachable,
      ...(res.correlationId ? { correlationId: res.correlationId } : {}),
    });

  host.innerHTML = '';
  const screen = document.createElement('sbc-error-screen');
  Object.assign(screen, { errorInfo: safeErr.toErrorScreenInfo() });

  screen.addEventListener(DOM_EVENT.errorRecovery, (ev: Event) => {
    const detail = Reflect.get(ev, 'detail');
    const action = detail && typeof detail === 'object' ? Reflect.get(detail, 'action') : null;
    if (action === 'retry') onRetry();
  });

  host.appendChild(screen);
}

/** Binds the 1-click Live AWS KMS JWKS verification button on `/systems` (zero raw fetch in views). */
export function bindAwsJwksProbe(
  rootEl: HTMLElement,
  verifyAwsJwks?: () => Promise<AwsJwksProbeResult>,
  onProbeComplete?: (result: AwsJwksProbeResult) => void,
): void {
  const rawBtn = rootEl.querySelector(DOM_SELECTOR.verifyAwsJwksBtn);
  const btn = rawBtn instanceof HTMLButtonElement ? rawBtn : null;
  const statusEl = rootEl.querySelector('#aws-jwks-status');
  if (!btn || !statusEl || !verifyAwsJwks) return;

  const runProbe = (): void => {
    btn.disabled = true;
    btn.textContent = 'Probing live JWKS ingress...';
    statusEl.className = 'jwks-status';
    statusEl.textContent = 'Requesting /.well-known/jwks.json from live zero-trust security plane ingress...';

    const errHost = rootEl.querySelector('#aws-jwks-error-host');
    if (errHost) errHost.innerHTML = '';

    void verifyAwsJwks().then((res) => {
      btn.disabled = false;
      btn.textContent = res.ok ? '↻ Re-Verify Live ES256 JWKS Key' : '↻ Retry Live JWKS Check';

      if (res.ok) {
        statusEl.className = 'jwks-status ok';
        statusEl.textContent = `✓ Live JWKS HTTP 200 · ${res.latencyMs}ms · ${res.keyCount} active key(s) · kid=${res.kid ?? 'n/a'} · ${res.kty ?? 'EC'} ${res.crv ?? 'P-256'} (${res.alg ?? 'ES256'})`;
      } else {
        const code = res.error?.code ?? USER_SAFE_ERROR_CODE.netUnreachable;
        const ref = res.correlationId ?? res.error?.correlationId;
        statusEl.className = 'jwks-status fail';
        statusEl.textContent = `[${code}] Offline / fallback (${res.latencyMs}ms): ${res.errorMessage ?? 'endpoint unreachable'}${ref ? ` · Ref: ${ref}` : ''}`;
        renderProbeErrorScreen(rootEl, res, runProbe);
      }

      onProbeComplete?.(res);
    });
  };

  btn.addEventListener('click', runProbe);
}
