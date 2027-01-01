import { PORTFOLIO_UPSTREAM_DEFAULTS } from '../../../shared/config/index.ts';

/** npm search API payload slice returned by `registry.npmjs.org/-/v1/search`. */
export interface NpmSearchResponse {
  readonly objects?: ReadonlyArray<{
    readonly package?: {
      readonly name?: string;
      readonly version?: string;
      readonly description?: string;
      readonly links?: {
        readonly npm?: string;
        readonly repository?: string;
      };
    };
  }>;
}

/** Canonical npm package name tracked by the portfolio ecosystem discovery pipeline. */
export type TrackedPackageName =
  | `@build-once-spa/${string}`
  | `@openwebclient/${string}`
  | 'shared-browser-client-components';

/** Narrowed read-only map of tracked npm package names to resolved SemVer strings. */
export type PackageVersionMap = Readonly<Partial<Record<TrackedPackageName, string>>>;

/** Package record extracted from live npm search results for dynamic store discovery. */
export interface LiveDiscoveredPackage {
  readonly name: TrackedPackageName;
  readonly version: string;
  readonly description: string;
  readonly npmUrl: string;
  readonly githubUrl: string;
}

const BUILD_ONCE_REPO = PORTFOLIO_UPSTREAM_DEFAULTS.buildOnceRepoUrl;
const OPENCLIENT_REPO = PORTFOLIO_UPSTREAM_DEFAULTS.openClientRepoUrl;

/** Runtime guard verifying whether a package name belongs to the tracked portfolio npm scopes. */
export function isTrackedPackageName(name: string): name is TrackedPackageName {
  return (
    name.startsWith('@build-once-spa/') ||
    name.startsWith('@openwebclient/') ||
    name === 'shared-browser-client-components'
  );
}

function resolveRepositoryUrl(name: string, repoLink?: string): string {
  if (typeof repoLink === 'string' && repoLink.startsWith('https://github.com/')) {
    return repoLink;
  }

  return name.startsWith('@build-once-spa/') ? BUILD_ONCE_REPO : OPENCLIENT_REPO;
}

/** Collects a frozen `name -> version` map from `@build-once-spa` and `@openwebclient` npm search payloads. */
export function collectPackageVersions(
  bosSearch: NpmSearchResponse | null,
  owcSearch: NpmSearchResponse | null,
): PackageVersionMap | undefined {
  const versions: Partial<Record<TrackedPackageName, string>> = {};

  for (const response of [bosSearch, owcSearch]) {
    for (const entry of response?.objects ?? []) {
      const name = entry.package?.name;
      const version = entry.package?.version;
      if (
        typeof name === 'string' &&
        isTrackedPackageName(name) &&
        typeof version === 'string' &&
        version.length > 0
      ) {
        versions[name] = version;
      }
    }
  }

  return Object.keys(versions).length > 0 ? Object.freeze(versions) : undefined;
}

/** Collects normalized package metadata records from existing npm search payloads (`0` extra requests). */
export function collectDiscoveredPackages(
  bosSearch: NpmSearchResponse | null,
  owcSearch: NpmSearchResponse | null,
): ReadonlyArray<LiveDiscoveredPackage> | undefined {
  const seen = new Map<TrackedPackageName, LiveDiscoveredPackage>();

  for (const response of [bosSearch, owcSearch]) {
    for (const entry of response?.objects ?? []) {
      const pkg = entry.package;
      const name = pkg?.name;
      const version = pkg?.version;

      if (
        typeof name !== 'string' ||
        !isTrackedPackageName(name) ||
        typeof version !== 'string' ||
        version.length === 0 ||
        seen.has(name)
      ) {
        continue;
      }

      const npmUrl =
        typeof pkg?.links?.npm === 'string' && pkg.links.npm.startsWith('https://')
          ? pkg.links.npm
          : `https://www.npmjs.com/package/${name}`;

      seen.set(
        name,
        Object.freeze({
          name,
          version,
          description: typeof pkg?.description === 'string' ? pkg.description : '',
          npmUrl,
          githubUrl: resolveRepositoryUrl(name, pkg?.links?.repository),
        }),
      );
    }
  }

  return seen.size > 0 ? Object.freeze([...seen.values()]) : undefined;
}
