/** Detailed delivered engineering initiative with explicit before-vs-after cost & time impact. */
export interface CareerDeliverable {
  company: 'Leading Anime Streaming Platforms';
  track: 'flagship' | 'legacy';
  period: string;
  role: string;
  title: string;
  evidenceScope: string;
  whatIDelivered: string;
  beforeState: string;
  afterState: string;
  costAndTimeImpact: string;
}

/** Verified Leading Anime Streaming Platforms contributions grounded in 4,224 commits across 35 production repos. */
export const STREAMING_CAREER_DELIVERABLES: ReadonlyArray<CareerDeliverable> = Object.freeze([
  {
    company: 'Leading Anime Streaming Platforms',
    track: 'flagship',
    period: '2022 — 2024',
    role: 'Staff & Senior Software Engineer · Smart TV Tech Lead',
    title: '0-to-1 Samsung Tizen & LG webOS Smart TV Apps & Production Launch Leadership',
    evidenceScope: 'Smart TV Tech Lead · Tizen & webOS discovery/player apps, shared UI & release spine',
    whatIDelivered:
      'Led 0-to-1 architecture, cross-team development, OEM store certification, and Jan–Feb 2024 production launch of Leading Anime Streaming Platforms’ flagship Samsung Tizen and LG webOS Smart TV applications (~20M subscriber footprint)—sustaining >99% crash-free reliability, >=95% console-error-free sessions in Datadog RUM, and <1-hr launch-day DRM/CORS incident mitigation.',
    beforeState:
      'Zero native Samsung Tizen or LG webOS Smart TV apps in market for Leading Anime Streaming Platforms, blocking living-room reach across the two largest global Smart TV ecosystems.',
    afterState:
      'Shipped 0-to-1 Tizen & webOS apps to production (>99% crash-free, >=95% console-error-free sessions); praised by Samsung as one of their smoothest partner launches.',
    costAndTimeImpact:
      'Unlocked flagship Samsung & LG living-room distribution for ~20M paid subscribers with <1-hr launch MTTR and zero post-launch structural rewrites.',
  },
  {
    company: 'Leading Anime Streaming Platforms',
    track: 'flagship',
    period: '2022 — 2025',
    role: 'Staff & Senior Software Engineer',
    title: 'Multi-OEM Smart TV Unification & Dependency Inversion (180+ Shared Packages)',
    evidenceScope: '1,669+ commits · Unified TV shell, Samsung Tizen, LG webOS & Sky TV',
    whatIDelivered:
      'Evolved the 0-to-1 Samsung Tizen and LG webOS foundation into a unified multi-OEM platform—inverting platform coupling behind DeviceContext capability contracts across 180+ shared npm packages serving 6+ Smart TV OEMs (adding Hisense VIDAA, Vizio, Sky & TitanOS) and removing 75,000+ duplicated LOC.',
    beforeState: 'Separate per-OEM Tizen, webOS, and Sky app repos (~2.5× feature duplication) and 3–5 weeks per additional OEM port.',
    afterState: 'One decoupled multi-OEM core with thin vendor adapters and staged async boot.',
    costAndTimeImpact: '~2,400–3,200 eng-hrs/yr reclaimed (~$240K–$320K/yr at $100/hr) · 60–70% faster OEM launches.',
  },
  {
    company: 'Leading Anime Streaming Platforms',
    track: 'flagship',
    period: '2022 — 2024',
    role: 'Staff & Senior Software Engineer',
    title: 'Adaptive Video Playback (dash.js MSE/ABR/DRM) & 2018 Legacy TV Hardening',
    evidenceScope: '529+ commits · TV & cross-platform video players',
    whatIDelivered:
      'Fixed dash.js MSE track-switching, ABR throughput, Widevine/PlayReady DRM, and 2018 TV OOM/lifecycle defects—sustaining >99% crash-free playback reliability and >=95% console-error-free sessions monitored via Datadog RUM & Mux.',
    beforeState: '2018 Smart TV OOM crashes and OEM certification rejections delaying releases by weeks.',
    afterState: 'Hardware capability profiles, bounded memory teardown, and deterministic certification test gates.',
    costAndTimeImpact: '~350–500 eng & QA hrs/yr saved (~$35K–$50K/yr) while protecting legacy-TV retention.',
  },
  {
    company: 'Leading Anime Streaming Platforms',
    track: 'flagship',
    period: '2022 — 2025',
    role: 'Staff & Senior Software Engineer',
    title: 'Reusable AWS CDK React/Vue SPA Templates, Terraform CI/CD & Ephemeral Previews',
    evidenceScope: '98+ commits · CDK SPA templates, Terraform, npm publish & previews',
    whatIDelivered: 'Built reusable TypeScript React/Vue AWS CDK SPA templates (S3 + CloudFront cache policies), CodeBuild-to-GitHub Actions CI/CD, monorepo npm publishing, and auto-expiring PR previews.',
    beforeState: 'Hand-rolled CloudFront configs, stale sandbox caches, and manual staging queues (~20–30 hrs/mo).',
    afterState: 'Standardized CDK/Terraform templates, automated package publishing, and self-cleaning previews.',
    costAndTimeImpact: '~500–750 eng-hrs/yr saved (~$50K–$75K/yr) plus zero idle preview AWS spend.',
  },
  {
    company: 'Leading Anime Streaming Platforms',
    track: 'flagship',
    period: '2024 — 2025',
    role: 'Staff Software Engineer',
    title: 'Internal Content/Editor Backend Services & Reference Vue TypeScript Client',
    evidenceScope: '238+ commits · Node.js/DynamoDB services & strict-TS Vue client',
    whatIDelivered:
      'Built Node.js/DynamoDB editorial APIs and consolidated strict-TypeScript Vue validation, typed contracts, and modular UI boundaries.',
    beforeState: 'Scattered client validation rules and manual schema updates causing recurring regressions.',
    afterState: 'Centralized validation, shared domain contracts, and automated CI checks.',
    costAndTimeImpact: '~200–300 eng-hrs/yr saved (~$20K–$30K/yr) in editorial triage and defect escapes.',
  },
  {
    company: 'Leading Anime Streaming Platforms',
    track: 'legacy',
    period: '2021 — 2023',
    role: 'Software Engineer',
    title: 'Shared Consumer Web Design System & 7-SPA Dependency Orchestration',
    evidenceScope: '990+ commits · Shared Web Style Guide & 7 consumer SPAs',
    whatIDelivered:
      'Co-led Leading Anime Streaming Platforms’ shared Vue component design system and synchronized cross-SPA dependency rollouts across Shows, Video Player, Home, Signup, Account, and Status.',
    beforeState: 'Duplicated UI components, inconsistent geo init, and brittle manual bumps across 7 SPAs.',
    afterState: 'Versioned shared component library with uniform region boot and repeatable releases.',
    costAndTimeImpact: '~400–520 eng-hrs/yr saved (~$40K–$52K/yr) eliminating cross-SPA UI drift.',
  },
  {
    company: 'Leading Anime Streaming Platforms',
    track: 'legacy',
    period: '2021 — 2023',
    role: 'Software Engineer',
    title: 'Web Video Player SPA & Parallelized Mobile Playback Facade',
    evidenceScope: '367+ commits · Web Video Player, sprite plugin & Mobile Playback API',
    whatIDelivered:
      'Co-led the production Web Video Player SPA (controls, scrub sprite thumbnails, entitlement/region gating) and parallelized upstream playback calls in the Mobile Playback Facade.',
    beforeState: 'Sequential backend playback calls adding startup latency across fragmented player code.',
    afterState: 'Parallel Promise fan-out in the playback facade and hardened desktop/mobile web playback.',
    costAndTimeImpact: '~250–350 eng-hrs/yr saved (~$25K–$35K/yr) + lower time-to-first-frame at scale.',
  },
  {
    company: 'Leading Anime Streaming Platforms',
    track: 'legacy',
    period: '2021 — 2023',
    role: 'Software Engineer',
    title: '0-to-1 Discord Rich Presence Service & Zero-Downtime Multi-Repo Sunset',
    evidenceScope: '366+ commits · Rich Presence backend + 4-repo web integration & sunset',
    whatIDelivered:
      'Delivered Leading Anime Streaming Platforms’ Discord Rich Presence backend and web integration 0-to-1, then executed a zero-downtime 4-repo teardown during the platform consolidation.',
    beforeState: 'No live social viewing channel on Web and no clean deprecation path post-merger.',
    afterState: 'Organic Discord discovery followed by full multi-repo retirement removing cloud overhead.',
    costAndTimeImpact: '~$12K–$24K/yr in avoided ongoing AWS/on-call maintenance + zero sunset downtime.',
  },
  {
    company: 'Leading Anime Streaming Platforms',
    track: 'legacy',
    period: '2021',
    role: 'Software Engineer',
    title: 'Event-Driven CMS Publishing Pipeline (DynamoDB → AWS Lambda → CodeBuild)',
    evidenceScope: '128 commits · DynamoDB change streams, Lambda & CodeBuild automation',
    whatIDelivered:
      'Built an automated AWS CMS publishing pipeline connecting DynamoDB streams through AWS Lambda into CodeBuild static deploys with defensive payload guards.',
    beforeState: 'Manual engineering builds on every CMS content update (~8–12 eng-hrs/wk interrupted).',
    afterState: 'Hands-free event-driven CMS-to-production deployment pipeline.',
    costAndTimeImpact: '~400–550 eng-hrs/yr reclaimed (~$40K–$55K/yr) from engineering queues.',
  },
]);
