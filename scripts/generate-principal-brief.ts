#!/usr/bin/env node
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { renderPrincipalBriefHtml } from './principalBriefTemplate.ts';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PDF = path.resolve(__dirname, '..', 'public', 'bradley-awodu-principal-brief.pdf');

const CHROME_CANDIDATES = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
];

async function findChrome(): Promise<string> {
  const probes: string[] = [];
  for (const candidate of CHROME_CANDIDATES) {
    try {
      await fs.access(candidate);
      return candidate;
    } catch (err: unknown) {
      probes.push(`${candidate} (${err instanceof Error ? err.message : String(err)})`);
    }
  }
  throw new Error(`Headless Chrome/Chromium binary not found: ${probes.join('; ')}`);
}

async function main(): Promise<void> {
  const chrome = await findChrome();
  const tmpHtml = path.join(os.tmpdir(), `ba-principal-brief-${Date.now()}.html`);
  await fs.writeFile(tmpHtml, renderPrincipalBriefHtml(), 'utf8');

  try {
    await execFileAsync(chrome, [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--no-pdf-header-footer',
      `--print-to-pdf=${OUT_PDF}`,
      `file://${tmpHtml}`,
    ]);
    const stat = await fs.stat(OUT_PDF);
    console.log(`Generated ${OUT_PDF} (${(stat.size / 1024).toFixed(1)} KB)`);
  } finally {
    await fs.rm(tmpHtml, { force: true });
  }
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
