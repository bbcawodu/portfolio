import { PORTFOLIO_ICONS } from '../../../components/icons.ts';

/** Renders a 1-click live JWKS verification banner for the deployed Zero-Trust Security Plane. */
export function renderLiveAwsJwksBarHtml(): string {
  return `
    <div class="jwks-bar" aria-label="Live Zero-Trust Security Plane Verification">
      <div class="jwks-copy">
        <span class="sys-tag">Live Proof · Provider-Agnostic Zero-Trust Security Plane (CryptographicKmsPort)</span>
        <div class="jwks-title">Verify Deployed Hardware KMS <abbr title="Elliptic Curve Digital Signature Algorithm on P-256">ES256</abbr> Public Key (<abbr title="JSON Web Key Set">JWKS</abbr>)</div>
        <div id="aws-jwks-status" class="jwks-status" role="status" aria-live="polite">Click to fetch live <code>/.well-known/jwks.json</code> directly from the deployed zero-trust security plane ingress.</div>
      </div>
      <button id="btn-verify-aws-jwks" class="btn primary" type="button">${PORTFOLIO_ICONS.shield} Verify Live ES256 JWKS Key</button>
    </div>
    <div id="aws-jwks-error-host" class="jwks-error-host"></div>
  `;
}
