#!/usr/bin/env node
/**
 * Dispatches `portfolio-updated` repository_dispatch to `bbcawodu/bbcawodu.github.io`
 * after `bbcawodu/portfolio@main` deploys so the root domain (`https://bbcawodu.github.io/`)
 * updates immediately instead of waiting on GitHub Actions' throttled schedule cron.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { PORTFOLIO_UPSTREAM_DEFAULTS } from '../src/config/index.ts';

/** Minimal HTTP response contract supporting dependency-injected unit tests. */
export interface DispatchResponseLike {
  readonly ok: boolean;
  readonly status: number;
  json(): Promise<unknown>;
  text(): Promise<string>;
}

/** Minimal fetch signature for root-domain dispatch calls. */
export type DispatchFetchLike = (
  url: string,
  init?: { readonly method?: string; readonly headers?: Record<string, string>; readonly body?: string },
) => Promise<DispatchResponseLike>;

/** Configuration inputs for `dispatchRootPortfolioDeploy`. */
export interface RootDeployDispatchOptions {
  readonly targetRepo?: string;
  readonly sha: string;
  readonly appId?: string;
  readonly privateKeyPem?: string;
  readonly fallbackToken?: string;
  readonly apiBaseUrl?: string;
  readonly fetchImpl?: DispatchFetchLike;
}

/** Structured outcome returned by `dispatchRootPortfolioDeploy`. */
export interface RootDeployDispatchResult {
  readonly dispatched: boolean;
  readonly status?: number;
  readonly reason: string;
}

function toBase64Url(input: Buffer | string): string {
  return Buffer.from(input).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function normalizePem(raw: string): string {
  const trimmed = raw.trim();
  return trimmed.includes('\\n') && !trimmed.includes('\n') ? trimmed.replace(/\\n/g, '\n').trim() : trimmed;
}

function signAppJwt(appId: string, privateKeyPem: string): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = toBase64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = toBase64Url(JSON.stringify({ iat: nowSec - 60, exp: nowSec + 540, iss: appId.trim() }));
  const signingInput = `${header}.${payload}`;
  const sig = crypto.createSign('RSA-SHA256').update(signingInput).end().sign(normalizePem(privateKeyPem));
  return `${signingInput}.${toBase64Url(sig)}`;
}

function readObjectProp(raw: unknown, key: string): unknown {
  return typeof raw === 'object' && raw !== null ? Reflect.get(raw, key) : undefined;
}

async function resolveBearerToken(
  options: RootDeployDispatchOptions,
  apiBase: string,
  targetRepo: string,
  fetchFn: DispatchFetchLike,
): Promise<{ token: string | null; reason?: string }> {
  if (options.appId?.trim() && options.privateKeyPem?.trim()) {
    const jwt = signAppJwt(options.appId, options.privateKeyPem);
    const headers = { Authorization: `Bearer ${jwt}`, Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-root-sync' };
    const instRes = await fetchFn(`${apiBase}/repos/${targetRepo}/installation`, { method: 'GET', headers });
    if (!instRes.ok) {
      return { token: null, reason: `GitHub App installation lookup for ${targetRepo} returned HTTP ${instRes.status}; grant App access to ${targetRepo} for instant root sync.` };
    }

    const instId = readObjectProp(await instRes.json(), 'id');
    const tokRes = await fetchFn(`${apiBase}/app/installations/${typeof instId === 'number' ? instId : ''}/access_tokens`, { method: 'POST', headers });
    if (!tokRes.ok) {
      return { token: null, reason: `GitHub App token mint failed with HTTP ${tokRes.status}.` };
    }

    const tok = readObjectProp(await tokRes.json(), 'token');
    if (typeof tok === 'string' && tok.length > 0) return { token: tok };
  }

  if (options.fallbackToken?.trim()) return { token: options.fallbackToken.trim() };
  return { token: null, reason: 'No GOV_APP_ID/GOV_APP_PRIVATE_KEY or SYNC_TOKEN configured; skipping instant root dispatch.' };
}

/** Sends `repository_dispatch` (`portfolio-updated`) to trigger immediate root-domain Pages deployment. */
export async function dispatchRootPortfolioDeploy(
  options: RootDeployDispatchOptions,
): Promise<RootDeployDispatchResult> {
  const targetRepo = options.targetRepo ?? PORTFOLIO_UPSTREAM_DEFAULTS.rootDeployRepo;
  const apiBase = (options.apiBaseUrl ?? 'https://api.github.com').replace(/\/+$/, '');
  const fetchFn: DispatchFetchLike = options.fetchImpl ?? ((url, init) => fetch(url, init));

  const auth = await resolveBearerToken(options, apiBase, targetRepo, fetchFn);
  if (!auth.token) return { dispatched: false, reason: auth.reason ?? 'Missing auth token.' };

  const res = await fetchFn(`${apiBase}/repos/${targetRepo}/dispatches`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${auth.token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': 'portfolio-root-sync',
    },
    body: JSON.stringify({ event_type: 'portfolio-updated', client_payload: { sha: options.sha } }),
  });

  if (res.status === 204 || res.ok) {
    return { dispatched: true, status: res.status, reason: `Dispatched portfolio-updated to ${targetRepo}.` };
  }

  const detail = (await res.text()).slice(0, 160);
  return { dispatched: false, status: res.status, reason: `Dispatch to ${targetRepo} failed (HTTP ${res.status}): ${detail}` };
}

async function runCli(): Promise<void> {
  const sha = process.env['GITHUB_SHA'] ?? 'manual';
  const appId = process.env['GOV_APP_ID'];
  const privateKeyPem = process.env['GOV_APP_PRIVATE_KEY'];
  const fallbackToken = process.env['SYNC_TOKEN'];
  const result = await dispatchRootPortfolioDeploy({
    sha,
    ...(typeof appId === 'string' ? { appId } : {}),
    ...(typeof privateKeyPem === 'string' ? { privateKeyPem } : {}),
    ...(typeof fallbackToken === 'string' ? { fallbackToken } : {}),
  });

  const outputPath = process.env['GITHUB_OUTPUT'];
  if (outputPath) fs.appendFileSync(outputPath, `dispatched=${String(result.dispatched)}\n`, 'utf8');
  if (!result.dispatched) console.log(`::warning::${result.reason}`);
  console.log(JSON.stringify(result));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runCli().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
