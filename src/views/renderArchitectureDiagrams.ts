import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import {
  BUILD_ONCE_PACKAGE_COUNT,
  OPENCLIENT_CUSTOM_ELEMENT_COUNT,
  OPENCLIENT_PACKAGE_COUNT,
} from '../data/index.ts';
import {
  selectEcosystemStats,
  selectRfcRuleCount,
  selectTotalPublishedPackages,
} from '../selectors/index.ts';
import { portfolioEcosystemStore } from '../services/ecosystemStore.ts';
import {
  ECOSYSTEM_TOPOLOGY_STAGES,
  STREAMING_UNIFICATION_STAGES,
  type ArchitectureDiagramStage,
} from './architectureDiagramData.ts';

function renderStackedFlowHtml(stages: ReadonlyArray<ArchitectureDiagramStage>): string {
  return `<div class="arch-stacked-flow" aria-label="Architecture Flow Stages">${stages
    .map((stage, idx) => {
      const connector = idx > 0 ? '<div class="arch-stack-arrow" aria-hidden="true">↓</div>' : '';
      const sub = stage.subtitle ? `<div class="arch-stack-sub">${escapeHtml(stage.subtitle)}</div>` : '';
      const items = stage.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('');

      return `${connector}<div class="arch-stack-node tone-${stage.tone}">
        <span class="arch-stack-kicker">${escapeHtml(stage.kicker)}</span>
        <div class="arch-stack-title">${escapeHtml(stage.title)}</div>
        ${sub}
        <ul class="arch-stack-list">${items}</ul>
        <div class="arch-stack-foot">${escapeHtml(stage.footer)}</div>
      </div>`;
    })
    .join('')}</div>`;
}

/** Inline SVG and mobile-stacked diagram illustrating Funimation & Crunchyroll multi-OEM unification. */
export function renderStreamingUnificationDiagramHtml(): string {
  return `
    <figure class="arch-diagram-card reveal" aria-label="Multi-OEM Streaming Unification Architecture Diagram">
      <div class="arch-diagram-head">
        <div>
          <span class="sys-tag">Architecture Blueprint · Sony Streaming (Funimation &amp; Crunchyroll)</span>
          <h3>Multi-OEM Platform Unification: From 0-to-1 Samsung &amp; LG Launches to 1 Capability-Contract Core</h3>
        </div>
        <span class="arch-badge">14+ Living-Room Targets · 20M+ Viewers</span>
      </div>
      <svg class="arch-svg" width="1040" height="236" viewBox="0 0 1040 236" role="img" aria-label="Diagram showing forked OEM codebases consolidated into an inverted capability-contract core powering 14+ living room platforms">
        <defs>
          <marker id="arrow-gold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#d4a843" />
          </marker>
        </defs>
        <rect x="14" y="22" width="278" height="192" rx="12" fill="#13151e" stroke="rgba(244,63,94,0.35)" />
        <text x="32" y="48" fill="#fda4af" font-size="10.5" font-family="ui-monospace,monospace" font-weight="700">BEFORE · FRAGMENTED REPOS</text>
        <text x="32" y="76" fill="#f8fafc" font-size="13" font-weight="600">4–6 Forked TV Apps</text>
        <text x="32" y="102" fill="#94a3b8" font-size="11">• Duplicated playback &amp; DRM glue</text>
        <text x="32" y="124" fill="#94a3b8" font-size="11">• Vendor userAgent checks in UI</text>
        <text x="32" y="146" fill="#94a3b8" font-size="11">• Rebuild per env &amp; OEM store</text>
        <text x="32" y="182" fill="#fda4af" font-size="10.5" font-family="ui-monospace,monospace">2–4 wk OEM launch · High OOM</text>

        <line x1="298" y1="118" x2="340" y2="118" stroke="#d4a843" stroke-width="2" marker-end="url(#arrow-gold)" />

        <rect x="346" y="14" width="348" height="208" rx="12" fill="#11141f" stroke="#d4a843" stroke-width="1.5" />
        <text x="364" y="42" fill="#d4a843" font-size="10.5" font-family="ui-monospace,monospace" font-weight="700">INVERTED CAPABILITY-CONTRACT CORE</text>
        <text x="364" y="68" fill="#f8fafc" font-size="13" font-weight="700">180+ Packages · 75K+ LOC Deleted</text>
        <rect x="364" y="84" width="312" height="32" rx="7" fill="#0b0d14" style="stroke: var(--diagram-rim, rgba(255,255,255,0.12))" />
        <text x="380" y="104" fill="#e2e8f0" font-size="10.5" font-family="ui-monospace,monospace">Zero-Platform UI + Spatial LRUD</text>
        <rect x="364" y="126" width="312" height="32" rx="7" fill="#0b0d14" style="stroke: var(--diagram-rim, rgba(255,255,255,0.12))" />
        <text x="380" y="146" fill="#e2e8f0" font-size="10.5" font-family="ui-monospace,monospace">dash.js / MSE / ABR / DRM Core</text>
        <rect x="364" y="168" width="312" height="32" rx="7" fill="#0b0d14" style="stroke: var(--diagram-rim, rgba(255,255,255,0.12))" />
        <text x="380" y="188" fill="#6ee7b7" font-size="10.5" font-family="ui-monospace,monospace">Build-Once CI + Ephemeral Previews</text>

        <line x1="700" y1="118" x2="742" y2="118" stroke="#d4a843" stroke-width="2" marker-end="url(#arrow-gold)" />

        <rect x="748" y="22" width="278" height="192" rx="12" fill="#13151e" stroke="rgba(16,185,129,0.4)" />
        <text x="766" y="48" fill="#6ee7b7" font-size="10.5" font-family="ui-monospace,monospace" font-weight="700">AFTER · 14+ UNIFIED TARGETS</text>
        <text x="766" y="76" fill="#f8fafc" font-size="13" font-weight="600">Samsung Tizen · LG webOS</text>
        <text x="766" y="98" fill="#f8fafc" font-size="12" font-weight="600">Hisense VIDAA · Vizio · Consoles</text>
        <text x="766" y="126" fill="#94a3b8" font-size="11">• 60–70% faster OEM launches</text>
        <text x="766" y="148" fill="#94a3b8" font-size="11">• &gt;99th-pct playback reliability</text>
        <text x="766" y="182" fill="#6ee7b7" font-size="10.5" font-family="ui-monospace,monospace">20M+ Viewers · 0 Fork Drift</text>
      </svg>
      ${renderStackedFlowHtml(STREAMING_UNIFICATION_STAGES)}
    </figure>
  `;
}

/** Inline SVG and mobile-stacked diagram illustrating the 4-layer acyclic cloud-agnostic & zero-trust ecosystem. */
export function renderEcosystemTopologyDiagramHtml(): string {
  const ecoState = portfolioEcosystemStore.getState();
  const ecoStats = selectEcosystemStats(ecoState);
  const totalPackages = selectTotalPublishedPackages(ecoState);
  const rfcRuleCount = selectRfcRuleCount(ecoState);

  return `
    <figure class="arch-diagram-card reveal" aria-label="4-Layer Cloud-Agnostic Delivery and Zero-Trust Ecosystem Diagram">
      <div class="arch-diagram-head">
        <div>
          <span class="sys-tag">Live Open-Source Topology · Strict Acyclic DAG (0 Circular Deps)</span>
          <h3>From Executable RFCs to Cloud-Agnostic Edge Delivery &amp; Zero-Trust Security</h3>
        </div>
        <span class="arch-badge"><span data-live-stat="npm-total">${totalPackages}</span> npm Packages · <span data-live-stat="rfc-rules">${rfcRuleCount}</span> RFC Rules</span>
      </div>
      <svg class="arch-svg" width="1060" height="228" viewBox="0 0 1060 228" role="img" aria-label="Diagram showing 4-layer DAG from Engineering RFCs through Build-Once-SPA Platform and OpenClient Web Components to 7 Live Apps and Zero-Trust Security Plane">
        <defs>
          <marker id="arrow-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
          </marker>
        </defs>
        <rect x="14" y="30" width="224" height="168" rx="12" fill="#13151e" stroke="rgba(212,168,67,0.45)" />
        <text x="30" y="56" fill="#d4a843" font-size="10" font-family="ui-monospace,monospace" font-weight="700">SPECS · GOVERNANCE</text>
        <text x="30" y="82" fill="#f8fafc" font-size="13" font-weight="700">engineering-rfcs</text>
        <text x="30" y="108" fill="#94a3b8" font-size="11">• RFC-001..00${ecoStats.activeRfcCount} (<tspan data-live-stat="rfc-rules">${rfcRuleCount}</tspan> rules)</text>
        <text x="30" y="128" fill="#94a3b8" font-size="11">• AI Governance &amp; Stubs</text>
        <text x="30" y="148" fill="#94a3b8" font-size="11">• FM-5 Parity CI Gate</text>
        <text x="30" y="176" fill="#d4a843" font-size="10" font-family="ui-monospace,monospace">Deterministic AST Rules</text>

        <line x1="243" y1="114" x2="271" y2="114" stroke="#38bdf8" stroke-width="2" marker-end="url(#arrow-cyan)" />

        <rect x="276" y="22" width="244" height="184" rx="12" fill="#13151e" stroke="rgba(56,189,248,0.45)" />
        <text x="292" y="48" fill="#38bdf8" font-size="10" font-family="ui-monospace,monospace" font-weight="700">LAYER 0 · PLATFORM</text>
        <text x="292" y="74" fill="#f8fafc" font-size="13" font-weight="700">@build-once-spa/* (${BUILD_ONCE_PACKAGE_COUNT})</text>
        <text x="292" y="100" fill="#94a3b8" font-size="11">• Runtime Base-Path &amp; Vite</text>
        <text x="292" y="120" fill="#94a3b8" font-size="11">• Cloud-Agnostic IaC Ports</text>
        <text x="292" y="140" fill="#94a3b8" font-size="11">• Governance &amp; Agentic CLI</text>
        <text x="292" y="176" fill="#6ee7b7" font-size="10" font-family="ui-monospace,monospace">1 SHA: Root / Subpath / file://</text>

        <line x1="525" y1="114" x2="553" y2="114" stroke="#38bdf8" stroke-width="2" marker-end="url(#arrow-cyan)" />

        <rect x="558" y="22" width="232" height="184" rx="12" fill="#13151e" stroke="rgba(16,185,129,0.45)" />
        <text x="574" y="48" fill="#6ee7b7" font-size="10" font-family="ui-monospace,monospace" font-weight="700">LAYER 1 · CLIENT CORE</text>
        <text x="574" y="74" fill="#f8fafc" font-size="13" font-weight="700">@openwebclient/* (${OPENCLIENT_PACKAGE_COUNT})</text>
        <text x="574" y="100" fill="#94a3b8" font-size="11">• ${OPENCLIENT_CUSTOM_ELEMENT_COUNT} Zero-Framework WCs</text>
        <text x="574" y="120" fill="#94a3b8" font-size="11">• Shaka HLS/DASH + LRUD</text>
        <text x="574" y="140" fill="#94a3b8" font-size="11">• &lt;= 240 KB TV Cap</text>
        <text x="574" y="176" fill="#6ee7b7" font-size="10" font-family="ui-monospace,monospace">0.00 CLS · 62+ Test Suites</text>

        <line x1="795" y1="114" x2="823" y2="114" stroke="#38bdf8" stroke-width="2" marker-end="url(#arrow-cyan)" />

        <rect x="828" y="16" width="218" height="196" rx="12" fill="#11141f" style="stroke: var(--diagram-rim-strong, rgba(255,255,255,0.2))" />
        <text x="844" y="42" fill="#f8fafc" font-size="10" font-family="ui-monospace,monospace" font-weight="700">LAYER 2 · PRODUCTION</text>
        <text x="844" y="68" fill="#e2e8f0" font-size="11.5" font-weight="600">• Media Composer (7 Targets)</text>
        <text x="844" y="92" fill="#e2e8f0" font-size="11.5" font-weight="600">• HIPAA ABAC &amp; Defense FMV</text>
        <text x="844" y="116" fill="#e2e8f0" font-size="11.5" font-weight="600">• Zero-Trust Security Plane</text>
        <text x="844" y="144" fill="#94a3b8" font-size="10.5">KMS ES256 · Row-Prefix ABAC</text>
        <text x="844" y="164" fill="#94a3b8" font-size="10.5">OAuth 2.1 · 0 NAT Gateways</text>
        <text x="844" y="190" fill="#d4a843" font-size="10" font-family="ui-monospace,monospace">9 Live Origins · 200 OK</text>
      </svg>
      ${renderStackedFlowHtml(ECOSYSTEM_TOPOLOGY_STAGES)}
    </figure>
  `;
}
