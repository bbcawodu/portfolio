import { resolveBasePath, resolveStaticAssetUrl } from '@build-once-spa/runtime-base-path';
import { SbcAppVersion } from '@openwebclient/ui-kit';
import { fetchVersionManifest } from './services/index.ts';
import { bindPortfolioInteractions, renderPortfolioHtml } from './views/index.ts';

function registerAppVersionElement(): void {
  if (typeof customElements !== 'undefined' && !customElements.get('sbc-app-version')) {
    customElements.define('sbc-app-version', SbcAppVersion);
  }
}

export function mountPortfolio(rootEl: HTMLElement | null): void {
  if (!rootEl) return;

  registerAppVersionElement();
  const basePath = resolveBasePath();

  rootEl.innerHTML = renderPortfolioHtml(basePath);
  bindPortfolioInteractions(rootEl, () =>
    fetchVersionManifest(resolveStaticAssetUrl('version.json', { basePath })),
  );
}

if (typeof document !== 'undefined') {
  mountPortfolio(document.getElementById('app'));
}
