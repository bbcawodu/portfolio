import { PORTFOLIO_UPSTREAM_DEFAULTS } from '#src/shared/config/index.js';
import type { DiscoveredPackageRecord } from './upstreamEcosystemSources.ts';
import { fetchUnknownJsonWithTimeout, isPlainRecord } from './upstreamHttp.ts';

/** Discovers published `@build-once-spa/*` or `@openwebclient/*` packages from npmjs.org search API. */
export async function discoverLiveNpmPackages(
  scope: '@build-once-spa' | '@openwebclient',
): Promise<DiscoveredPackageRecord[]> {
  const baseUrl = PORTFOLIO_UPSTREAM_DEFAULTS.npmSearchApiUrl;
  const raw = await fetchUnknownJsonWithTimeout(`${baseUrl}?text=${encodeURIComponent(scope)}&size=100`);
  if (!isPlainRecord(raw) || !Array.isArray(raw['objects'])) return [];

  const prefix = `${scope}/`;
  const records: DiscoveredPackageRecord[] = [];
  for (const entry of raw['objects']) {
    if (!isPlainRecord(entry) || !isPlainRecord(entry['package'])) continue;
    const pkg = entry['package'];
    const name = typeof pkg['name'] === 'string' ? pkg['name'] : '';
    const version = typeof pkg['version'] === 'string' ? pkg['version'] : '';
    if (!name.startsWith(prefix) || !version) continue;

    records.push({
      name,
      version,
      description: typeof pkg['description'] === 'string' ? pkg['description'] : '',
      directory: `packages/${name.slice(prefix.length)}`,
    });
  }

  return records.sort((a, b) => a.name.localeCompare(b.name));
}
