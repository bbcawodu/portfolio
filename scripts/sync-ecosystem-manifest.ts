#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PACKAGES_FILE = path.resolve(__dirname, '..', 'src', 'data', 'packagesData.ts');
const RFC_STATS_FILE = path.resolve(__dirname, '..', 'src', 'data', 'ecosystemStats.ts');
const RFC_MANIFEST_URL =
  process.env['RFC_MANIFEST_URL'] ??
  'https://raw.githubusercontent.com/bbcawodu/engineering-rfcs/main/rules/rfc-manifest.json';

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 5000): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;

    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function syncPackageVersions(checkOnly: boolean): Promise<string[]> {
  const raw = await fs.readFile(PACKAGES_FILE, 'utf8');
  const entries = [...raw.matchAll(/makePkg\('([^']+)',\s*'([^']+)'/g)];
  let updated = raw;
  const drifted: string[] = [];

  for (const match of entries) {
    const name = match[1];
    const current = match[2];
    if (!name || !current) continue;

    const data = await fetchJsonWithTimeout<{ version?: string }>(
      `https://registry.npmjs.org/${encodeURIComponent(name)}/latest`,
    );
    const latest = typeof data?.version === 'string' ? data.version : null;
    if (!latest || latest === current) continue;

    drifted.push(`${name}: ${current} -> ${latest}`);
    updated = updated.replace(`makePkg('${name}', '${current}'`, `makePkg('${name}', '${latest}'`);
  }

  if (drifted.length > 0 && !checkOnly) {
    await fs.writeFile(PACKAGES_FILE, updated, 'utf8');
  }

  return drifted;
}

async function syncRfcManifestStats(checkOnly: boolean): Promise<string[]> {
  const manifest = await fetchJsonWithTimeout<{
    version?: string;
    rules?: ReadonlyArray<{ rfc?: string }>;
  }>(RFC_MANIFEST_URL);
  if (!manifest || !Array.isArray(manifest.rules) || manifest.rules.length === 0) return [];

  const ruleCount = manifest.rules.length;
  const rfcCount = new Set(manifest.rules.map((r) => String(r.rfc ?? '').toUpperCase()).filter(Boolean)).size;
  const manifestVersion = typeof manifest.version === 'string' ? manifest.version : 'v2.8';
  const currentRaw = await fs.readFile(RFC_STATS_FILE, 'utf8');

  const nextRaw = `/** Single-source executable RFC counts synchronized automatically by \`npm run sync:ecosystem\`. */
export const ECOSYSTEM_RFC_STATS = Object.freeze({
  activeRfcCount: ${rfcCount},
  executableRuleCount: ${ruleCount},
  latestManifestVersion: '${manifestVersion}',
});

export const ACTIVE_RFC_COUNT = ECOSYSTEM_RFC_STATS.activeRfcCount;
export const EXECUTABLE_RFC_RULE_COUNT = ECOSYSTEM_RFC_STATS.executableRuleCount;
export const LATEST_RFC_MANIFEST_VERSION = ECOSYSTEM_RFC_STATS.latestManifestVersion;
`;

  if (currentRaw.trim() === nextRaw.trim()) return [];
  if (!checkOnly) await fs.writeFile(RFC_STATS_FILE, nextRaw, 'utf8');

  return [`engineering-rfcs manifest: ${rfcCount} RFCs / ${ruleCount} rules (${manifestVersion})`];
}

async function main(): Promise<void> {
  const checkOnly = process.argv.includes('--check');
  const drifted = [
    ...(await syncPackageVersions(checkOnly)),
    ...(await syncRfcManifestStats(checkOnly)),
  ];

  if (drifted.length === 0) {
    console.log('Ecosystem packages and RFC stats are up to date.');
    return;
  }

  if (checkOnly) {
    console.error(`Stale ecosystem metadata detected:\n${drifted.map((d) => `  - ${d}`).join('\n')}`);
    process.exit(1);
  }

  console.log(`Synchronized ${drifted.length} ecosystem metadata item(s):\n${drifted.join('\n')}`);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
