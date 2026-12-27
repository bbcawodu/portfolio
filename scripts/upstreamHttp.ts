import fs from 'node:fs/promises';
import { readGithubToken } from './config/defaults.ts';

function buildHeaders(): Record<string, string> {
  const token = readGithubToken();
  return token ? { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' } : {};
}

/** Fetches unknown JSON with an explicit abort timeout and optional GitHub auth header. */
export async function fetchUnknownJsonWithTimeout(url: string, timeoutMs = 5000): Promise<unknown | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, { signal: controller.signal, headers: buildHeaders() });
    return res.ok ? ((await res.json()) as unknown) : null;
  } catch (err: unknown) {
    console.warn(`[upstreamHttp] JSON request failed for ${url}:`, err instanceof Error ? err.message : String(err));
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Fetches UTF-8 text with an explicit abort timeout and optional GitHub auth header. */
export async function fetchTextWithTimeout(url: string, timeoutMs = 5000): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, { signal: controller.signal, headers: buildHeaders() });
    return res.ok ? await res.text() : null;
  } catch (err: unknown) {
    console.warn(`[upstreamHttp] text request failed for ${url}:`, err instanceof Error ? err.message : String(err));
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Reads and parses a UTF-8 JSON file, returning `null` on read/parse failure. */
export async function readUnknownJsonFile(filePath: string): Promise<unknown | null> {
  try {
    return JSON.parse(await fs.readFile(filePath, 'utf8'));
  } catch (err: unknown) {
    console.warn(`[upstreamHttp] failed reading ${filePath}:`, err instanceof Error ? err.message : String(err));
    return null;
  }
}

/** Narrows an unknown value to a non-null plain object record. */
export function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Fetches the latest published package version string from npmjs.org when available. */
export async function fetchLatestNpmVersion(packageName: string): Promise<string | null> {
  const data = await fetchUnknownJsonWithTimeout(
    `https://registry.npmjs.org/${encodeURIComponent(packageName)}/latest`,
  );
  return isPlainRecord(data) && typeof data['version'] === 'string' ? data['version'] : null;
}
