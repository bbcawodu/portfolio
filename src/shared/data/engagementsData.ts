import { ENGAGEMENTS_LABEL_KEY, ENGAGEMENT_FILTER_ID, resolveEngagementsLabel } from './copy/engagementsCopy.ts';
import { TOTAL_PUBLISHED_PACKAGES } from './packagesData.ts';
import type { EngagementFilterOption, EngagementGovernancePillar, EngagementOffering } from './types.ts';

/** Primary direct contact email for Staff/Principal roles and independent engagements. */
export const ENGAGEMENT_CONTACT_EMAIL = 'awodubradley@gmail.com';

/** Builds an encoded `mailto:` URL pre-filled with an inquiry subject line. */
export function buildEngagementMailtoHref(subject: string): string {
  return `mailto:${ENGAGEMENT_CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;
}

/** Category filters for the 8 independent engineering engagement models. */
export const ENGAGEMENT_FILTERS: ReadonlyArray<EngagementFilterOption> = [
  { id: ENGAGEMENT_FILTER_ID.all, label: resolveEngagementsLabel(ENGAGEMENTS_LABEL_KEY.filterAll) },
  { id: ENGAGEMENT_FILTER_ID.delivery, label: resolveEngagementsLabel(ENGAGEMENTS_LABEL_KEY.filterDelivery) },
  { id: ENGAGEMENT_FILTER_ID.advisory, label: resolveEngagementsLabel(ENGAGEMENTS_LABEL_KEY.filterAdvisory) },
  { id: ENGAGEMENT_FILTER_ID.audits, label: resolveEngagementsLabel(ENGAGEMENTS_LABEL_KEY.filterAudits) },
  { id: ENGAGEMENT_FILTER_ID.oss, label: resolveEngagementsLabel(ENGAGEMENTS_LABEL_KEY.filterOss) },
];

/** Eight structured independent engineering, advisory, and productized models (scope/cadence only). */
export const ENGAGEMENT_OFFERINGS: ReadonlyArray<EngagementOffering> = [
  {
    id: 'fixed-fee-sow',
    category: ENGAGEMENT_FILTER_ID.delivery,
    categoryLabel: resolveEngagementsLabel(ENGAGEMENTS_LABEL_KEY.filterDelivery),
    title: 'Fixed-Fee Deliverable Engineering (1099 / C2C)',
    cadence: '4–8 Week Fixed-Scope SOW',
    summary:
      'Milestone-driven architecture and production implementation for streaming clients, strict-TS platform migrations, and zero-trust security planes with clear acceptance criteria.',
    proof: 'Backed by @build-once-spa/governance AST gates, isolated worktree delivery, and headless Chromium verification.',
    deliverables: ['Fixed SOW + Acceptance Criteria', 'Strict-TS / Zero-Stub PRs', 'Live Chrome & CI Sign-Off'],
    mailtoSubject: 'Inquiry: Fixed-Fee Deliverable Engineering (4-8 Week SOW)',
  },
  {
    id: 'fractional-retainer',
    category: ENGAGEMENT_FILTER_ID.advisory,
    categoryLabel: resolveEngagementsLabel(ENGAGEMENTS_LABEL_KEY.filterAdvisory),
    title: 'Fractional Staff / Principal Retainers',
    cadence: 'Monthly Retainer (10–15 hrs/wk)',
    summary:
      'Ongoing Principal-level technical leadership for Seed–Series B teams needing CTV, Web Platform, or Security Control Plane direction without a full-time executive search.',
    proof: 'Weekly architecture clinics, RFC authorship, critical-path unblocking, and automated PR governance.',
    deliverables: ['Weekly Architecture Clinic', 'RFC & Design Reviews', 'Critical-Path Unblocking'],
    mailtoSubject: 'Inquiry: Fractional Staff / Principal Retainer',
  },
  {
    id: 'productized-audit',
    category: ENGAGEMENT_FILTER_ID.audits,
    categoryLabel: resolveEngagementsLabel(ENGAGEMENTS_LABEL_KEY.filterAudits),
    title: 'Productized Fixed-Scope Audits',
    cadence: '1–2 Week Fixed-Scope Audit',
    summary:
      'Deep-dive technical assessment across CTV/Web performance, CI governance, or Zero-Trust AWS IAM—delivering an executive findings report and prioritized remediation roadmap.',
    proof: 'Combines automated rfc:score, CDK IAM assertions, and 4-viewport CDP containment sweeps with manual review.',
    deliverables: ['Executive Findings Brief', 'CDP & IAM Verification', 'Prioritized Remediation SOW'],
    mailtoSubject: 'Inquiry: Productized Fixed-Scope Audit (1-2 Weeks)',
  },
  {
    id: 'commercial-oss',
    category: ENGAGEMENT_FILTER_ID.oss,
    categoryLabel: resolveEngagementsLabel(ENGAGEMENTS_LABEL_KEY.filterOss),
    title: 'Commercial OSS & Custom OEM Adapters',
    cadence: 'Enterprise SLA / Custom Adapter',
    summary:
      'Priority support SLAs and bespoke device/runtime adapters built on @openwebclient/* and @build-once-spa/*—including Tizen/webOS certification kits and OIDC plugins.',
    proof: `${TOTAL_PUBLISHED_PACKAGES} published npm packages sharing one acyclic, framework-agnostic TypeScript core.`,
    deliverables: ['Custom OEM / Framework Adapter', 'Priority Support SLA', 'Certification Test Suite'],
    mailtoSubject: 'Inquiry: Commercial OSS Support / Custom OEM Adapter',
  },
  {
    id: 'devtooling-micro-saas',
    category: ENGAGEMENT_FILTER_ID.oss,
    categoryLabel: resolveEngagementsLabel(ENGAGEMENTS_LABEL_KEY.filterOss),
    title: 'Custom DevTooling & Micro-SaaS Architecture',
    cadence: 'MVP / Architecture Engagement',
    summary:
      'End-to-end engineering of B2B developer tools, delivery-FSM verifiers, and PR governance apps built on edge-hosted SPAs and zero-trust OAuth/KMS backends.',
    proof: 'Reuses battle-tested 5-State Delivery FSM and static edge hosting patterns for rapid MVP launch.',
    deliverables: ['GitHub App / CLI Architecture', 'Edge SPA + Zero-Trust Auth', 'Self-Serve Onboarding'],
    mailtoSubject: 'Inquiry: Custom DevTooling & Micro-SaaS Architecture',
  },
  {
    id: 'startup-advisory-fast',
    category: ENGAGEMENT_FILTER_ID.advisory,
    categoryLabel: resolveEngagementsLabel(ENGAGEMENTS_LABEL_KEY.filterAdvisory),
    title: 'Startup Technical Advisory (FAST Equity)',
    cadence: 'FAST Equity Advisory',
    summary:
      'Strategic technical counsel for early-stage founders on platform foundations, hiring panel calibration, and architecture sign-off under standard Founder Institute FAST terms.',
    proof: 'Instant architectural templates from build-once-spa and openclient-security-plane compress months of setup.',
    deliverables: ['2-4 hrs/mo Strategic Counsel', 'Hiring Panel Calibration', 'Architecture Sign-Off'],
    mailtoSubject: 'Inquiry: Startup Technical Advisory (FAST Equity)',
  },
  {
    id: 'turnkey-delivery-studio',
    category: ENGAGEMENT_FILTER_ID.delivery,
    categoryLabel: resolveEngagementsLabel(ENGAGEMENTS_LABEL_KEY.filterDelivery),
    title: 'Turnkey 0-to-1 Regulated Delivery Studio',
    cadence: '0-to-1 Turnkey Studio Build',
    summary:
      'Full 0-to-1 product build, CI/IaC pipeline, and compliance-ready architecture for regulated Seed/Series A teams in Healthcare, FinTech, and Streaming.',
    proof: 'Principal-owned architecture and merge gates paired with sharded parallel execution and live E2E.',
    deliverables: ['0-to-1 Production MVP', 'IaC & Fail-Closed CI/CD', 'Compliance & Test Evidence'],
    mailtoSubject: 'Inquiry: Turnkey 0-to-1 Regulated Delivery Studio',
  },
  {
    id: 'ai-workflow-workshops',
    category: ENGAGEMENT_FILTER_ID.audits,
    categoryLabel: resolveEngagementsLabel(ENGAGEMENTS_LABEL_KEY.filterAudits),
    title: 'Enterprise AI-Workflow & RFC Enablement Workshops',
    cadence: '1–2 Day Workshop / 4-Wk Cohort',
    summary:
      'Hands-on engineering enablement for VPs of Engineering eliminating AI-generated stub leakage and slow reviews via mechanical CI governance and worktree DAG workflows.',
    proof: 'Curriculum grounded in 124 executable RFC invariants and proven high-throughput delivery metrics.',
    deliverables: ['Executive Architecture Brief', 'Repo Governance Setup', 'Worktree DAG Playbook'],
    mailtoSubject: 'Inquiry: Enterprise AI-Workflow & RFC Enablement Workshop',
  },
];

/** Four contractual and operational safeguards governing independent engagements. */
export const ENGAGEMENT_GOVERNANCE_PILLARS: ReadonlyArray<EngagementGovernancePillar> = [
  {
    id: 'fixed-outcome-sow',
    label: 'Fixed-Outcome SOW / MSA',
    detail: 'Clear milestones, acceptance criteria, and change-order discipline.',
  },
  {
    id: 'c2c-llc-ready',
    label: 'C2C / LLC Ready',
    detail: 'Contracting via single-member LLC with E&O / Cyber coverage.',
  },
  {
    id: 'background-ip-carveout',
    label: 'Clean Background-IP Carve-Out',
    detail: 'Explicit Schedule B protection for pre-existing OSS tooling.',
  },
  {
    id: 'isolated-environments',
    label: 'Dedicated Isolated Environments',
    detail: 'Separate hardware profiles, SSH keys, and zero-egress NDA hygiene.',
  },
];
