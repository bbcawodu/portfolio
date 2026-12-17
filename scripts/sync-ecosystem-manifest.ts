#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PACKAGES_FILE = path.resolve(__dirname, '..', 'src', 'data', 'packagesData.ts');

async function fetchLatestVersion(pkgName: string): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(`https://registry.npmjs.org/${encodeURIComponent(pkgName)}/latest`, {
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { version?: string };
    return typeof data.version === 'string' ? data.version : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function main(): Promise<void> {
  const checkOnly = process.argv.includes('--check');
  const raw = await fs.readFile(PACKAGES_FILE, 'utf8');
  const entryRe = /makePkg\('([^']+)',\s*'([^']+)'/g;
  const entries = [...raw.matchAll(entryRe)];

  let updated = raw;
  const drifted: string[] = [];

  for (const match of entries) {
    const name = match[1];
    const current = match[2];
    if (!name || !current) continue;

    const latest = await fetchLatestVersion(name);
    if (!latest || latest === current) continue;

    drifted.push(`${name}: ${current} -> ${latest}`);
    updated = updated.replace(`makePkg('${name}', '${current}'`, `makePkg('${name}', '${latest}'`);
  }

  if (drifted.length === 0) {
    console.log(`Ecosystem manifest is up to date (${entries.length} packages verified).`);
    return;
  }

  if (checkOnly) {
    console.error(`Stale package versions detected:\n${drifted.map((d) => `  - ${d}`).join('\n')}`);
    process.exit(1);
  }

  await fs.writeFile(PACKAGES_FILE, updated, 'utf8');
  console.log(`Updated ${drifted.length} package version(s) in packagesData.ts:\n${drifted.join('\n')}`);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
