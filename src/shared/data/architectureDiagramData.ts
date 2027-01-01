import {
  ACTIVE_RFC_COUNT,
  EXECUTABLE_RFC_RULE_COUNT,
  OPENCLIENT_CUSTOM_ELEMENT_COUNT,
} from './ecosystemStats.ts';
import { BUILD_ONCE_PACKAGE_COUNT, OPENCLIENT_PACKAGE_COUNT } from './packagesData.ts';

/** Single stacked architecture stage used by both responsive HTML cards and SVG boxes. */
export interface ArchitectureDiagramStage {
  readonly kicker: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly bullets: ReadonlyArray<string>;
  readonly footer: string;
  readonly tone: 'rose' | 'gold' | 'emerald' | 'cyan' | 'neutral';
}

/** Canonical stages for the Leading Anime Streaming Platforms multi-OEM unification diagram on `/impact`. */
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

/** Canonical 4-layer DAG stages for the cloud-agnostic open-source & zero-trust topology diagram on `/systems`. */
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
    title: `@build-once-spa/* (${BUILD_ONCE_PACKAGE_COUNT})`,
    bullets: [
      'Runtime Base-Path & Vite',
      'Cloud-Agnostic Hosting & IaC Ports',
      'Governance CLI + Agentic Harness',
    ],
    footer: '1 SHA: Root / Subpath / file://',
    tone: 'cyan',
  },
  {
    kicker: 'LAYER 1 · CLIENT CORE',
    title: `@openwebclient/* (${OPENCLIENT_PACKAGE_COUNT})`,
    bullets: [
      `${OPENCLIENT_CUSTOM_ELEMENT_COUNT} Zero-Framework WCs`,
      'Shaka HLS/DASH + LRUD',
      '<= 240 KB TV Cap',
    ],
    footer: '0.00 CLS · 62+ Test Suites',
    tone: 'emerald',
  },
  {
    kicker: 'LAYER 2 · PRODUCTION',
    title: '7 Live Apps & Zero-Trust Plane',
    bullets: [
      'Media Composer (7 Targets)',
      'HIPAA ABAC & Defense FMV',
      'Zero-Trust Security Plane',
      'Hardware KMS ES256 · Row-Prefix ABAC',
      'OAuth 2.1 · 0 NAT Gateways',
    ],
    footer: '9 Live Origins · 200 OK',
    tone: 'neutral',
  },
]);
