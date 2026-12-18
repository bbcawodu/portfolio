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

/** High-level prior engineering milestone outside Sony streaming organizations. */
export interface PriorRoleEntry {
  period: string;
  org: string;
  role: string;
  scope: string;
  summary: string;
  stack?: ReadonlyArray<string>;
}

/** Verified Funimation & Crunchyroll contributions grounded in 4,224 commits across 35 production repos. */
export const STREAMING_CAREER_DELIVERABLES: ReadonlyArray<CareerDeliverable> = Object.freeze([
  {
    company: 'Crunchyroll (Sony Pictures)',
    period: '2022 — 2025',
    role: 'Staff & Senior Software Engineer',
    title: 'Multi-OEM Smart TV Unification & Dependency Inversion (180+ Shared Packages)',
    evidenceScope: '1,669+ commits · Unified TV shell, Samsung Tizen, LG webOS & Sky TV',
    whatIDelivered: 'Unified forked Tizen, webOS, and Sky apps behind one DeviceContext capability-contract core across 180+ shared npm packages serving 6+ Smart TV platforms (~20M subscribers) and removing 75,000+ duplicated LOC.',
    beforeState: '4–6 forked TV repos (~2.5× feature duplication) and 3–5 weeks per new OEM port.',
    afterState: 'One decoupled multi-OEM core with thin vendor adapters and staged async boot.',
    costAndTimeImpact: '~2,400–3,200 eng-hrs/yr reclaimed (~$240K–$320K/yr at $100/hr) · 60–70% faster OEM launches.',
  },
  {
    company: 'Crunchyroll (Sony Pictures)',
    period: '2022 — 2024',
    role: 'Staff & Senior Software Engineer',
    title: 'Adaptive Video Playback (dash.js MSE/ABR/DRM) & 2018 Legacy TV Hardening',
    evidenceScope: '529+ commits · TV & cross-platform video players',
    whatIDelivered: 'Fixed dash.js MSE track-switching, ABR throughput, Widevine/PlayReady DRM, and 2018 TV OOM/lifecycle defects—sustaining >99th-percentile playback reliability monitored via Datadog & Mux.',
    beforeState: '2018 Smart TV OOM crashes and OEM certification rejections delaying releases by weeks.',
    afterState: 'Hardware capability profiles, bounded memory teardown, and deterministic certification test gates.',
    costAndTimeImpact: '~350–500 eng & QA hrs/yr saved (~$35K–$50K/yr) while protecting legacy-TV retention.',
  },
  {
    company: 'Crunchyroll (Sony Pictures)',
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
    company: 'Crunchyroll (Sony Pictures)',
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
    company: 'Funimation (Sony Pictures)',
    period: '2021 — 2023',
    role: 'Software Engineer',
    title: 'Shared Consumer Web Design System & 7-SPA Dependency Orchestration',
    evidenceScope: '990+ commits · Shared Web Style Guide & 7 consumer SPAs',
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
    evidenceScope: '367+ commits · Web Video Player, sprite plugin & Mobile Playback API',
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
    evidenceScope: '366+ commits · Rich Presence backend + 4-repo web integration & sunset',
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
    evidenceScope: '128 commits · DynamoDB change streams, Lambda & CodeBuild automation',
    whatIDelivered:
      'Built an automated AWS CMS publishing pipeline connecting DynamoDB streams through AWS Lambda into CodeBuild static deploys with defensive payload guards.',
    beforeState: 'Manual engineering builds on every CMS content update (~8–12 eng-hrs/wk interrupted).',
    afterState: 'Hands-free event-driven CMS-to-production deployment pipeline.',
    costAndTimeImpact: '~400–550 eng-hrs/yr reclaimed (~$40K–$55K/yr) from engineering queues.',
  },
]);

/** Verified prior enterprise engineering roles outside Sony streaming organizations. */
export const PRIOR_CAREER_ROLES: ReadonlyArray<PriorRoleEntry> = Object.freeze([
  {
    period: 'Sept 2020 — Mar 2021',
    org: 'JPMorgan Chase',
    role: 'Associate Software Engineer · Corporate & Investment Bank (CIB)',
    scope: 'Python (Django, pandas, kdb+) · React / AGGraph · Air-Gapped Global Trading Desks',
    summary: 'End-to-end ownership of an in-house, air-gapped global PnL & live-charting engine serving Corporate & Investment Bank (CIB) trading desks across global regions. Led cross-stack backend data-pipeline and frontend rendering refactors that improved runtime latency and memory footprint across multi-region live PnL aggregations (exact internal telemetry retained inside JPM’s air-gapped environment); delivered high enough end-to-end impact within 6 months that J.P. Morgan CIB attempted to match an external offer to retain.',
    stack: ['Python', 'Django', 'pandas', 'kdb+', 'React', 'AGGraph'],
  },
  {
    period: 'Oct 2018 — Sept 2020',
    org: 'The Home Depot (Global Custom Commerce / Blinds.com)',
    role: 'Associate Software Engineer',
    scope: 'Multi-Brand E-Commerce · C# / ASP.NET · RabbitMQ · NServiceBus · SQL Server → MongoDB · Angular / React / JS',
    summary: 'Led end-to-end delivery across Blinds.com, AmericanBlinds.com, JustBlinds.com, and HomeDepot.com (blinds vertical & cart slice) using C# / ASP.NET, RabbitMQ, NServiceBus, and Microsoft SQL Server; helped direct a live partial database migration to MongoDB, led an in-house blinds pricing calculator tool, and untangled a mixed Angular / React / JS legacy frontend.',
    stack: ['C# / ASP.NET', 'RabbitMQ', 'NServiceBus', 'SQL Server → MongoDB', 'Angular / React / JS'],
  },
  {
    period: 'Nov 2015 — Aug 2018',
    org: 'Care Advisors',
    role: 'Lead Backend Software Engineer',
    scope: 'Healthcare Navigation · Node.js · Python · Illinois Healthcare Access',
    summary: 'Led development of web applications enabling navigators to manage consumers and helping consumers across Illinois gain access to affordable healthcare.',
    stack: ['Node.js', 'Python', 'Healthcare Access'],
  },
]);
