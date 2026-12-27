import fs from 'node:fs/promises';
import path from 'node:path';
import { LATEST_RFC_MANIFEST_VERSION } from '../src/data/ecosystemStats.ts';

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

const RFC_MANIFEST_URL =
  process.env['RFC_MANIFEST_URL'] ??
  'https://raw.githubusercontent.com/bbcawodu/engineering-rfcs/main/rules/rfc-manifest.json';
const OPENCLIENT_REGISTRY_URL =
  'https://raw.githubusercontent.com/openwebclient/openwebclient/main/packages/all/src/registry.ts';

function buildHeaders(): Record<string, string> {
  const token = (process.env['GITHUB_TOKEN'] ?? '').trim();
  return token ? { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' } : {};
}

/** Fetches JSON with an explicit abort timeout and optional GitHub auth header. */
export async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 5000): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, { signal: controller.signal, headers: buildHeaders() });
    if (!res.ok) return null;

    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchTextWithTimeout(url: string, timeoutMs = 5000): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, { signal: controller.signal, headers: buildHeaders() });
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function readJsonFile<T>(filePath: string): Promise<T | null> {
  try {
    return JSON.parse(await fs.readFile(filePath, 'utf8')) as T;
  } catch {
    return null;
  }
}

/** Pulls active RFC count, rule count, manifest version, and post-mortem count from `engineering-rfcs`. */
export async function pullUpstreamRfcMetrics(
  rfcDirOverride = process.env['ECOSYSTEM_RFC_DIR'] ?? '',
): Promise<UpstreamRfcMetrics | null> {
  const localDir = rfcDirOverride.trim();
  const localManifest = localDir
    ? await readJsonFile<{ version?: string; rules?: ReadonlyArray<{ rfc?: string }> }>(
        path.join(localDir, 'rules', 'rfc-manifest.json'),
      )
    : null;
  const manifest =
    localManifest ??
    (await fetchJsonWithTimeout<{ version?: string; rules?: ReadonlyArray<{ rfc?: string }> }>(RFC_MANIFEST_URL));

  if (!manifest || !Array.isArray(manifest.rules) || manifest.rules.length === 0) return null;

  let postMortemCount = 5;
  if (localDir) {
    try {
      const entries = await fs.readdir(path.join(localDir, 'docs', 'post-mortems'));
      const pmFiles = entries.filter((f) => /^PM-\d+.*\.md$/i.test(f));
      if (pmFiles.length > 0) postMortemCount = pmFiles.length;
    } catch {
      /* fall through to remote GitHub API */
    }
  }

  if (postMortemCount === 5) {
    const remoteList = await fetchJsonWithTimeout<ReadonlyArray<{ name?: string }>>(
      'https://api.github.com/repos/bbcawodu/engineering-rfcs/contents/docs/post-mortems',
    );
    const pmFiles = (remoteList ?? []).filter((f) => /^PM-\d+.*\.md$/i.test(String(f.name ?? '')));
    if (pmFiles.length > 0) postMortemCount = pmFiles.length;
  }

  return Object.freeze({
    activeRfcCount: new Set(manifest.rules.map((r) => String(r.rfc ?? '').toUpperCase()).filter(Boolean)).size,
    executableRuleCount: manifest.rules.length,
    latestManifestVersion: typeof manifest.version === 'string' ? manifest.version : LATEST_RFC_MANIFEST_VERSION,
    postMortemCount,
  });
}

/** Pulls the exact count of registered `sbc-*` Custom Elements from `openwebclient/openwebclient`. */
export async function pullOpenClientCustomElementCount(
  openclientDirOverride = process.env['ECOSYSTEM_OPENCLIENT_DIR'] ?? '',
): Promise<number | null> {
  const localDir = openclientDirOverride.trim();
  let source: string | null = null;
  if (localDir) {
    try {
      source = await fs.readFile(path.join(localDir, 'packages', 'all', 'src', 'registry.ts'), 'utf8');
    } catch {
      source = null;
    }
  }

  source ??= await fetchTextWithTimeout(OPENCLIENT_REGISTRY_URL);
  if (!source) return null;

  const tags = new Set([...source.matchAll(/['"](sbc-[a-z0-9-]+)['"]\s*:/g)].map((m) => m[1]));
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
    const pkg = await readJsonFile<{ name?: string; version?: string; private?: boolean; description?: string }>(
      pkgPath,
    );
    if (!pkg?.name || pkg.private === true) return;

    const npmData = await fetchJsonWithTimeout<{ version?: string }>(
      `https://registry.npmjs.org/${encodeURIComponent(pkg.name)}/latest`,
    );
    records.push({
      name: pkg.name,
      version: typeof npmData?.version === 'string' ? npmData.version : (pkg.version ?? '0.1.0'),
      description: String(pkg.description ?? ''),
      directory,
    });
  };

  if (includeRootPackage) {
    await tryAdd(path.join(cleanDir, 'package.json'), '');
  }

  try {
    const dirs = (await fs.readdir(path.join(cleanDir, 'packages'), { withFileTypes: true }))
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();
    for (const dir of dirs) {
      await tryAdd(path.join(cleanDir, 'packages', dir, 'package.json'), `packages/${dir}`);
    }
  } catch {
    return records;
  }

  return records;
}
