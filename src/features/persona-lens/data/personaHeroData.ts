import {
  readPortfolioEcosystemStats,
  type EcosystemStatsSummary,
} from '../../ecosystem-stats/index.ts';
import type { PersonaHeroLens, PersonaLensId } from './personaLensParsing.ts';
import { ROLE_PERSPECTIVE_ID } from '../state/rolePerspectiveId.ts';
import { STRUCTURAL_IMPACT_HIGHLIGHTS } from '../../../shared/data/profileData.ts';
import { deepFreeze } from '../../../shared/utils/index.ts';
import { PERSONA_LABEL_KEY, resolvePersonaLabel } from './personaCopy.ts';

/** Builds role-tailored hero framing cards from live or static `EcosystemStatsSummary`. */
export function buildPersonaHeroLenses(
  stats: EcosystemStatsSummary = readPortfolioEcosystemStats(),
): Readonly<Record<PersonaLensId, PersonaHeroLens>> {
  return deepFreeze({
  [ROLE_PERSPECTIVE_ID.default]: {
    id: 'default',
    tabLabel: resolvePersonaLabel(PERSONA_LABEL_KEY.defaultTab),
    urlSlug: 'default',
    kicker: 'Staff Software Engineer · Client Platforms & Streaming',
    headline: 'I build the client platforms behind the screen.',
    lead: 'Led Crunchyroll’s Samsung Tizen & LG webOS Smart TV apps from 0 to 1 through launch, then unified 14+ living-room platforms serving 20M+ viewers across Funimation & Crunchyroll (Sony) with build-once edge delivery and adaptive video engines.',
    primaryCta: { pageId: 'impact', label: resolvePersonaLabel(PERSONA_LABEL_KEY.defaultCta) },
    panelLeft: resolvePersonaLabel(PERSONA_LABEL_KEY.defaultPanelLeft),
    panelRight: resolvePersonaLabel(PERSONA_LABEL_KEY.defaultPanelRight),
    metrics: STRUCTURAL_IMPACT_HIGHLIGHTS,
  },
  [ROLE_PERSPECTIVE_ID.designer]: {
    id: 'designer',
    tabLabel: resolvePersonaLabel(PERSONA_LABEL_KEY.designerTab),
    urlSlug: 'designer',
    kicker: 'Design Systems Craft · Cinema UI & Responsive Precision',
    headline: 'Cinema-grade UI craft from 390px phone to 10-foot Smart TV.',
    lead: 'Zero-framework Web Components engineered with a deterministic Display Matrix, continuous 0→1 layout scrubbing, >=40px touch & 48px TV hit floors, 0.00 CLS motion, and automated 0px box-containment E2E gates.',
    primaryCta: { pageId: 'systems', label: resolvePersonaLabel(PERSONA_LABEL_KEY.designerCta) },
    panelLeft: 'Design Systems & UX Craft',
    panelRight: 'Headless Chrome Verified',
    metrics: Object.freeze([
      { label: 'Box-Containment Guard', metric: '0px Leaks · 320–1920px', detail: 'Automated SVG text padding (>=10px) and HTML parent containment checks across every route.' },
      { label: 'Reusable Component Suite', metric: `${stats.openclientCustomElementCount} Web Components`, detail: 'Shadow-DOM Cinema player HUD, spatial LRUD D-pad focus, and dark/light dual themes.' },
      { label: 'Interaction Ergonomics', metric: '>=40px / 48px Floor', detail: 'Adaptive top bar, mobile bottom bar, TV rail, and dismissible guided walkthroughs (RFC-005).' },
      { label: 'First-Paint Stability', metric: '0.00 CLS · Zero FOUC', detail: 'Render-blocking critical CSS, reduced-motion respect, forced-colors, and zero chrome emojis.' },
    ]),
  },
  [ROLE_PERSPECTIVE_ID.engineer]: {
    id: 'engineer',
    tabLabel: resolvePersonaLabel(PERSONA_LABEL_KEY.engineerTab),
    urlSlug: 'engineer',
    kicker: 'Staff / Principal Systems · Multi-OEM & Polyglot Governance',
    headline: 'Zero-framework client platforms backed by executable RFCs.',
    lead: `Led Crunchyroll Samsung Tizen & LG webOS 0-to-1 to launch, unified 14+ Smart TV & console targets behind capability contracts, shipped ${stats.totalPublishedPackages} acyclic npm packages, and built polyglot CI governance across Web, Python, C#/ASP.NET, and C++.`,
    primaryCta: { pageId: 'systems', label: resolvePersonaLabel(PERSONA_LABEL_KEY.engineerCta) },
    panelLeft: 'Architecture & Technical Rigor',
    panelRight: 'Zero-Cycle DAG',
    metrics: Object.freeze([
      { label: 'Polyglot Typing Topology', metric: 'Continuous [0, 1] Scale', detail: 'Zone-scoped strictness + SARIF 2.1.0 ingestion across TS, JS, Python, C#/ASP.NET & C++.' },
      { label: 'Executable Governance', metric: `${stats.executableRuleCount} Rules · ${stats.latestManifestVersion}`, detail: `Deterministic AST, AI-stub, coverage & DAG rules across ${stats.activeRfcCount} versioned RFCs.` },
      { label: 'Smart TV Runtime Budget', metric: `34.86 KB Shell · ${stats.openclientCustomElementCount} WCs`, detail: 'Zero React/Vue overhead, Shaka HLS/DASH ABR, and viewport memory reclamation for 2018 TVs.' },
      { label: 'Cross-Stack Breadth', metric: 'Sony · JPM CIB · Home Depot', detail: 'End-to-end ownership from browser frame buffers to Python/kdb+, C#/RabbitMQ & Hardware KMS.' },
    ]),
  },
  [ROLE_PERSPECTIVE_ID.manager]: {
    id: 'manager',
    tabLabel: resolvePersonaLabel(PERSONA_LABEL_KEY.managerTab),
    urlSlug: 'em-pm',
    kicker: 'Engineering Delivery · Deterministic 5-State Verification FSM',
    headline: 'Eliminate "merged but broken in prod" across every release.',
    lead: 'Replaces manual post-deploy QA sweeps with a deterministic 5-state Delivery FSM (TaskTrackerPort: GitHub Projects v2, Jira Cloud): tickets stay in Merged (Pending Prod) until a live browser confirms SHA parity and auto-reopen as Verification Failed on drift.',
    primaryCta: { pageId: 'impact', label: resolvePersonaLabel(PERSONA_LABEL_KEY.managerCta) },
    panelLeft: 'Delivery Predictability & Velocity',
    panelRight: 'Live FSM Enforced',
    metrics: Object.freeze([
      { label: 'False-"Done" Rate', metric: '0% · 5-State FSM', detail: 'Tickets auto-reopen on post-merge CI, publish, or live-origin browser regression failure.' },
      { label: 'OEM Launch Acceleration', metric: '0-to-1 + 60–70% Faster', detail: 'Led 0-to-1 Samsung & LG launches with high-reliability production telemetry, then unified 6+ TV OEMs on one core.' },
      { label: 'Team Hours Reclaimed', metric: '85–210 eng-hrs/yr', detail: 'Per 10-engineer team via automated 60–180s version.json & live-origin smoke probes.' },
      { label: 'Cross-Role Clarity', metric: '6-Role Guided Proofs', detail: 'Every demo ships with plain-English guided tours and assumption-stated before/after ROI.' },
    ]),
  },
  [ROLE_PERSPECTIVE_ID.executive]: {
    id: 'executive',
    tabLabel: resolvePersonaLabel(PERSONA_LABEL_KEY.executiveTab),
    urlSlug: 'cto',
    kicker: 'VP Engineering & CTO · Cloud Portability & Governance ROI',
    headline: 'Measurable CI & cloud savings with zero vendor lock-in.',
    lead: 'One byte-identical SHA-256 artifact deploys across static edge CDNs ($0/mo floor), private origin gates, sovereign IL4/5 enclaves, or air-gapped file:// rigs — reclaiming ~$140K–$306K/yr across a 10–12 engineer org while preventing AI-agent drift mechanically.',
    primaryCta: { pageId: 'tooling', label: resolvePersonaLabel(PERSONA_LABEL_KEY.executiveCta) },
    panelLeft: 'Enterprise Portability & ROI',
    panelRight: 'Conservative $100/hr Base',
    metrics: Object.freeze([
      { label: 'Build-Once CI & PaaS ROI', metric: '~$108K–$236K/yr', detail: 'Eliminates per-environment rebuild sprawl and $2.5K–$4.5K/mo regulated PaaS lock-in.' },
      { label: 'Governance & QA Savings', metric: '~$31.8K–$70K/yr', detail: 'Automated AST/stub gates, PR-to-ticket FSM, and post-deploy browser regression.' },
      { label: 'Regulated Cloud Proofs', metric: 'HIPAA ABAC · Sovereign', detail: 'Live row-prefix tenant isolation, hardware KMS ES256 edge auth, and 0 NAT Gateways.' },
      { label: 'Enterprise Track Record', metric: '20M+ Viewers · 3 Fortune 100s', detail: 'Shipped mission-critical platforms across Sony Streaming, J.P. Morgan CIB & Home Depot.' },
    ]),
  },
  [ROLE_PERSPECTIVE_ID.founder]: {
    id: 'founder',
    tabLabel: resolvePersonaLabel(PERSONA_LABEL_KEY.founderTab),
    urlSlug: 'founder-ceo',
    kicker: 'Founder & CEO · Runway Efficiency & Small-Team Velocity',
    headline: 'Ship regulated multi-platform products on a $0–$1/mo cloud floor.',
    lead: 'Launch HIPAA-ready web, mobile, and Smart TV products from one shared codebase on a $0/mo static edge CDN floor or $0.05–$1.50/mo private cloud residency floor without burning runway on enterprise PaaS seats — backed by deterministic AI-agent guardrails so small teams move fast without silent debt.',
    primaryCta: { pageId: 'tooling', label: resolvePersonaLabel(PERSONA_LABEL_KEY.founderCta) },
    panelLeft: 'Capital Efficiency & Speed',
    panelRight: '0-to-1 Proven',
    metrics: Object.freeze([
      { label: 'Cloud-Agnostic Cost Floor', metric: '$0 – $1/mo Floor', detail: '$0/mo static edge hosting or $0.05–$1.50/mo private origin + KMS residency vs. $2.5K–$4.5K/mo PaaS BAA minimums.' },
      { label: 'Combined Runway Saved', metric: '~$140K–$306K/yr', detail: 'Conservative 10–12 engineer org rollup across CI, PaaS, governance & QA automation.' },
      { label: 'AI-Agent Force Multiplier', metric: 'RFC-004 Closed Loop', detail: 'Mechanical stub/drift detection + live browser verification stops "Hallucinated Done".' },
      { label: 'Single-Core Reach', metric: 'Web · Mobile · Smart TV', detail: 'Led 0-to-1 Samsung & LG TV launches for 20M+ Sony viewers; zero-framework core ships everywhere without rewrites.' },
    ]),
  },
  [ROLE_PERSPECTIVE_ID.researcher]: {
    id: 'researcher',
    tabLabel: resolvePersonaLabel(PERSONA_LABEL_KEY.researcherTab),
    urlSlug: 'researcher',
    kicker: 'Academic & CS Researcher · Formal Invariants & Scientific Computing',
    headline: 'Executable governance invariants, GPU shaders & bit-packed codecs.',
    lead: 'Combines formal software engineering governance (RFC-004 multi-agent drift guards, monotone [0,1] typing filtration, deterministic 5-state delivery FSM) with zero-egress WebGL GLSL medical imaging, 2-bit DNA codecs, and columnar benchmarks.',
    primaryCta: { pageId: 'systems', label: resolvePersonaLabel(PERSONA_LABEL_KEY.researcherCta) },
    panelLeft: 'First-Principles Systems & Labs',
    panelRight: '100% Client-Side Proofs',
    metrics: Object.freeze([
      { label: '2-Bit Genetic Codec Lab', metric: '4.00× Exact · 2.09× Scan', detail: 'Lossless 2 bits/base Uint8Array packing with IEEE CRC-32 and 64-codon mutation diffing.' },
      { label: 'Raw WebGL Bio-Imaging', metric: '16-Bit GLSL CT Shader', detail: 'Zero-Three.js Shepp-Logan Hounsfield-unit WW/WL + 3×3 Sobel shader & 3D B-DNA helix.' },
      { label: 'Columnar Time-Series Lab', metric: '50K Ticks · 5.55× Faster', detail: 'Live browser benchmark contrasting AoS object loops vs. SoA TypedArrays + Brier calibration.' },
      { label: 'Formal SE Governance', metric: '0 DAG Cycles · 5-State FSM', detail: 'Monotone [0, 1] typing topology + deterministic closed-loop verification over AI agents.' },
    ]),
  },
  });
}

/** Role-tailored hero framing cards backed strictly by verified production and live-demo evidence. */
export const PERSONA_HERO_LENSES: Readonly<Record<PersonaLensId, PersonaHeroLens>> = buildPersonaHeroLenses();
