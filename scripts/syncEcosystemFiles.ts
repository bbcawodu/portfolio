import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  discoverWorkspacePackages,
  pullOpenClientCustomElementCount,
  pullUpstreamRfcMetrics,
  type DiscoveredPackageRecord,
} from './upstreamEcosystemSources.ts';
import { fetchLatestNpmVersion } from './upstreamHttp.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const PACKAGES_FILE = path.join(REPO_ROOT, 'src', 'data', 'packagesData.ts');
const RFC_STATS_FILE = path.join(REPO_ROOT, 'src', 'data', 'ecosystemStats.ts');
const PLATFORM_DIR = (process.env['ECOSYSTEM_PLATFORM_DIR'] ?? '').trim();
const OPENCLIENT_DIR = (process.env['ECOSYSTEM_OPENCLIENT_DIR'] ?? '').trim();
const RFC_DIR = (process.env['ECOSYSTEM_RFC_DIR'] ?? '').trim();

const CURATED_VALUE_LABELS: Readonly<Record<string, string>> = Object.freeze({
  '@build-once-spa/agentic': 'Context Sync, Tool Floor & Cost Router',
  '@build-once-spa/governance': '5-State Delivery FSM & AI Gates',
  '@build-once-spa/runtime-base-path': 'Zero Per-Env Rebuilds',
  '@build-once-spa/vite': 'Drop-In Vite Build-Once Adapter',
  '@build-once-spa/react': 'React Runtime Subpath Routing',
  '@build-once-spa/vue': 'Vue 3 Runtime Subpath Routing',
  '@build-once-spa/cdk-spa-preview': 'Optional AWS Preview Adapter ($8/mo)',
  '@build-once-spa/deploy-cli': 'SHA Stamp & Post-Deploy Live Verify',
  '@build-once-spa/npm-publisher': 'Topological Multi-Package Publish',
});

function escapeSingle(val: string): string {
  return val.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

function insertDiscoveredPackages(
  raw: string,
  constName: 'BUILD_ONCE_PACKAGES' | 'OPENCLIENT_PACKAGES',
  repoConst: 'BUILD_ONCE_REPO' | 'OPENCLIENT_REPO',
  discovered: ReadonlyArray<DiscoveredPackageRecord>,
): { updated: string; added: string[] } {
  const added: string[] = [];
  let updated = raw;
  const marker = `export const ${constName}: ReadonlyArray<PublishedNpmPackage> = Object.freeze([`;
  const startIdx = updated.indexOf(marker);
  if (startIdx < 0) return { updated, added };

  const endIdx = updated.indexOf('\n]);', startIdx);
  if (endIdx < 0) return { updated, added };

  const existingNames = new Set([...updated.matchAll(/makePkg\('([^']+)'/g)].map((m) => m[1]));
  const insertions: string[] = [];

  for (const rec of discovered) {
    if (existingNames.has(rec.name)) continue;

    const label = CURATED_VALUE_LABELS[rec.name] ?? 'Published Platform Package';
    const summary = rec.description || 'Published workspace package synchronized automatically from upstream.';
    const ghExpr = rec.directory ? `\`\${${repoConst}}/tree/main/${rec.directory}\`` : repoConst;
    insertions.push(
      `  makePkg('${escapeSingle(rec.name)}', '${escapeSingle(rec.version)}',\n` +
        `    '${escapeSingle(summary)}',\n` +
        `    '${escapeSingle(label)}', ${ghExpr}),`,
    );
    added.push(`${rec.name}@${rec.version} (discovered from upstream)`);
  }

  if (insertions.length > 0) {
    updated = `${updated.slice(0, endIdx)}\n${insertions.join('\n')}${updated.slice(endIdx)}`;
  }

  return { updated, added };
}

/** Synchronizes `src/data/packagesData.ts` with published npm package versions. */
export async function syncPackagesFile(checkOnly: boolean): Promise<string[]> {
  let updated = await fs.readFile(PACKAGES_FILE, 'utf8');
  const drifted: string[] = [];

  const [bosDiscovered, owcDiscovered] = await Promise.all([
    discoverWorkspacePackages(PLATFORM_DIR, false),
    discoverWorkspacePackages(OPENCLIENT_DIR, true),
  ]);

  const bosRes = insertDiscoveredPackages(updated, 'BUILD_ONCE_PACKAGES', 'BUILD_ONCE_REPO', bosDiscovered);
  updated = bosRes.updated;
  drifted.push(...bosRes.added);

  const owcRes = insertDiscoveredPackages(updated, 'OPENCLIENT_PACKAGES', 'OPENCLIENT_REPO', owcDiscovered);
  updated = owcRes.updated;
  drifted.push(...owcRes.added);

  const versionMap = new Map([...bosDiscovered, ...owcDiscovered].map((r) => [r.name, r.version]));
  const entries = [...updated.matchAll(/makePkg\('([^']+)',\s*'([^']+)'/g)];

  for (const match of entries) {
    const name = match[1];
    const current = match[2];
    if (!name || !current) continue;

    const latest = versionMap.get(name) ?? (await fetchLatestNpmVersion(name));
    if (!latest || latest === current) continue;

    drifted.push(`${name}: ${current} -> ${latest}`);
    updated = updated.replace(`makePkg('${name}', '${current}'`, `makePkg('${name}', '${latest}'`);
  }

  if (drifted.length > 0 && !checkOnly) await fs.writeFile(PACKAGES_FILE, updated, 'utf8');
  return drifted;
}

/** Synchronizes `src/data/ecosystemStats.ts` with upstream RFC and custom-element counts. */
export async function syncStatsFile(checkOnly: boolean): Promise<string[]> {
  const [rfc, wcCount] = await Promise.all([
    pullUpstreamRfcMetrics(RFC_DIR),
    pullOpenClientCustomElementCount(OPENCLIENT_DIR),
  ]);
  if (!rfc) return [];

  const currentRaw = await fs.readFile(RFC_STATS_FILE, 'utf8');
  const existingWc = /openclientCustomElementCount:\s*(\d+)/.exec(currentRaw)?.[1];
  const customElementCount = wcCount ?? (existingWc ? Number(existingWc) : 66);

  const nextRaw = [
    '/** Single-source executable RFC & upstream ecosystem counts synchronized automatically by `npm run sync:ecosystem`. */',
    'export const ECOSYSTEM_RFC_STATS = Object.freeze({',
    `  activeRfcCount: ${rfc.activeRfcCount},`,
    `  executableRuleCount: ${rfc.executableRuleCount},`,
    `  latestManifestVersion: '${rfc.latestManifestVersion}',`,
    `  openclientCustomElementCount: ${customElementCount},`,
    `  postMortemCount: ${rfc.postMortemCount},`,
    '});',
    '',
    'export const ACTIVE_RFC_COUNT = ECOSYSTEM_RFC_STATS.activeRfcCount;',
    'export const EXECUTABLE_RFC_RULE_COUNT = ECOSYSTEM_RFC_STATS.executableRuleCount;',
    'export const LATEST_RFC_MANIFEST_VERSION = ECOSYSTEM_RFC_STATS.latestManifestVersion;',
    'export const OPENCLIENT_CUSTOM_ELEMENT_COUNT = ECOSYSTEM_RFC_STATS.openclientCustomElementCount;',
    'export const POST_MORTEM_COUNT = ECOSYSTEM_RFC_STATS.postMortemCount;',
    '',
  ].join('\n');

  if (currentRaw.trim() === nextRaw.trim()) return [];
  if (!checkOnly) await fs.writeFile(RFC_STATS_FILE, nextRaw, 'utf8');

  return [
    `engineering-rfcs manifest: ${rfc.activeRfcCount} RFCs / ${rfc.executableRuleCount} rules (${rfc.latestManifestVersion}), ${rfc.postMortemCount} PMs, ${customElementCount} Web Components`,
  ];
}
