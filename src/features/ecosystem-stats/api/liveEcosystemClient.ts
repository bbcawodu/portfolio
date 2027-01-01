import { PORTFOLIO_UPSTREAM_DEFAULTS } from '../../../shared/config/index.ts';
import { LATEST_RFC_MANIFEST_VERSION } from '../../../shared/data/ecosystemStats.ts';
import {
  parseCachedEcosystemSnapshot,
  parseNpmSearchResponse,
  parseRfcManifestPayload,
} from './liveEcosystemParsers.ts';
import {
  collectDiscoveredPackages,
  collectPackageVersions,
  type LiveDiscoveredPackage,
  type PackageVersionMap,
  type TrackedPackageName,
} from './npmSearchParser.ts';

export type { LiveDiscoveredPackage, PackageVersionMap, TrackedPackageName };

/** Live upstream RFC manifest and npm scope counts hydrated after initial paint (RFC-003 §2.6). */
export interface LiveEcosystemSnapshot {
  readonly activeRfcCount: number;
  readonly executableRuleCount: number;
  readonly latestManifestVersion: string;
  readonly buildOncePackageCount?: number;
  readonly openclientPackageCount?: number;
  readonly totalPublishedPackages?: number;
  readonly packageVersions?: PackageVersionMap;
  readonly discoveredPackages?: ReadonlyArray<LiveDiscoveredPackage>;
}

/** Injectable dependencies for deterministic offline/local testing of live ecosystem hydration. */
export interface LiveEcosystemClientOptions {
  readonly manifestUrl?: string;
  readonly npmSearchBaseUrl?: string;
  readonly fetchFn?: typeof fetch;
  readonly timeoutMs?: number;
  readonly storage?: Pick<Storage, 'getItem' | 'setItem'> | null;
  readonly nowMs?: () => number;
}

const DEFAULT_MANIFEST_URL = PORTFOLIO_UPSTREAM_DEFAULTS.rfcManifestUrl;
const DEFAULT_NPM_SEARCH_BASE = PORTFOLIO_UPSTREAM_DEFAULTS.npmSearchApiUrl;
const CACHE_KEY = 'ba-portfolio-live-ecosystem-v3';
const CACHE_TTL_MS = 15 * 60 * 1000;

async function fetchUnknownJson(
  fetchFn: typeof fetch,
  url: string,
  timeoutMs: number,
): Promise<unknown | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetchFn(url, { signal: controller.signal });
    if (!res.ok) return null;

    const data: unknown = await res.json();
    return data;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function readCached(
  storage: Pick<Storage, 'getItem' | 'setItem'> | null | undefined,
  now: number,
): LiveEcosystemSnapshot | null {
  if (!storage) return null;

  try {
    const raw = storage.getItem(CACHE_KEY);
    return raw ? parseCachedEcosystemSnapshot(raw, now, CACHE_TTL_MS) : null;
  } catch {
    return null;
  }
}

/** Fetches live RFC manifest & npm scope counts from canonical upstream sources with TTL caching. */
export async function fetchLiveEcosystemSnapshot(
  options: LiveEcosystemClientOptions = {},
): Promise<LiveEcosystemSnapshot | null> {
  const fetchFn = options.fetchFn ?? (typeof fetch === 'function' ? fetch : null);
  if (!fetchFn) return null;

  const now = (options.nowMs ?? Date.now)();
  const cached = readCached(options.storage, now);
  if (cached) return cached;

  const timeoutMs = options.timeoutMs ?? 4500;
  const manifestUrl = options.manifestUrl ?? DEFAULT_MANIFEST_URL;
  const npmBase = options.npmSearchBaseUrl ?? DEFAULT_NPM_SEARCH_BASE;

  const [rawManifest, rawBosSearch, rawOwcSearch] = await Promise.all([
    fetchUnknownJson(fetchFn, manifestUrl, timeoutMs),
    fetchUnknownJson(fetchFn, `${npmBase}?text=%40build-once-spa&size=50`, timeoutMs),
    fetchUnknownJson(fetchFn, `${npmBase}?text=%40openwebclient&size=50`, timeoutMs),
  ]);

  const manifest = parseRfcManifestPayload(rawManifest);
  if (!manifest) return null;
  const bosSearch = parseNpmSearchResponse(rawBosSearch);
  const owcSearch = parseNpmSearchResponse(rawOwcSearch);

  const activeRfcCount = new Set(
    manifest.rules.map((r) => String(r.rfc ?? '').toUpperCase()).filter(Boolean),
  ).size;

  const bosCount = (bosSearch?.objects ?? []).filter((o) =>
    String(o.package?.name ?? '').startsWith('@build-once-spa/'),
  ).length;
  const owcScopedCount = (owcSearch?.objects ?? []).filter((o) =>
    String(o.package?.name ?? '').startsWith('@openwebclient/'),
  ).length;
  const owcCount = owcScopedCount > 0 ? owcScopedCount + 1 : 0;

  const packageVersions = collectPackageVersions(bosSearch, owcSearch);
  const discoveredPackages = collectDiscoveredPackages(bosSearch, owcSearch);

  const snapshot: LiveEcosystemSnapshot = Object.freeze({
    activeRfcCount,
    executableRuleCount: manifest.rules.length,
    latestManifestVersion:
      typeof manifest.version === 'string' && manifest.version.length > 0
        ? manifest.version
        : LATEST_RFC_MANIFEST_VERSION,
    ...(bosCount > 0 ? { buildOncePackageCount: bosCount } : {}),
    ...(owcCount > 0 ? { openclientPackageCount: owcCount } : {}),
    ...(bosCount > 0 && owcCount > 0 ? { totalPublishedPackages: bosCount + owcCount } : {}),
    ...(packageVersions ? { packageVersions } : {}),
    ...(discoveredPackages ? { discoveredPackages } : {}),
  });

  try {
    options.storage?.setItem(CACHE_KEY, JSON.stringify({ savedAt: now, data: snapshot }));
  } catch {
    // rfc-allow RFC-001-NO-EMPTY-CATCH: ignore quota and private-mode storage errors
  }

  return snapshot;
}
