/** Frozen JSON schema field names for upstream ecosystem APIs and cached snapshots. */
export const ECOSYSTEM_SCHEMA_FIELD = Object.freeze({
  version: 'version', rules: 'rules', rfc: 'rfc',
  objects: 'objects', package: 'package', links: 'links', npm: 'npm', repository: 'repository',
  name: 'name', description: 'description', savedAt: 'savedAt', data: 'data',
  activeRfcCount: 'activeRfcCount', executableRuleCount: 'executableRuleCount',
  latestManifestVersion: 'latestManifestVersion', buildOncePackageCount: 'buildOncePackageCount',
  openclientPackageCount: 'openclientPackageCount', totalPublishedPackages: 'totalPublishedPackages',
  packageVersions: 'packageVersions', discoveredPackages: 'discoveredPackages',
  npmUrl: 'npmUrl', githubUrl: 'githubUrl',
} as const);
