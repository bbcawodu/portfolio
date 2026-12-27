import { LATEST_RFC_MANIFEST_VERSION } from '../data/ecosystemStats.ts';

/** Live upstream RFC manifest and npm scope counts hydrated after initial paint (RFC-003 §2.6). */
export interface LiveEcosystemSnapshot {
  readonly activeRfcCount: number;
  readonly executableRuleCount: number;
  readonly latestManifestVersion: string;
  readonly buildOncePackageCount?: number;
  readonly openclientPackageCount?: number;
  readonly totalPublishedPackages?: number;
  readonly packageVersions?: Readonly<Record<string, string>>;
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

interface NpmSearchResponse {
  readonly objects?: ReadonlyArray<{
    readonly package?: {
      readonly name?: string;
      readonly version?: string;
    };
  }>;
}

const DEFAULT_MANIFEST_URL =
  'https://raw.githubusercontent.com/bbcawodu/engineering-rfcs/main/rules/rfc-manifest.json';
const DEFAULT_NPM_SEARCH_BASE = 'https://registry.npmjs.org/-/v1/search';
const CACHE_KEY = 'ba-portfolio-live-ecosystem-v2';
const CACHE_TTL_MS = 15 * 60 * 1000;

async function fetchJson<T>(
  fetchFn: typeof fetch,
  url: string,
  timeoutMs: number,
): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetchFn(url, { signal: controller.signal });
    if (!res.ok) return null;

    return (await res.json()) as T;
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
    if (!raw) return null;

    const parsed = JSON.parse(raw) as { savedAt?: number; data?: LiveEcosystemSnapshot };
    if (typeof parsed.savedAt !== 'number' || now - parsed.savedAt > CACHE_TTL_MS || !parsed.data) {
      return null;
    }

    return parsed.data;
  } catch {
    return null;
  }
}

function collectPackageVersions(
  bosSearch: NpmSearchResponse | null,
  owcSearch: NpmSearchResponse | null,
): Readonly<Record<string, string>> | undefined {
  const versions: Record<string, string> = {};

  for (const entry of bosSearch?.objects ?? []) {
    const name = entry.package?.name;
    const version = entry.package?.version;
    if (
      typeof name === 'string' &&
      name.startsWith('@build-once-spa/') &&
      typeof version === 'string' &&
      version.length > 0
    ) {
      versions[name] = version;
    }
  }

  for (const entry of owcSearch?.objects ?? []) {
    const name = entry.package?.name;
    const version = entry.package?.version;
    if (
      typeof name === 'string' &&
      (name.startsWith('@openwebclient/') || name === 'shared-browser-client-components') &&
      typeof version === 'string' &&
      version.length > 0
    ) {
      versions[name] = version;
    }
  }

  return Object.keys(versions).length > 0 ? Object.freeze(versions) : undefined;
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

  const [manifest, bosSearch, owcSearch] = await Promise.all([
    fetchJson<{ version?: string; rules?: ReadonlyArray<{ rfc?: string }> }>(fetchFn, manifestUrl, timeoutMs),
    fetchJson<NpmSearchResponse>(fetchFn, `${npmBase}?text=%40build-once-spa&size=50`, timeoutMs),
    fetchJson<NpmSearchResponse>(fetchFn, `${npmBase}?text=%40openwebclient&size=50`, timeoutMs),
  ]);

  if (!manifest || !Array.isArray(manifest.rules) || manifest.rules.length === 0) return null;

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
  });

  try {
    options.storage?.setItem(CACHE_KEY, JSON.stringify({ savedAt: now, data: snapshot }));
  } catch {
    /* ignore quota/private-mode storage errors */
  }

  return snapshot;
}
