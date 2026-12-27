import fs from 'node:fs';
import { PORTFOLIO_UPSTREAM_DEFAULTS } from '#src/shared/config/index.js';

/** Environment overrides for `scripts/sync-ecosystem-manifest.ts` and `upstreamEcosystemSources.ts`. */
export interface EcosystemSyncEnv {
  readonly platformDir: string;
  readonly openclientDir: string;
  readonly rfcDir: string;
  readonly rfcManifestUrl: string;
}

/** Environment inputs for `scripts/dispatch-root-deploy.ts`. */
export interface RootDeployDispatchEnv {
  readonly sha: string;
  readonly appId?: string;
  readonly privateKeyPem?: string;
  readonly fallbackToken?: string;
  readonly outputPath?: string;
}

const DEFAULT_CHROME_CANDIDATES: readonly string[] = [
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
];

/** Reads optional `GITHUB_TOKEN` used to raise GitHub API rate limits during metadata sync. */
export function readGithubToken(): string {
  return (process.env['GITHUB_TOKEN'] ?? '').trim();
}

/** Resolves upstream RFC manifest URL override or falls back to composition-root default. */
export function readRfcManifestUrl(): string {
  return process.env['RFC_MANIFEST_URL'] ?? PORTFOLIO_UPSTREAM_DEFAULTS.rfcManifestUrl;
}

/** Reads explicit local repository directory overrides and manifest URL for ecosystem sync scripts. */
export function readEcosystemSyncEnv(): EcosystemSyncEnv {
  return {
    platformDir: (process.env['ECOSYSTEM_PLATFORM_DIR'] ?? '').trim(),
    openclientDir: (process.env['ECOSYSTEM_OPENCLIENT_DIR'] ?? '').trim(),
    rfcDir: (process.env['ECOSYSTEM_RFC_DIR'] ?? '').trim(),
    rfcManifestUrl: readRfcManifestUrl(),
  };
}

/** Reads CI environment credentials and commit SHA for `dispatch-root-deploy.ts`. */
export function readDispatchDeployEnv(): RootDeployDispatchEnv {
  const appId = process.env['GOV_APP_ID'];
  const privateKeyPem = process.env['GOV_APP_PRIVATE_KEY'];
  const fallbackToken = process.env['SYNC_TOKEN'];
  const outputPath = process.env['GITHUB_OUTPUT'];

  return {
    sha: process.env['GITHUB_SHA'] ?? 'manual',
    ...(typeof appId === 'string' ? { appId } : {}),
    ...(typeof privateKeyPem === 'string' ? { privateKeyPem } : {}),
    ...(typeof fallbackToken === 'string' ? { fallbackToken } : {}),
    ...(typeof outputPath === 'string' ? { outputPath } : {}),
  };
}

/** Locates an available Chrome or Chromium binary on macOS or Linux CI runners. */
export function resolveChromeExecutablePath(preferredEnvVar: 'CHROME_PATH' | 'CHROME_BIN' = 'CHROME_PATH'): string {
  const envCandidate = process.env[preferredEnvVar];
  const paths = [envCandidate, ...DEFAULT_CHROME_CANDIDATES].filter((p): p is string => Boolean(p));

  for (const candidate of paths) {
    if (fs.existsSync(candidate)) return candidate;
  }

  throw new Error(`No Chrome/Chromium binary found (checked ${preferredEnvVar} and standard locations)`);
}
