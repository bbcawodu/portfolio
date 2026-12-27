import { PORTFOLIO_UPSTREAM_DEFAULTS } from '../config/index.ts';
import { getPublishedPackage } from './packagesData.ts';

/** Package or open-source repository attribution linking an ROI row to its concrete implementation. */
export interface ToolingPackageRef {
  name: string;
  githubUrl: string;
  npmUrl?: string;
}

/** Problem-by-problem before/after money & engineering-time savings from Build-Once-SPA-Platform. */
export interface ToolingRoiRow {
  problem: string;
  deliveredBy: ReadonlyArray<ToolingPackageRef>;
  beforeCost: string;
  afterCost: string;
  annualSavings: string;
  timeSaved: string;
}

function pkgRef(pkgName: string): ToolingPackageRef {
  const pkg = getPublishedPackage(pkgName);
  if (!pkg) {
    throw new Error(`Unknown published package reference in roiData.ts: ${pkgName}`);
  }

  return { name: pkg.name, githubUrl: pkg.githubUrl, npmUrl: pkg.npmUrl };
}

const ENGINEERING_RFCS_REF: ToolingPackageRef = Object.freeze({
  name: PORTFOLIO_UPSTREAM_DEFAULTS.engineeringRfcsRepoName,
  githubUrl: PORTFOLIO_UPSTREAM_DEFAULTS.engineeringRfcsRepoUrl,
});

/** Quantified before-vs-after ROI for a mid-size 12-engineer SPA/CTV team (transparent baseline). */
export const BUILD_ONCE_ROI_ROWS: ReadonlyArray<ToolingRoiRow> = Object.freeze([
  {
    problem: '1. Rebuild-Per-Env CI Sprawl (5 targets × 20 deploys/day)',
    deliveredBy: [
      pkgRef('@build-once-spa/runtime-base-path'),
      pkgRef('@build-once-spa/vite'),
      pkgRef('@build-once-spa/react'),
      pkgRef('@build-once-spa/vue'),
    ],
    beforeCost: '~$680/mo CI runners + 42 eng-hrs/mo waiting & debugging drift',
    afterCost: '~$135/mo single build + <4 eng-hrs/mo artifact promotion',
    annualSavings: '~$6,540/yr infra + ~$45,600/yr eng time',
    timeSaved: '~456 hrs/yr saved',
  },
  {
    problem: '2. Regulated & Multi-Cloud Hosting vs Third-Party Enterprise PaaS',
    deliveredBy: [
      pkgRef('@build-once-spa/cdk-spa-preview'),
      pkgRef('@build-once-spa/deploy-cli'),
    ],
    beforeCost: '$2,500–$4,500/mo Vercel/Netlify Enterprise + BAA/SSO seats',
    afterCost: '$0/mo static edge CDN hosting or $18–$65/mo inside a private cloud account (Private Origin Gate + Edge Functions)',
    annualSavings: '~$29,400–$53,200/yr direct SaaS savings',
    timeSaved: '~120 hrs/yr avoided vendor-security reviews',
  },
  {
    problem: '3. Shared Staging Queue vs Gated Ephemeral PR Previews',
    deliveredBy: [
      pkgRef('@build-once-spa/cdk-spa-preview'),
      pkgRef('@build-once-spa/runtime-base-path'),
    ],
    beforeCost: '~65 eng/QA hrs/mo blocked on staging collisions + $450/mo extra envs',
    afterCost: '$0/mo ephemeral preview channels or ~$8/mo private lifecycle-expiring previews + instant ?preview_token links',
    annualSavings: '~$5,300/yr infra + ~$78,000/yr team velocity',
    timeSaved: '~780 hrs/yr saved',
  },
  {
    problem: '4. Big-Bang Releases vs Cache-Safe Canary Rollout & SHA Verify',
    deliveredBy: [
      pkgRef('@build-once-spa/deploy-cli'),
      pkgRef('@openwebclient/ui-kit'),
    ],
    beforeCost: '2–4 bad prod pushes/yr × 45–90m rollback + stale-cache incidents',
    afterCost: '5%→25%→100% edge CDN canary routing + automated version.json gate (<2m rollback)',
    annualSavings: '~$18,000–$40,000/yr avoided incident & churn impact',
    timeSaved: '~60 hrs/yr incident response saved',
  },
  {
    problem: '5. Manual PR Architecture Review vs Executable RFC-001 DAG Gate',
    deliveredBy: [
      pkgRef('@build-once-spa/governance'),
      ENGINEERING_RFCS_REF,
    ],
    beforeCost: '~24 senior/staff hrs/mo policing cycles, drift & style nitpicks',
    afterCost: '$0/mo automated build-once-spa rfc-score + SARIF annotations',
    annualSavings: '~$34,500/yr Staff review leverage reclaimed',
    timeSaved: '~288 hrs/yr saved',
  },
  {
    problem: '6. Multi-Agent AI Drift & Stub Leakage vs Deterministic Harness (RFC-004)',
    deliveredBy: [
      pkgRef('@build-once-spa/governance'),
      pkgRef('@build-once-spa/npm-publisher'),
      ENGINEERING_RFCS_REF,
    ],
    beforeCost: '~12–20 eng-hrs/mo fixing parallel-agent merge conflicts, TODO stubs & stale tickets',
    afterCost: '$0/mo deterministic RFC-004 CI gates, <=150 LOC boundaries & provider-agnostic ticket sync (GitHub Projects / Jira)',
    annualSavings: '~$14,400–$24,000/yr multi-agent rework avoided (5–12 eng team)',
    timeSaved: '~144–240 hrs/yr saved',
  },
  {
    problem: '7. "Merged ≠ Live" False-Done Tickets vs Deterministic 5-State Delivery FSM (RFC-001 §10.12)',
    deliveredBy: [
      pkgRef('@build-once-spa/governance'),
      pkgRef('@build-once-spa/deploy-cli'),
      ENGINEERING_RFCS_REF,
    ],
    beforeCost: '8–15% post-merge/CDN drift hidden behind "Closed" tickets; 2–48h designer/PM discovery lag + manual Kanban',
    afterCost: 'Automated 5-state FSM (Pending Live → Live Verified / Failed auto-reopen) verified by headless Chrome in 60–180s',
    annualSavings: '~$10,600–$26,250/yr status-chasing & triage saved (10-eng baseline @ $125/hr)',
    timeSaved: '~85–210 hrs/yr saved · 0% false "Done" for AI & humans',
  },
]);
