import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readEcosystemSyncEnv } from './config/defaults.ts';
import { discoverLiveNpmPackages } from './npmScopeDiscovery.ts';
import {
  discoverWorkspacePackages,
  pullOpenClientCustomElementCount,
  pullUpstreamRfcMetrics,
  type DiscoveredPackageRecord,
} from './upstreamEcosystemSources.ts';
import { fetchLatestNpmVersion } from './upstreamHttp.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const PACKAGES_FILE = path.join(REPO_ROOT, 'src', 'shared', 'data', 'packagesData.ts');
const OPENCLIENT_PACKAGES_FILE = path.join(REPO_ROOT, 'src', 'shared', 'data', 'openclientPackagesData.ts');
const RFC_STATS_FILE = path.join(REPO_ROOT, 'src', 'shared', 'data', 'ecosystemStats.ts');

const CURATED_LABELS: Readonly<Record<string, string>> = Object.freeze({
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

const escapeSingle = (val: string): string => val.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

function insertDiscoveredPackages(
  raw: string,
  constName: 'BUILD_ONCE_PACKAGES' | 'OPENCLIENT_PACKAGES',
  repoConst: 'BUILD_ONCE_REPO' | 'OPENCLIENT_REPO',
  discovered: ReadonlyArray<DiscoveredPackageRecord>,
): { updated: string; added: string[] } {
  const added: string[] = [];
  const startIdx = raw.indexOf(`export const ${constName}: ReadonlyArray<PublishedNpmPackage> = Object.freeze([`);
  const endIdx = startIdx >= 0 ? raw.indexOf('\n]);', startIdx) : -1;
  if (startIdx < 0 || endIdx < 0) return { updated: raw, added };

  const existing = new Set([...raw.matchAll(/makePkg\('([^']+)'/g)].map((m) => m[1]));
  const insertions: string[] = [];
  for (const rec of discovered) {
    if (existing.has(rec.name)) continue;

    const label = CURATED_LABELS[rec.name] ?? 'Published Platform Package';
    const summary = rec.description || 'Published workspace package synchronized automatically from upstream.';
    const gh = rec.directory ? `\`\${${repoConst}}/tree/main/${rec.directory}\`` : repoConst;

    insertions.push(`  makePkg('${escapeSingle(rec.name)}', '${escapeSingle(rec.version)}', '${escapeSingle(summary)}',\n    '${escapeSingle(label)}', ${gh}),`);
    added.push(`${rec.name}@${rec.version} (discovered from upstream)`);
  }

  const updated = insertions.length > 0 ? `${raw.slice(0, endIdx)}\n${insertions.join('\n')}${raw.slice(endIdx)}` : raw;
  return { updated, added };
}

async function syncVersionsInText(
  raw: string,
  versionMap: ReadonlyMap<string, string>,
): Promise<{ updated: string; drifted: string[] }> {
  let updated = raw;
  const drifted: string[] = [];
  for (const match of [...raw.matchAll(/makePkg\('([^']+)',\s*'([^']+)'/g)]) {
    const [, name, current] = match;
    if (!name || !current) continue;
    const latest = versionMap.get(name) ?? (await fetchLatestNpmVersion(name));
    if (!latest || latest === current) continue;
    drifted.push(`${name}: ${current} -> ${latest}`);
    updated = updated.replace(`makePkg('${name}', '${current}'`, `makePkg('${name}', '${latest}'`);
  }
  return { updated, drifted };
}

/** Synchronizes `packagesData.ts` and `openclientPackagesData.ts` with published npm package versions. */
export async function syncPackagesFile(checkOnly: boolean): Promise<string[]> {
  let bosRaw = await fs.readFile(PACKAGES_FILE, 'utf8');
  let owcRaw = await fs.readFile(OPENCLIENT_PACKAGES_FILE, 'utf8');

  const { platformDir, openclientDir } = readEcosystemSyncEnv();
  const [bosWs, owcWs, bosNpm, owcNpm] = await Promise.all([
    discoverWorkspacePackages(platformDir, false),
    discoverWorkspacePackages(openclientDir, true),
    discoverLiveNpmPackages('@build-once-spa'),
    discoverLiveNpmPackages('@openwebclient'),
  ]);
  const bosList = bosWs.length > 0 ? bosWs : bosNpm;
  const owcList = owcWs.length > 0 ? owcWs : owcNpm;

  const bosIns = insertDiscoveredPackages(bosRaw, 'BUILD_ONCE_PACKAGES', 'BUILD_ONCE_REPO', bosList);
  const owcIns = insertDiscoveredPackages(owcRaw, 'OPENCLIENT_PACKAGES', 'OPENCLIENT_REPO', owcList);
  bosRaw = bosIns.updated;
  owcRaw = owcIns.updated;

  const versionMap = new Map([...bosList, ...owcList].map((r) => [r.name, r.version]));
  const [bosVer, owcVer] = await Promise.all([
    syncVersionsInText(bosRaw, versionMap),
    syncVersionsInText(owcRaw, versionMap),
  ]);

  const drifted = [...bosIns.added, ...owcIns.added, ...bosVer.drifted, ...owcVer.drifted];
  if (!checkOnly) {
    if (bosIns.added.length > 0 || bosVer.drifted.length > 0) await fs.writeFile(PACKAGES_FILE, bosVer.updated, 'utf8');
    if (owcIns.added.length > 0 || owcVer.drifted.length > 0) await fs.writeFile(OPENCLIENT_PACKAGES_FILE, owcVer.updated, 'utf8');
  }
  return drifted;
}

/** Synchronizes `src/shared/data/ecosystemStats.ts` with upstream RFC and custom-element counts. */
export async function syncStatsFile(checkOnly: boolean): Promise<string[]> {
  const { rfcDir, openclientDir } = readEcosystemSyncEnv();
  const [rfc, wcCount] = await Promise.all([
    pullUpstreamRfcMetrics(rfcDir),
    pullOpenClientCustomElementCount(openclientDir),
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
