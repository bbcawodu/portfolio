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
}

/** Verified Funimation & Crunchyroll contributions grounded in 4,224 commits across 35 production repos. */
export const STREAMING_CAREER_DELIVERABLES: ReadonlyArray<CareerDeliverable> = Object.freeze([
  {
    company: 'Crunchyroll (Sony Pictures)',
    period: '2022 — 2025',
    role: 'Staff & Senior Software Engineer',
    title: 'Multi-OEM Smart TV Unification & Dependency Inversion (180+ Shared Packages)',
    evidenceScope: '1,669+ commits across shared TV packages, unified TV shell, Samsung Tizen, LG webOS & Sky TV repos',
    whatIDelivered:
      'Architected the DeviceContext capability-contract & dependency-injection layer across 180+ shared React/TypeScript/Redux npm packages—converting forked Tizen, webOS, and Sky discovery/player apps into one multi-OEM platform supporting Samsung Tizen, LG webOS, Hisense VIDAA, Sky, Vizio, and TitanOS (~20M paid subscribers) while eliminating 75,000+ LOC of duplicated code.',
    beforeState:
      'Every feature, bug fix, or certification change required duplicate work across 4–6 forked TV repos (~2.5× eng duplication), 3–5 weeks per new OEM port, and recurring platform-specific regressions.',
    afterState:
      'Single decoupled multi-OEM client core with thin OEM adapters, staged async bootstrapping, and versioned shared npm packages powering 6+ living-room platforms.',
    costAndTimeImpact:
      'Est. ~2,400–3,200 eng-hrs/yr reclaimed (~$240K–$320K/yr across a 12–15 eng TV org at $100/hr) + 60–70% faster OEM launch cycles.',
  },
  {
    company: 'Crunchyroll (Sony Pictures)',
    period: '2022 — 2024',
    role: 'Staff & Senior Software Engineer',
    title: 'Adaptive Video Playback (dash.js MSE/ABR/DRM) & 2018 Legacy TV Hardening',
    evidenceScope: '529+ commits across webOS, Tizen, Sky video players & cross-platform Android/iOS/Web player clients',
    whatIDelivered:
      'Resolved low-level dash.js MSE track-switching, ABR throughput, Widevine/PlayReady DRM, lazy-loading memory spikes, Tizen 3.0 .wgt packaging, certification background-lifecycle bugs, and tablet/mobile player rotation defects—sustaining >99th-percentile playback reliability monitored via Datadog & Mux.',
    beforeState:
      'OOM crashes, certification rejections, and playback stalls on memory-constrained 2018 Smart TVs causing multi-week OEM resubmission delays and subscriber churn risk.',
    afterState:
      'Hardware capability profiles, bounded memory lifecycle teardown, deterministic focus/navigation fixes, and high-coverage Jest/Playwright test gates passing OEM certification.',
    costAndTimeImpact:
      'Est. ~350–500 eng & QA hrs/yr saved (~$35K–$50K/yr) in certification rework while protecting subscription retention across legacy living-room hardware.',
  },
  {
    company: 'Crunchyroll (Sony Pictures)',
    period: '2022 — 2025',
    role: 'Staff & Senior Software Engineer',
    title: 'Reusable AWS CDK React/Vue SPA Templates, Terraform CI/CD & Ephemeral Previews',
    evidenceScope: '98+ commits across React/Vue CDK SPA templates, Terraform infra, npm publish tooling & ephemeral preview workflows',
    whatIDelivered:
      'Engineered reusable TypeScript React & Vue AWS CDK SPA templates (S3 + managed CloudFront cache policies + short-circuit deploys), CodeBuild-to-GitHub Actions CI/CD, monorepo npm publishing automation, and ephemeral PR preview teardown workflows.',
    beforeState:
      'Hand-rolled per-repo CloudFront configs, stale sandbox cache bugs, slow rebuild-per-environment CI pipelines, and manual staging bottlenecks (~20–30 eng-hrs/mo per team).',
    afterState:
      'Standardized CDK/Terraform SPA delivery templates, automated npm package publishing, and self-cleaning ephemeral PR previews.',
    costAndTimeImpact:
      'Est. ~500–750 eng-hrs/yr saved (~$50K–$75K/yr) across web/TV teams plus elimination of idle staging & unexpired preview AWS waste.',
  },
  {
    company: 'Crunchyroll (Sony Pictures)',
    period: '2024 — 2025',
    role: 'Staff Software Engineer',
    title: 'Internal Content/Editor Backend Services & Reference Vue TypeScript Client',
    evidenceScope: '238+ commits across Node.js/DynamoDB backend services & strict-TypeScript Vue reference frontend',
    whatIDelivered:
      'Built internal Node.js/DynamoDB API services and consolidated strict-TypeScript Vue client validation, typed enums, and modular component boundaries to harden editorial tooling.',
    beforeState:
      'Scattered client validation rules and manual content schema updates producing brittle regressions and engineering escalations.',
    afterState:
      'Centralized field validation, strict shared domain contracts, and automated CI pipelines cutting defect escapes.',
    costAndTimeImpact:
      'Est. ~200–300 eng-hrs/yr saved (~$20K–$30K/yr) in editorial triage and regression fixes.',
  },
  {
    company: 'Funimation (Sony Pictures)',
    period: '2021 — 2023',
    role: 'Software Engineer',
    title: 'Shared Consumer Web Design System & 7-SPA Dependency Orchestration',
    evidenceScope: '990+ commits across the shared Web Style Guide and 7 consumer micro-frontend SPAs',
    whatIDelivered:
      'Co-led Funimation’s shared Vue/Web component design system and synchronized cross-SPA dependency/install workflows powering Shows, Video Player, Home, Signup, User Management, and Server Status web apps.',
    beforeState:
      'Duplicated UI components, inconsistent geo/region initialization, and brittle manual dependency bumps across 7 separate web SPA repositories.',
    afterState:
      'Centralized, versioned shared component library with uniform region handling and repeatable multi-SPA dependency updates.',
    costAndTimeImpact:
      'Est. ~400–520 eng-hrs/yr saved (~$40K–$52K/yr) eliminating cross-SPA UI drift and release friction.',
  },
  {
    company: 'Funimation (Sony Pictures)',
    period: '2021 — 2023',
    role: 'Software Engineer',
    title: 'Funimation Web Video Player SPA & Parallelized Mobile Playback Facade',
    evidenceScope: '367+ commits across Web Video Player, Shows SPA, sprite-thumbnail plugin & Mobile Playback Facade API',
    whatIDelivered:
      'Co-led the production Funimation Web Video Player SPA (controls, scrub-bar sprite thumbnails, entitlement/region gating) and refactored the Mobile Playback Facade service to execute upstream playback requests in parallel.',
    beforeState:
      'Sequential backend playback calls adding avoidable startup latency alongside fragmented player/catalog defect triage.',
    afterState:
      'Parallelized Promise fan-out in the playback facade and hardened web video player experience across desktop and mobile web.',
    costAndTimeImpact:
      'Est. ~250–350 eng-hrs/yr saved (~$25K–$35K/yr) in playback triage + measurably lower time-to-first-frame across millions of anime streams.',
  },
  {
    company: 'Funimation (Sony Pictures)',
    period: '2021 — 2023',
    role: 'Software Engineer',
    title: '0-to-1 Discord Rich Presence Service & Zero-Downtime Multi-Repo Sunset',
    evidenceScope: '366+ commits in the Rich Presence backend service + cross-SPA web integration & clean retirement',
    whatIDelivered:
      'Led 0-to-1 architecture and delivery of Funimation’s Discord Rich Presence backend and web player integration—broadcasting live anime watching status to Discord—then executed a clean, zero-downtime retirement across 4 repos during the Crunchyroll platform consolidation.',
    beforeState:
      'No real-time social viewing integration on Funimation Web and no clean cross-SPA deprecation path for legacy services.',
    afterState:
      'Organic social discovery channel on Discord followed by complete cross-repo teardown removing ongoing cloud and maintenance liabilities.',
    costAndTimeImpact:
      'Est. ~$12K–$24K/yr in avoided ongoing AWS/on-call maintenance post-consolidation plus zero regression downtime during sunset.',
  },
  {
    company: 'Funimation (Sony Pictures)',
    period: '2021',
    role: 'Software Engineer',
    title: 'Event-Driven CMS Publishing Pipeline (DynamoDB → AWS Lambda → CodeBuild)',
    evidenceScope: '128 commits building automated CMS change-stream unmarshalling & build/deploy Lambda triggers',
    whatIDelivered:
      'Engineered an automated AWS CMS publishing pipeline connecting DynamoDB change streams and unmarshalling logic through AWS Lambda into CodeBuild static site deployments with defensive iterable/payload guards.',
    beforeState:
      'Manual engineering interventions required to trigger builds whenever content/marketing updated CMS pages (~8–12 eng-hrs/wk interrupted).',
    afterState:
      'Hands-free event-driven CMS-to-production deployment pipeline executing safely on validated content updates.',
    costAndTimeImpact:
      'Est. ~400–550 eng-hrs/yr reclaimed (~$40K–$55K/yr) by removing routine content deployments from engineering queues.',
  },
]);

export const PRIOR_CAREER_ROLES: ReadonlyArray<PriorRoleEntry> = Object.freeze([
  {
    period: 'Sept 2020 — Mar 2021',
    org: 'JPMorgan Chase',
    role: 'Associate Software Engineer',
    scope: 'Corporate & Investment Banking · Python · KDB+ · Full-Stack Web',
    summary:
      'Led full-stack refactoring and feature delivery for a Corporate & Investment Banking PnL analytics engine web application backed by Python and KDB+.',
  },
  {
    period: 'Oct 2018 — Sept 2020',
    org: 'The Home Depot (Blinds.com)',
    role: 'Associate Software Engineer',
    scope: 'Multi-Brand E-Commerce · ASP.NET · GraphQL · SQL Server · MongoDB',
    summary:
      'Led full-stack development of the Blinds.com customer account experience and internal discount calculator, and co-led refactoring of the multi-brand ASP.NET platform powering Blinds.com, Blinds.ca, AmericanBlinds.com, JustBlinds, and HomeDepot.com.',
  },
  {
    period: 'Nov 2015 — Aug 2018',
    org: 'Care Advisors',
    role: 'Lead Backend Software Engineer',
    scope: 'Healthcare Navigation · Node.js · Python · Clinical Enrollment Workflows',
    summary:
      'Led backend and web application architecture for a healthcare navigation platform enabling care coordinators to manage consumer benefits enrollment and healthcare access workflows.',
  },
]);
