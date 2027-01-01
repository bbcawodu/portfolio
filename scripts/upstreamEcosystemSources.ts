import fs from 'node:fs/promises';
import path from 'node:path';
import { PORTFOLIO_UPSTREAM_DEFAULTS } from '#src/shared/config/index.js';
import { LATEST_RFC_MANIFEST_VERSION } from '#src/shared/data/ecosystemStats.js';
import { readEcosystemSyncEnv, readRfcManifestUrl } from './config/defaults.ts';
import {
  fetchLatestNpmVersion,
  fetchTextWithTimeout,
  fetchUnknownJsonWithTimeout,
  isPlainRecord,
  readUnknownJsonFile,
} from './upstreamHttp.ts';

/** Canonical upstream RFC & governance metrics derived from `bbcawodu/engineering-rfcs`. */
export interface UpstreamRfcMetrics {
  readonly activeRfcCount: number;
  readonly executableRuleCount: number;
  readonly latestManifestVersion: string;
  readonly postMortemCount: number;
}

/** Discovered publishable package record from explicit local override or npm registry. */
export interface DiscoveredPackageRecord {
  readonly name: string;
  readonly version: string;
  readonly description: string;
  readonly directory: string;
}

const OPENCLIENT_REGISTRY_URL = PORTFOLIO_UPSTREAM_DEFAULTS.openClientRegistryUrl;

interface ParsedRfcManifest {
  readonly version?: string;
  readonly rules: ReadonlyArray<{ readonly rfc?: string }>;
}

function parseManifest(raw: unknown): ParsedRfcManifest | null {
  if (!isPlainRecord(raw) || !Array.isArray(raw['rules']) || raw['rules'].length === 0) return null;
  const rules = raw['rules'].map((entry) =>
    isPlainRecord(entry) && typeof entry['rfc'] === 'string' ? { rfc: entry['rfc'] } : {},
  );
  return typeof raw['version'] === 'string' ? { version: raw['version'], rules } : { rules };
}

/** Pulls active RFC count, rule count, manifest version, and post-mortem count from `engineering-rfcs`. */
export async function pullUpstreamRfcMetrics(
  rfcDirOverride = readEcosystemSyncEnv().rfcDir,
): Promise<UpstreamRfcMetrics | null> {
  const rfcManifestUrl = readRfcManifestUrl();
  const localDir = rfcDirOverride.trim();
  const rawManifest = localDir
    ? (await readUnknownJsonFile(path.join(localDir, 'rules', 'rfc-manifest.json'))) ??
      (await fetchUnknownJsonWithTimeout(rfcManifestUrl))
    : await fetchUnknownJsonWithTimeout(rfcManifestUrl);

  const manifest = parseManifest(rawManifest);
  if (!manifest) return null;

  let postMortemCount = 5;
  if (localDir) {
    try {
      const entries = await fs.readdir(path.join(localDir, 'docs', 'post-mortems'));
      const pmFiles = entries.filter((f) => /^PM-\d+.*\.md$/i.test(f));
      if (pmFiles.length > 0) postMortemCount = pmFiles.length;
    } catch (err: unknown) {
      console.warn('[upstreamEcosystem] local post-mortems unavailable, falling back to API:', err instanceof Error ? err.message : String(err));
    }
  }

  if (postMortemCount === 5) {
    const remoteRaw = await fetchUnknownJsonWithTimeout(PORTFOLIO_UPSTREAM_DEFAULTS.postMortemsApiUrl);
    const remoteEntries = Array.isArray(remoteRaw) ? remoteRaw : [];
    const pmFiles = remoteEntries.filter(
      (f) => isPlainRecord(f) && /^PM-\d+.*\.md$/i.test(String(f['name'] ?? '')),
    );
    if (pmFiles.length > 0) postMortemCount = pmFiles.length;
  }

  return Object.freeze({
    activeRfcCount: new Set(manifest.rules.map((r) => String(r.rfc ?? '').toUpperCase()).filter(Boolean)).size,
    executableRuleCount: manifest.rules.length,
    latestManifestVersion: manifest.version ?? LATEST_RFC_MANIFEST_VERSION,
    postMortemCount,
  });
}

/** Pulls the exact count of registered `sbc-*` Custom Elements from `openwebclient/openwebclient`. */
export async function pullOpenClientCustomElementCount(
  openclientDirOverride = readEcosystemSyncEnv().openclientDir,
): Promise<number | null> {
  const localDir = openclientDirOverride.trim();
  let source: string | null = null;
  if (localDir) {
    try {
      source = await fs.readFile(path.join(localDir, 'packages', 'ui-tokens', 'src', 'sbcTags.ts'), 'utf8');
    } catch (err: unknown) {
      console.warn('[upstreamEcosystem] local sbcTags unreadable:', err instanceof Error ? err.message : String(err));
      source = null;
    }
  }

  source ??= await fetchTextWithTimeout(OPENCLIENT_REGISTRY_URL);
  if (!source) return null;

  const sbcTagsBlock = /SBC_TAGS\b[\s\S]*?\}\s*(?:as\s+const\s*)?\)/.exec(source)?.[0] ?? source;
  const tags = new Set([...sbcTagsBlock.matchAll(/['"](sbc-[a-z0-9-]+)['"]/g)].map((m) => m[1]));
  return tags.size > 0 ? tags.size : null;
}

/** Discovers non-private packages from an explicit directory override and enriches versions from npmjs.org. */
export async function discoverWorkspacePackages(
  repoDir: string,
  includeRootPackage: boolean,
): Promise<DiscoveredPackageRecord[]> {
  const cleanDir = repoDir.trim();
  if (!cleanDir) return [];

  const records: DiscoveredPackageRecord[] = [];
  const tryAdd = async (pkgPath: string, directory: string): Promise<void> => {
    const pkg = await readUnknownJsonFile(pkgPath);
    if (!isPlainRecord(pkg) || typeof pkg['name'] !== 'string' || pkg['private'] === true) return;

    const pkgName = pkg['name'];
    const npmVersion = await fetchLatestNpmVersion(pkgName);
    const localVer = typeof pkg['version'] === 'string' ? pkg['version'] : '0.1.0';
    records.push({
      name: pkgName,
      version: npmVersion ?? localVer,
      description: String(pkg['description'] ?? ''),
      directory,
    });
  };

  if (includeRootPackage) await tryAdd(path.join(cleanDir, 'package.json'), '');
  try {
    const dirs = (await fs.readdir(path.join(cleanDir, 'packages'), { withFileTypes: true }))
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();
    for (const dir of dirs) {
      await tryAdd(path.join(cleanDir, 'packages', dir, 'package.json'), `packages/${dir}`);
    }
  } catch (err: unknown) {
    console.warn(`[upstreamEcosystem] packages scan stopped for ${cleanDir}:`, err instanceof Error ? err.message : String(err));
  }

  return records;
}
