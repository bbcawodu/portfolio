import type { LiveDiscoveredPackage, LiveEcosystemSnapshot } from './liveEcosystemClient.ts';
import {
  isTrackedPackageName,
  type NpmSearchResponse,
  type PackageVersionMap,
  type TrackedPackageName,
} from './npmSearchParser.ts';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Parses an upstream `rfc-manifest.json` payload without unsafe type assertions. */
export function parseRfcManifestPayload(
  raw: unknown,
): { readonly version?: string; readonly rules: ReadonlyArray<{ readonly rfc?: string }> } | null {
  if (!isRecord(raw) || !Array.isArray(raw['rules']) || raw['rules'].length === 0) return null;
  const rules = raw['rules'].map((entry) => {
    if (!isRecord(entry)) return {};
    const rfc = entry['rfc'];
    return typeof rfc === 'string' ? { rfc } : {};
  });
  const version = raw['version'];
  return typeof version === 'string' ? { version, rules } : { rules };
}

/** Parses an npm search API response payload without unsafe type assertions. */
export function parseNpmSearchResponse(raw: unknown): NpmSearchResponse | null {
  if (!isRecord(raw) || !Array.isArray(raw['objects'])) return null;

  const objects = raw['objects'].map((obj) => {
    if (!isRecord(obj) || !isRecord(obj['package'])) return {};

    const p = obj['package'];
    const linksRaw = isRecord(p['links']) ? p['links'] : null;
    const links = linksRaw
      ? {
          ...(typeof linksRaw['npm'] === 'string' ? { npm: linksRaw['npm'] } : {}),
          ...(typeof linksRaw['repository'] === 'string' ? { repository: linksRaw['repository'] } : {}),
        }
      : undefined;

    return {
      package: {
        ...(typeof p['name'] === 'string' ? { name: p['name'] } : {}),
        ...(typeof p['version'] === 'string' ? { version: p['version'] } : {}),
        ...(typeof p['description'] === 'string' ? { description: p['description'] } : {}),
        ...(links ? { links } : {}),
      },
    };
  });

  return { objects };
}

function parseDiscoveredList(raw: unknown): ReadonlyArray<LiveDiscoveredPackage> | undefined {
  if (!Array.isArray(raw)) return undefined;

  const items: LiveDiscoveredPackage[] = [];
  for (const item of raw) {
    if (
      isRecord(item) &&
      typeof item['name'] === 'string' &&
      isTrackedPackageName(item['name']) &&
      typeof item['version'] === 'string' &&
      typeof item['description'] === 'string' &&
      typeof item['npmUrl'] === 'string' &&
      typeof item['githubUrl'] === 'string'
    ) {
      items.push({
        name: item['name'],
        version: item['version'],
        description: item['description'],
        npmUrl: item['npmUrl'],
        githubUrl: item['githubUrl'],
      });
    }
  }

  return items;
}

/** Parses a cached ecosystem snapshot entry from storage if valid and unexpired. */
export function parseCachedEcosystemSnapshot(
  rawJson: string,
  now: number,
  cacheTtlMs: number,
): LiveEcosystemSnapshot | null {
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!isRecord(parsed) || typeof parsed['savedAt'] !== 'number' || now - parsed['savedAt'] > cacheTtlMs) {
      return null;
    }

    const data = parsed['data'];
    if (
      !isRecord(data) ||
      typeof data['activeRfcCount'] !== 'number' ||
      typeof data['executableRuleCount'] !== 'number' ||
      typeof data['latestManifestVersion'] !== 'string'
    ) {
      return null;
    }

    const pkgVersionsRaw = data['packageVersions'];
    let packageVersions: PackageVersionMap | undefined;

    if (isRecord(pkgVersionsRaw)) {
      const collected: Partial<Record<TrackedPackageName, string>> = {};
      for (const [k, v] of Object.entries(pkgVersionsRaw)) {
        if (isTrackedPackageName(k) && typeof v === 'string' && v.length > 0) {
          collected[k] = v;
        }
      }
      if (Object.keys(collected).length > 0) {
        packageVersions = Object.freeze(collected);
      }
    }

    const discoveredPackages = parseDiscoveredList(data['discoveredPackages']);

    return {
      activeRfcCount: data['activeRfcCount'],
      executableRuleCount: data['executableRuleCount'],
      latestManifestVersion: data['latestManifestVersion'],
      ...(typeof data['buildOncePackageCount'] === 'number' ? { buildOncePackageCount: data['buildOncePackageCount'] } : {}),
      ...(typeof data['openclientPackageCount'] === 'number' ? { openclientPackageCount: data['openclientPackageCount'] } : {}),
      ...(typeof data['totalPublishedPackages'] === 'number' ? { totalPublishedPackages: data['totalPublishedPackages'] } : {}),
      ...(packageVersions ? { packageVersions } : {}),
      ...(discoveredPackages ? { discoveredPackages } : {}),
    };
  } catch {
    return null;
  }
}
