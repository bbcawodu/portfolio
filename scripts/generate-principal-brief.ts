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

/** Locates a local headless Chrome/Chromium executable from candidate paths. */
export async function findChrome(candidates: readonly string[] = CHROME_CANDIDATES): Promise<string> {
  const probes: string[] = [];
  for (const candidate of candidates) {
    try {
      await fs.access(candidate);
      return candidate;
    } catch (err: unknown) {
      probes.push(`${candidate} (${err instanceof Error ? err.message : String(err)})`);
    }
  }
  throw new Error(`Headless Chrome/Chromium binary not found: ${probes.join('; ')}`);
}

/** Generates the Principal Brief PDF at `public/bradley-awodu-principal-brief.pdf`. */
export async function generatePrincipalBrief(outPdfPath: string = OUT_PDF): Promise<{ path: string; sizeBytes: number }> {
  const chrome = await findChrome();
  const tmpHtml = path.join(os.tmpdir(), `ba-principal-brief-${Date.now()}.html`);
  await fs.writeFile(tmpHtml, renderPrincipalBriefHtml(), 'utf8');

  try {
    await execFileAsync(chrome, [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--no-pdf-header-footer',
      `--print-to-pdf=${outPdfPath}`,
      `file://${tmpHtml}`,
    ]);
    const stat = await fs.stat(outPdfPath);
    return { path: outPdfPath, sizeBytes: stat.size };
  } finally {
    await fs.rm(tmpHtml, { force: true });
  }
}

const isDirectRun = Boolean(process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url));
if (isDirectRun) {
  generatePrincipalBrief()
    .then(({ path: outPath, sizeBytes }) => {
      console.log(`Generated ${outPath} (${(sizeBytes / 1024).toFixed(1)} KB)`);
    })
    .catch((err: unknown) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    });
}
