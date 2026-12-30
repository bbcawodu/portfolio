import { PORTFOLIO_UPSTREAM_DEFAULTS } from '../config/index.ts';

/** Published npm package metadata with value framing plus direct npmjs.com and GitHub source links. */
export interface PublishedNpmPackage {
  name: string;
  version: string;
  valueLabel: string;
  npmUrl: string;
  githubUrl: string;
  summary: string;
}

export const BUILD_ONCE_REPO = PORTFOLIO_UPSTREAM_DEFAULTS.buildOnceRepoUrl;
export const OPENCLIENT_REPO = PORTFOLIO_UPSTREAM_DEFAULTS.openClientRepoUrl;

/** Builds a direct, clickable npmjs.com URL for any scoped or unscoped package name. */
export function npmPackageUrl(pkgName: string): string {
  return `https://www.npmjs.com/package/${pkgName}`;
}

/** Constructs a normalized `PublishedNpmPackage` entry for static catalog modules. */
export function makePkg(
  name: string,
  version: string,
  summary: string,
  valueLabel: string,
  githubUrl: string,
): PublishedNpmPackage {
  return { name, version, valueLabel, npmUrl: npmPackageUrl(name), githubUrl, summary };
}
