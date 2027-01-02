import type { LiveDiscoveredPackage, LiveEcosystemSnapshot } from './liveEcosystemClient.ts';
import { ECOSYSTEM_SCHEMA_FIELD } from './liveEcosystemSchema.ts';
import {
  isTrackedPackageName,
  type NpmSearchResponse,
  type PackageVersionMap,
  type TrackedPackageName,
} from './npmSearchParser.ts';

export { ECOSYSTEM_SCHEMA_FIELD } from './liveEcosystemSchema.ts';

const OPTIONAL_SNAPSHOT_COUNTS = Object.freeze([
  ECOSYSTEM_SCHEMA_FIELD.buildOncePackageCount,
  ECOSYSTEM_SCHEMA_FIELD.openclientPackageCount,
  ECOSYSTEM_SCHEMA_FIELD.totalPublishedPackages,
] as const);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function strField(rec: Record<string, unknown>, key: string): string | undefined {
  const val = rec[key];
  return typeof val === 'string' ? val : undefined;
}

function numField(rec: Record<string, unknown>, key: string): number | undefined {
  const val = rec[key];
  return typeof val === 'number' ? val : undefined;
}

/** Parses an upstream `rfc-manifest.json` payload without unsafe type assertions. */
export function parseRfcManifestPayload(
  raw: unknown,
): { readonly version?: string; readonly rules: ReadonlyArray<{ readonly rfc?: string }> } | null {
  if (!isRecord(raw)) return null;
  const rawRules = raw[ECOSYSTEM_SCHEMA_FIELD.rules];
  if (!Array.isArray(rawRules) || rawRules.length === 0) return null;

  const rules = rawRules.map((entry) => {
    const rfc = isRecord(entry) ? strField(entry, ECOSYSTEM_SCHEMA_FIELD.rfc) : undefined;
    return rfc !== undefined ? { rfc } : {};
  });
  const version = strField(raw, ECOSYSTEM_SCHEMA_FIELD.version);
  return version !== undefined ? { version, rules } : { rules };
}

/** Parses an npm search API response payload without unsafe type assertions. */
export function parseNpmSearchResponse(raw: unknown): NpmSearchResponse | null {
  if (!isRecord(raw)) return null;
  const rawObjects = raw[ECOSYSTEM_SCHEMA_FIELD.objects];
  if (!Array.isArray(rawObjects)) return null;

  const objects = rawObjects.map((obj) => {
    const pkg = isRecord(obj) ? obj[ECOSYSTEM_SCHEMA_FIELD.package] : undefined;
    if (!isRecord(pkg)) return {};

    const linksRaw = pkg[ECOSYSTEM_SCHEMA_FIELD.links];
    const linksRec = isRecord(linksRaw) ? linksRaw : null;
    const npm = linksRec ? strField(linksRec, ECOSYSTEM_SCHEMA_FIELD.npm) : undefined;
    const repository = linksRec ? strField(linksRec, ECOSYSTEM_SCHEMA_FIELD.repository) : undefined;

    const name = strField(pkg, ECOSYSTEM_SCHEMA_FIELD.name);
    const version = strField(pkg, ECOSYSTEM_SCHEMA_FIELD.version);
    const description = strField(pkg, ECOSYSTEM_SCHEMA_FIELD.description);

    return {
      package: {
        ...(name !== undefined ? { name } : {}),
        ...(version !== undefined ? { version } : {}),
        ...(description !== undefined ? { description } : {}),
        ...(linksRec ? { links: { ...(npm !== undefined ? { npm } : {}), ...(repository !== undefined ? { repository } : {}) } } : {}),
      },
    };
  });

  return { objects };
}

function parseDiscoveredList(raw: unknown): ReadonlyArray<LiveDiscoveredPackage> | undefined {
  if (!Array.isArray(raw)) return undefined;
  const items: LiveDiscoveredPackage[] = [];

  for (const item of raw) {
    if (!isRecord(item)) continue;
    const name = strField(item, ECOSYSTEM_SCHEMA_FIELD.name);
    const version = strField(item, ECOSYSTEM_SCHEMA_FIELD.version);
    const description = strField(item, ECOSYSTEM_SCHEMA_FIELD.description);

    const npmUrl = strField(item, ECOSYSTEM_SCHEMA_FIELD.npmUrl);
    const githubUrl = strField(item, ECOSYSTEM_SCHEMA_FIELD.githubUrl);
    if (name && isTrackedPackageName(name) && version !== undefined && description !== undefined && npmUrl !== undefined && githubUrl !== undefined) {
      items.push({ name, version, description, npmUrl, githubUrl });
    }
  }
  return items;
}

function collectPackageVersions(raw: unknown): PackageVersionMap | undefined {
  if (!isRecord(raw)) return undefined;
  const collected: Partial<Record<TrackedPackageName, string>> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (isTrackedPackageName(k) && typeof v === 'string' && v.length > 0) collected[k] = v;
  }
  return Object.keys(collected).length > 0 ? Object.freeze(collected) : undefined;
}

/** Parses a cached ecosystem snapshot entry from storage if valid and unexpired. */
export function parseCachedEcosystemSnapshot(
  rawJson: string,
  now: number,
  cacheTtlMs: number,
): LiveEcosystemSnapshot | null {
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!isRecord(parsed)) return null;
    const savedAt = numField(parsed, ECOSYSTEM_SCHEMA_FIELD.savedAt);
    if (savedAt === undefined || now - savedAt > cacheTtlMs) return null;

    const data = parsed[ECOSYSTEM_SCHEMA_FIELD.data];
    if (!isRecord(data)) return null;
    const activeRfcCount = numField(data, ECOSYSTEM_SCHEMA_FIELD.activeRfcCount);
    const executableRuleCount = numField(data, ECOSYSTEM_SCHEMA_FIELD.executableRuleCount);
    const latestManifestVersion = strField(data, ECOSYSTEM_SCHEMA_FIELD.latestManifestVersion);
    if (activeRfcCount === undefined || executableRuleCount === undefined || latestManifestVersion === undefined) return null;

    const packageVersions = collectPackageVersions(data[ECOSYSTEM_SCHEMA_FIELD.packageVersions]);
    const discoveredPackages = parseDiscoveredList(data[ECOSYSTEM_SCHEMA_FIELD.discoveredPackages]);
    const optionalCounts: Partial<Record<(typeof OPTIONAL_SNAPSHOT_COUNTS)[number], number>> = {};

    for (const key of OPTIONAL_SNAPSHOT_COUNTS) {
      const val = numField(data, key);
      if (val !== undefined) optionalCounts[key] = val;
    }
    return {
      activeRfcCount,
      executableRuleCount,
      latestManifestVersion,
      ...optionalCounts,
      ...(packageVersions ? { packageVersions } : {}),
      ...(discoveredPackages ? { discoveredPackages } : {}),
    };
  } catch {
    return null;
  }
}
