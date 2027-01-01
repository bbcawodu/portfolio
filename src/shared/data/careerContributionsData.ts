import { CAREER_LABEL_KEY, resolveCareerLabel } from './copy/careerCopy.ts';

/** Detailed delivered engineering initiative with explicit before-vs-after cost & time impact. */
export interface CareerDeliverable {
  company: 'Crunchyroll (Sony Pictures)' | 'Funimation (Sony Pictures)';
  period: string;
  role: string;
  title: string;
  evidenceScope: string;
  whatIDelivered: string;
  beforeState: string;
  afterState: string;
  costAndTimeImpact: string;
}

/** Verified Funimation & Crunchyroll contributions grounded in multi-year multi-repo production delivery across Smart TV, web, and platform systems. */
export const STREAMING_CAREER_DELIVERABLES: ReadonlyArray<CareerDeliverable> = Object.freeze([
  {
    company: 'Crunchyroll (Sony Pictures)',
    period: '2022 — 2024',
    role: 'Staff & Senior Software Engineer · Smart TV Tech Lead',
    title: resolveCareerLabel(CAREER_LABEL_KEY.deliverableTizenWebos),
    evidenceScope: 'Smart TV Tech Lead · Tizen & webOS discovery/player apps, shared UI & release spine',
    whatIDelivered:
      'Led 0-to-1 architecture, cross-team development, OEM store certification, and Jan–Feb 2024 production launch of Crunchyroll’s flagship Samsung Tizen and LG webOS Smart TV applications (~20M subscriber footprint)—sustaining high-reliability production telemetry and rapid launch-day DRM/CORS incident mitigation.',
    beforeState:
      'Zero native Samsung Tizen or LG webOS Crunchyroll Smart TV apps in market, blocking living-room reach across the two largest global Smart TV ecosystems.',
    afterState:
      'Shipped 0-to-1 Tizen & webOS apps to production with high-reliability production telemetry and rapid launch-day DRM/CORS incident mitigation; praised by Samsung as one of their smoothest partner launches.',
    costAndTimeImpact:
      'Unlocked flagship Samsung & LG living-room distribution for ~20M paid subscribers with <1-hr launch MTTR and zero post-launch structural rewrites.',
  },
  {
    company: 'Crunchyroll (Sony Pictures)',
    period: '2022 — 2025',
    role: 'Staff & Senior Software Engineer',
    title: resolveCareerLabel(CAREER_LABEL_KEY.deliverableMultiOem),
    evidenceScope: 'Multi-year TV platform delivery · Unified TV shell, Samsung Tizen, LG webOS & Sky TV',
    whatIDelivered:
      'Evolved the 0-to-1 Samsung Tizen and LG webOS foundation into a unified multi-OEM platform—inverting platform coupling behind DeviceContext capability contracts across 180+ shared npm packages serving 6+ Smart TV OEMs (adding Hisense VIDAA, Vizio, Sky & TitanOS) and removing 75,000+ duplicated LOC.',
    beforeState: 'Separate per-OEM Tizen, webOS, and Sky app repos (~2.5× feature duplication) and 3–5 weeks per additional OEM port.',
    afterState: 'One decoupled multi-OEM core with thin vendor adapters and staged async boot.',
    costAndTimeImpact: '~2,400–3,200 eng-hrs/yr reclaimed (~$240K–$320K/yr at $100/hr) · 60–70% faster OEM launches.',
  },
  {
    company: 'Crunchyroll (Sony Pictures)',
    period: '2022 — 2024',
    role: 'Staff & Senior Software Engineer',
    title: resolveCareerLabel(CAREER_LABEL_KEY.deliverableAdaptiveVideo),
    evidenceScope: 'Multi-repo player hardening · TV & cross-platform video players',
    whatIDelivered:
      'Fixed dash.js MSE track-switching, ABR throughput, Widevine/PlayReady DRM, and 2018 TV OOM/lifecycle defects—sustaining high-reliability production playback telemetry across Smart TV and web targets.',
    beforeState: '2018 Smart TV OOM crashes and OEM certification rejections delaying releases by weeks.',
    afterState: 'Hardware capability profiles, bounded memory teardown, and deterministic certification test gates.',
    costAndTimeImpact: '~350–500 eng & QA hrs/yr saved (~$35K–$50K/yr) while protecting legacy-TV retention.',
  },
  {
    company: 'Crunchyroll (Sony Pictures)',
    period: '2022 — 2025',
    role: 'Staff & Senior Software Engineer',
    title: 'Reusable AWS CDK React/Vue SPA Templates, Terraform CI/CD & Ephemeral Previews',
    evidenceScope: 'Multi-repo CI/CD & IaC · CDK SPA templates, Terraform, npm publish & previews',
    whatIDelivered: 'Built reusable TypeScript React/Vue AWS CDK SPA templates (S3 + CloudFront cache policies), CodeBuild-to-GitHub Actions CI/CD, monorepo npm publishing, and auto-expiring PR previews.',
    beforeState: 'Hand-rolled CloudFront configs, stale sandbox caches, and manual staging queues (~20–30 hrs/mo).',
    afterState: 'Standardized CDK/Terraform templates, automated package publishing, and self-cleaning previews.',
    costAndTimeImpact: '~500–750 eng-hrs/yr saved (~$50K–$75K/yr) plus zero idle preview AWS spend.',
  },
  {
    company: 'Crunchyroll (Sony Pictures)',
    period: '2024 — 2025',
    role: 'Staff Software Engineer',
    title: 'Internal Content/Editor Backend Services & Reference Vue TypeScript Client',
    evidenceScope: 'Full-stack editorial delivery · Node.js/DynamoDB services & strict-TS Vue client',
    whatIDelivered:
      'Built Node.js/DynamoDB editorial APIs and consolidated strict-TypeScript Vue validation, typed contracts, and modular UI boundaries.',
    beforeState: 'Scattered client validation rules and manual schema updates causing recurring regressions.',
    afterState: 'Centralized validation, shared domain contracts, and automated CI checks.',
    costAndTimeImpact: '~200–300 eng-hrs/yr saved (~$20K–$30K/yr) in editorial triage and defect escapes.',
  },
  {
    company: 'Funimation (Sony Pictures)',
    period: '2021 — 2023',
    role: 'Software Engineer',
    title: 'Shared Consumer Web Design System & 7-SPA Dependency Orchestration',
    evidenceScope: 'Multi-year web platform delivery · Shared Web Style Guide & 7 consumer SPAs',
    whatIDelivered:
      'Co-led Funimation’s shared Vue component design system and synchronized cross-SPA dependency rollouts across Shows, Video Player, Home, Signup, Account, and Status.',
    beforeState: 'Duplicated UI components, inconsistent geo init, and brittle manual bumps across 7 SPAs.',
    afterState: 'Versioned shared component library with uniform region boot and repeatable releases.',
    costAndTimeImpact: '~400–520 eng-hrs/yr saved (~$40K–$52K/yr) eliminating cross-SPA UI drift.',
  },
  {
    company: 'Funimation (Sony Pictures)',
    period: '2021 — 2023',
    role: 'Software Engineer',
    title: 'Funimation Web Video Player SPA & Parallelized Mobile Playback Facade',
    evidenceScope: 'Cross-platform web playback · Web Video Player, sprite plugin & Mobile Playback API',
    whatIDelivered:
      'Co-led the production Web Video Player SPA (controls, scrub sprite thumbnails, entitlement/region gating) and parallelized upstream playback calls in the Mobile Playback Facade.',
    beforeState: 'Sequential backend playback calls adding startup latency across fragmented player code.',
    afterState: 'Parallel Promise fan-out in the playback facade and hardened desktop/mobile web playback.',
    costAndTimeImpact: '~250–350 eng-hrs/yr saved (~$25K–$35K/yr) + lower time-to-first-frame at scale.',
  },
  {
    company: 'Funimation (Sony Pictures)',
    period: '2021 — 2023',
    role: 'Software Engineer',
    title: '0-to-1 Discord Rich Presence Service & Zero-Downtime Multi-Repo Sunset',
    evidenceScope: 'End-to-end service & sunset · Rich Presence backend + 4-repo web integration & sunset',
    whatIDelivered:
      'Delivered Funimation’s Discord Rich Presence backend and web integration 0-to-1, then executed a zero-downtime 4-repo teardown during the Crunchyroll merger.',
    beforeState: 'No live social viewing channel on Web and no clean deprecation path post-merger.',
    afterState: 'Organic Discord discovery followed by full multi-repo retirement removing cloud overhead.',
    costAndTimeImpact: '~$12K–$24K/yr in avoided ongoing AWS/on-call maintenance + zero sunset downtime.',
  },
  {
    company: 'Funimation (Sony Pictures)',
    period: '2021',
    role: 'Software Engineer',
    title: 'Event-Driven CMS Publishing Pipeline (DynamoDB → AWS Lambda → CodeBuild)',
    evidenceScope: 'Event-driven AWS automation · DynamoDB change streams, Lambda & CodeBuild automation',
    whatIDelivered:
      'Built an automated AWS CMS publishing pipeline connecting DynamoDB streams through AWS Lambda into CodeBuild static deploys with defensive payload guards.',
    beforeState: 'Manual engineering builds on every CMS content update (~8–12 eng-hrs/wk interrupted).',
    afterState: 'Hands-free event-driven CMS-to-production deployment pipeline.',
    costAndTimeImpact: '~400–550 eng-hrs/yr reclaimed (~$40K–$55K/yr) from engineering queues.',
  },
]);
