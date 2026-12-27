import fs from 'node:fs';
import { PORTFOLIO_UPSTREAM_DEFAULTS } from '../../src/config/index.ts';
import type { ExternalMetadataOutcome, LiveOriginNetworkTracker } from './liveOriginNetworkTracker.ts';
import {
  parseVersionManifest,
  type LiveVersionManifest,
  type RouteAuditResult,
} from './verifyLiveOriginParsers.ts';

/** Reads a CLI `--flag value` argument with a deterministic fallback. */
export function argValue(flag: string, fallback = ''): string {
  const idx = process.argv.indexOf(flag);
  const val = idx >= 0 ? process.argv[idx + 1] : undefined;
  return val ? val : fallback;
}

/** Parses a bounded integer CLI argument with minimum enforcement. */
export function numericArg(flag: string, fallback: number, min: number): number {
  const parsed = Number(argValue(flag, String(fallback)));
  return Number.isFinite(parsed) && parsed >= min ? Math.floor(parsed) : fallback;
}

/** Resolves runtime configuration flags for `verify-live-origin`. */
export const VERIFY_ORIGIN_CONFIG = Object.freeze({
  targetUrl: argValue('--url', PORTFOLIO_UPSTREAM_DEFAULTS.canonicalSiteUrl).replace(/\/?$/, '/'),
  expectedSha: argValue('--expected-sha', ''),
  retries: Number(argValue('--retry-attempts', '12')),
  retryDelayMs: Number(argValue('--retry-delay-ms', '5000')),
  chromeStartupTimeoutMs: numericArg('--chrome-startup-timeout-ms', 30000, 1000),
  chromeStartupAttempts: numericArg('--chrome-startup-attempts', 3, 1),
  chromeStartupRetryDelayMs: numericArg('--chrome-startup-retry-delay-ms', 1500, 0),
  externalMetadataRetries: numericArg('--external-metadata-retries', 3, 0),
  externalMetadataRetryBaseMs: numericArg('--external-metadata-retry-base-ms', 500, 0),
});

/** Locates an available Chrome or Chromium binary on macOS or Linux CI runners. */
export function findChromeBinary(): string {
  const paths = [
    process.env['CHROME_PATH'],
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter((p): p is string => Boolean(p));

  for (const p of paths) if (fs.existsSync(p)) return p;
  throw new Error('No Chrome/Chromium binary found for post-deploy regression');
}

/** Polls `/version.json` until HTTP 200 and optional `expectedSha` match or retries exhaust. */
export async function waitForVersionManifest(): Promise<LiveVersionManifest> {
  const { targetUrl, expectedSha, retries, retryDelayMs } = VERIFY_ORIGIN_CONFIG;
  let lastError = 'version.json not checked';

  for (let i = 1; i <= retries; i += 1) {
    try {
      const res = await fetch(`${targetUrl}version.json`, { cache: 'no-store' });
      if (res.status === 200) {
        const json = parseVersionManifest(await res.json());
        const sha = String(json.commitSha ?? '');
        if (!expectedSha || sha.toLowerCase().startsWith(expectedSha.slice(0, 8).toLowerCase())) return json;
        lastError = `SHA mismatch (${i}/${retries}): expected ${expectedSha.slice(0, 8)}, got ${sha.slice(0, 8)}`;
      } else {
        lastError = `HTTP ${res.status} (${i}/${retries})`;
      }
    } catch (err: unknown) {
      lastError = `${err instanceof Error ? err.message : String(err)} (${i}/${retries})`;
    }
    if (i < retries) await new Promise<void>((r) => setTimeout(r, retryDelayMs));
  }
  throw new Error(`version.json check failed: ${lastError}`);
}

/** Appends desktop or mobile route containment, hydration, and animation failures. */
export function appendRouteAuditFailures(
  failures: string[],
  relRoute: string,
  viewport: 'desktop' | 'mobile',
  audit: RouteAuditResult | undefined,
): void {
  if (viewport === 'desktop' && (!audit || audit.len < 100)) {
    failures.push(`/${relRoute} DOM under-hydrated (len=${audit?.len ?? 0})`);
  }

  if (audit && audit.overflow > 1) failures.push(`/${relRoute} ${viewport} overflow ${audit.overflow}px`);
  if (viewport === 'desktop' && audit?.svgLeaks.length) failures.push(`/${relRoute} desktop SVG leaks: ${audit.svgLeaks.join('; ')}`);

  if (audit?.htmlEscapes.length) failures.push(`/${relRoute} ${viewport} HTML escapes: ${audit.htmlEscapes.join('; ')}`);
  if (audit?.stuckOpacity.length) failures.push(`/${relRoute} ${viewport} stuck opacity: ${audit.stuckOpacity.join('; ')}`);
}

/** Resolves third-party metadata retries and records unrecovered external failures. */
export async function resolveExternalMetadataFailures(
  tracker: LiveOriginNetworkTracker,
  failures: string[],
): Promise<ExternalMetadataOutcome[]> {
  const outcomes = await tracker.resolveExternalMetadata({
    maxRetries: VERIFY_ORIGIN_CONFIG.externalMetadataRetries,
    baseDelayMs: VERIFY_ORIGIN_CONFIG.externalMetadataRetryBaseMs,
    onRetry: (ev) => console.warn(`[verify-live-origin] retrying ${ev.method} ${ev.url} (${ev.attempt}/${ev.maxRetries})`),
  });

  for (const outcome of outcomes) {
    if (!outcome.recovered) {
      failures.push(`External metadata failure (${outcome.failureReason ?? 'retries exhausted'}): ${outcome.initialStatus} ${outcome.method} ${outcome.url}`);
    }
  }

  return outcomes;
}
