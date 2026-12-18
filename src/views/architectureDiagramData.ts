import { ACTIVE_RFC_COUNT, EXECUTABLE_RFC_RULE_COUNT } from '../data/index.ts';

/** Single stacked architecture stage used by both responsive HTML cards and SVG boxes. */
export interface ArchitectureDiagramStage {
  readonly kicker: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly bullets: ReadonlyArray<string>;
  readonly footer: string;
  readonly tone: 'rose' | 'gold' | 'emerald' | 'cyan' | 'neutral';
}

/** Canonical stages for the Sony Streaming multi-OEM unification diagram on `/impact`. */
export const STREAMING_UNIFICATION_STAGES: ReadonlyArray<ArchitectureDiagramStage> = Object.freeze([
  {
    kicker: 'BEFORE · FRAGMENTED REPOS',
    title: '4–6 Forked TV Apps',
    bullets: [
      'Duplicated playback & DRM glue',
      'Vendor userAgent checks in UI',
      'Rebuild per env & OEM store',
    ],
    footer: '2–4 wk OEM launch · High OOM',
    tone: 'rose',
  },
  {
    kicker: 'INVERTED CAPABILITY-CONTRACT CORE',
    title: '180+ Packages · 75K+ LOC Deleted',
    bullets: [
      'Zero-Platform UI + Spatial LRUD',
      'dash.js / MSE / ABR / DRM Core',
      'Build-Once CI + Ephemeral Previews',
    ],
    footer: '1 Shared Core · Capability DI',
    tone: 'gold',
  },
  {
    kicker: 'AFTER · 14+ UNIFIED TARGETS',
    title: 'Samsung Tizen · LG webOS',
    subtitle: 'Hisense VIDAA · Vizio · Consoles',
    bullets: ['60–70% faster OEM launches', '>99th-pct playback reliability'],
    footer: '20M+ Viewers · 0 Fork Drift',
    tone: 'emerald',
  },
]);

/** Canonical 4-layer DAG stages for the open-source & zero-trust AWS topology diagram on `/systems`. */
export const ECOSYSTEM_TOPOLOGY_STAGES: ReadonlyArray<ArchitectureDiagramStage> = Object.freeze([
  {
    kicker: 'SPECS · GOVERNANCE',
    title: 'engineering-rfcs',
    bullets: [
      `RFC-001..00${ACTIVE_RFC_COUNT} (${EXECUTABLE_RFC_RULE_COUNT} rules)`,
      'AI Governance & Stubs',
      'FM-5 Parity CI Gate',
    ],
    footer: 'Deterministic AST Rules',
    tone: 'gold',
  },
  {
    kicker: 'LAYER 0 · PLATFORM',
    title: '@build-once-spa/* (8)',
    bullets: [
      'Runtime Base-Path & Vite',
      'AWS CDK + Cloudflare R2',
      'Governance CLI + App Auth',
    ],
    footer: '1 SHA: Root / Subpath / file://',
    tone: 'cyan',
  },
  {
    kicker: 'LAYER 1 · CLIENT CORE',
    title: '@openwebclient/* (15)',
    bullets: [
      '64 Zero-Framework WCs',
      'Shaka HLS/DASH + LRUD',
      '<= 210 KB TV Cap',
    ],
    footer: '0.00 CLS · 60 Test Suites',
    tone: 'emerald',
  },
  {
    kicker: 'LAYER 2 · PRODUCTION',
    title: 'Live Apps & AWS Security',
    bullets: [
      'Media Composer (7 Targets)',
      'HIPAA ABAC & Defense FMV',
      'Security Plane (us-east-1)',
      'KMS ES256 · LeadingKeys ABAC',
      'OAuth 2.1 · 0 NAT Gateways',
    ],
    footer: '5 Live Sites · 200 OK',
    tone: 'neutral',
  },
]);
