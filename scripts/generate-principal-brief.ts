#!/usr/bin/env node
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import {
  ACTIVE_RFC_COUNT,
  BUILD_ONCE_PACKAGE_COUNT,
  EXECUTABLE_RFC_RULE_COUNT,
  LATEST_RFC_MANIFEST_VERSION,
  OPENCLIENT_CUSTOM_ELEMENT_COUNT,
  OPENCLIENT_PACKAGE_COUNT,
  TOTAL_PUBLISHED_PACKAGES,
} from '../src/data/index.ts';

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
  for (const candidate of CHROME_CANDIDATES) {
    try {
      await fs.access(candidate);
      return candidate;
    } catch {
      /* continue */
    }
  }
  throw new Error('Headless Chrome/Chromium binary not found for Principal Brief PDF generation.');
}

function renderBriefHtml(): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Bradley Awodu — Principal Client Platform &amp; Streaming Architecture Brief</title>
<style>
  @page { size: letter; margin: 0.42in 0.48in; }
  * { box-sizing: border-box; }
  body { margin: 0; font: 400 9.6pt/1.42 -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', sans-serif; color: #0f172a; background: #fff; }
  .head { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 10px; }
  h1 { margin: 0; font-size: 18pt; letter-spacing: -0.025em; }
  .role { font: 600 9.5pt ui-monospace, Menlo, monospace; color: #9a6b0e; text-transform: uppercase; letter-spacing: 0.08em; margin-top: 2px; }
  .links { text-align: right; font-size: 8.5pt; color: #334155; line-height: 1.45; }
  .links a { color: #0f172a; text-decoration: none; font-weight: 600; }
  .kpi-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 11px; }
  .kpi { border: 1px solid #cbd5e1; border-top: 2.5px solid #b47b12; border-radius: 6px; padding: 6px 8px; background: #f8fafc; }
  .kpi-val { font: 700 11pt/1.15 -apple-system, sans-serif; color: #0f172a; }
  .kpi-lbl { font: 600 7.2pt ui-monospace, monospace; text-transform: uppercase; color: #475569; margin-top: 2px; }
  h2 { font: 700 9.5pt ui-monospace, monospace; text-transform: uppercase; letter-spacing: 0.09em; color: #0f172a; border-bottom: 1px solid #cbd5e1; padding-bottom: 3px; margin: 10px 0 6px; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .card { border: 1px solid #e2e8f0; border-radius: 6px; padding: 7px 9px; }
  .card h3 { margin: 0 0 3px; font-size: 9.6pt; color: #0f172a; }
  .card p { margin: 0; font-size: 8.6pt; color: #334155; }
  ul { margin: 3px 0 0; padding-left: 14px; font-size: 8.7pt; color: #1e293b; }
  li { margin-bottom: 3px; }
  .timeline { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; }
  .job { border: 1px solid #e2e8f0; border-radius: 6px; padding: 6px 8px; background: #f8fafc; }
  .job-co { font-weight: 700; font-size: 8.8pt; }
  .job-dt { font: 600 7.4pt ui-monospace, monospace; color: #64748b; }
  .job-tx { font-size: 8pt; color: #334155; margin-top: 3px; }
  .foot { margin-top: 9px; padding-top: 6px; border-top: 1px solid #cbd5e1; display: flex; justify-content: space-between; font-size: 7.8pt; color: #475569; }
</style>
</head>
<body>
  <header class="head">
    <div>
      <h1>Bradley Awodu</h1>
      <div class="role">Staff / Principal Software Engineer · Client Platforms, Living-Room Streaming &amp; Zero-Trust Delivery</div>
    </div>
    <div class="links">
      Portfolio: <a href="https://bradleyawodu.com/">bradleyawodu.com</a><br/>
      GitHub: <a href="https://github.com/bbcawodu">github.com/bbcawodu</a> · <a href="https://www.linkedin.com/in/bradley-awodu/">linkedin.com/in/bradley-awodu</a><br/>
      Remote US · Chicago / Global · Northwestern University (CS)
    </div>
  </header>

  <section class="kpi-row">
    <div class="kpi"><div class="kpi-val">20M+ Viewers · 14+ OEMs</div><div class="kpi-lbl">Multi-OEM Fan-Out (Sony)</div></div>
    <div class="kpi"><div class="kpi-val">180+ Pkgs · 75K+ LOC Cut</div><div class="kpi-lbl">Complexity Reduction</div></div>
    <div class="kpi"><div class="kpi-val">&gt;99th-Pct Reliability</div><div class="kpi-lbl">dash.js / MSE / DRM MTTR</div></div>
    <div class="kpi"><div class="kpi-val">${TOTAL_PUBLISHED_PACKAGES} npm Pkgs · ${EXECUTABLE_RFC_RULE_COUNT} Rules</div><div class="kpi-lbl">Open-Source &amp; RFC-001..00${ACTIVE_RFC_COUNT}</div></div>
  </section>

  <h2>Production Systems Impact — Funimation &amp; Crunchyroll (Sony, 2021–Present)</h2>
  <ul>
    <li><strong>0-to-1 Flagship Smart TV Launches &amp; Multi-OEM Unification:</strong> Led 0-to-1 architecture, certification, and Jan–Feb 2024 launch of Crunchyroll&rsquo;s Samsung Tizen &amp; LG webOS apps (<strong>&gt;99%</strong> crash-free, <strong>&gt;=95%</strong> Datadog RUM console-error-free sessions, &lt;1-hr launch MTTR), then collapsed forked Smart TV &amp; console codebases into 180+ capability-contract packages (75K+ LOC deleted)—cutting new OEM launch cycles <strong>60–70%</strong> across 20M+ subscribers.</li>
    <li><strong>Adaptive Video &amp; Legacy Smart TV Hardening:</strong> Resolved production <code>dash.js</code> MSE/ABR/EME DRM edge cases and 2018-era Smart TV OOM crashes with bounded viewport memory reclamation and spatial LRUD focus pinning.</li>
    <li><strong>Build-Once CI/CD &amp; Release Provenance:</strong> Eliminated rebuild-per-environment drift with runtime base-path resolution and SHA-verified ephemeral preview promotion. <em>(Audit footnote: corroborated by 4,224 production commits across 35 Sony streaming repositories.)</em></li>
  </ul>

  <h2>Live Open-Source 4-Layer Architecture Ecosystem (MIT · Strict TypeScript · 0 Cycles)</h2>
  <div class="grid-2">
    <div class="card">
      <h3>Build-Once-SPA-Platform (${BUILD_ONCE_PACKAGE_COUNT} @build-once-spa/* npm Pkgs)</h3>
      <p>Single immutable SHA-256 bundle promoted identically across root domains, subpaths, cloud-agnostic hosting adapters (<code>SpaHostingPort</code>), private origin gates, and offline <code>file://</code>. Includes provider-agnostic governance CLI &amp; Clinical HIPAA ABAC / Sovereign FMV demos.</p>
    </div>
    <div class="card">
      <h3>OpenClient UI &amp; Media Composer (${OPENCLIENT_PACKAGE_COUNT} @openwebclient/* Pkgs)</h3>
      <p>${OPENCLIENT_CUSTOM_ELEMENT_COUNT} zero-framework Custom Elements (<code>&lt;= 240 KB</code> Smart TV gzip budget), Shaka HLS/DASH playback, spatial LRUD, 132-page RTL/LTR manga reader, and DI Jellyfin/OTT backend adapters compiled for Web, Mobile, Tizen <code>.wgt</code> &amp; webOS <code>.ipk</code>.</p>
    </div>
    <div class="card">
      <h3>OpenClient Security Plane (Zero-Trust Capability Ports)</h3>
      <p>Node.js 24 ARM64 serverless zero-trust control plane conforming to provider-agnostic ports (<code>StoragePort</code>, <code>CryptographicKmsPort</code>, <code>SecretVaultPort</code>, <code>HttpIngressPort</code>): RFC 8628 QR TV activation, OAuth 2.1 replay-family revocation, hardware KMS ES256 signing, row-prefix ABAC, and 0 NAT Gateways ($0.05–$1.50/mo floor).</p>
    </div>
    <div class="card">
      <h3>Executable Engineering RFCs (RFC-001 – RFC-00${ACTIVE_RFC_COUNT} · ${LATEST_RFC_MANIFEST_VERSION})</h3>
      <p>${EXECUTABLE_RFC_RULE_COUNT} machine-enforced AST, DAG cycle, coverage, onboarding, and AI-governance (<code>RFC-004</code>) rules scoring PRs 0–100 with deterministic hard gates (<code>FM-1..FM-5</code>) and zero AI placeholder stubs.</p>
    </div>
  </div>

  <h2>Career Timeline</h2>
  <div class="timeline">
    <div class="job"><div class="job-co">Crunchyroll &amp; Funimation</div><div class="job-dt">Mar 2021 – Present</div><div class="job-tx">SWE → Sr SWE → Staff SWE &amp; Smart TV Tech Lead. 0-to-1 Samsung/LG TV launch, 180-pkg core &amp; DRM/CI.</div></div>
    <div class="job"><div class="job-co">JPMorgan Chase</div><div class="job-dt">Sep 2020 – Mar 2021</div><div class="job-tx">Software Engineer. Enterprise regulated banking web services &amp; UI engineering.</div></div>
    <div class="job"><div class="job-co">The Home Depot / Blinds.com</div><div class="job-dt">Oct 2018 – Sep 2020</div><div class="job-tx">Software Engineer. High-traffic e-commerce client architecture &amp; checkout reliability.</div></div>
    <div class="job"><div class="job-co">Care Advisors</div><div class="job-dt">Nov 2015 – Aug 2018</div><div class="job-tx">Lead Backend Software Engineer. Healthcare benefits &amp; care-navigation platform services.</div></div>
  </div>

  <footer class="foot">
    <span>Live Demos: bradleyawodu.com · build-once-spa-platform.web.app · openwebclient-workbench.web.app · openwebclient-media.web.app</span>
    <span>Generated automatically from verified single-source portfolio data</span>
  </footer>
</body>
</html>`;
}

async function main(): Promise<void> {
  const chrome = await findChrome();
  const tmpHtml = path.join(os.tmpdir(), `ba-principal-brief-${Date.now()}.html`);
  await fs.writeFile(tmpHtml, renderBriefHtml(), 'utf8');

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
