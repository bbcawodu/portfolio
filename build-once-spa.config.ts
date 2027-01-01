import {
  resolveAgenticBaseContextDir,
  resolveAgenticBaseRulesRegistryPath,
} from '@build-once-spa/agentic';
import { defineGovernanceConfig } from '@build-once-spa/governance/config';
import { PORTFOLIO_REPO_SCAFFOLDS } from './scripts/governanceRepoScaffolds.ts';

const GOV_CLI_PIN = 'npx --yes @build-once-spa/governance@0.53.1';
const wf = PORTFOLIO_REPO_SCAFFOLDS.workflows;
const delivery = wf?.buildOnceDelivery;

export default defineGovernanceConfig({
  presets: ['rfc-001', 'spa-app'],
  lint: {
    noFrameworks: true,
    emptyDirs: { enabled: true },
    siblingPaths: { enabled: true },
    strictHygiene: { mode: 'enforce' },
    structure: {
      mode: 'enforce',
      sourceRoots: ['src', 'scripts'],
      spaSrcTopology: { mode: 'enforce', roots: ['src'] },
      granularImports: {
        mode: 'error',
        scope: 'all',
        checkNoWildcardReexport: true,
        checkNoLocalWildcardReexport: true,
      },
    },
  },
  coverage: {
    minLines: 80,
    minBranches: 75,
    minFuncs: 80,
    includes: [
      'dist-lib/app/**/*.js',
      'dist-lib/components/**/*.js',
      'dist-lib/features/**/*.js',
      'dist-lib/routes/**/*.js',
      'dist-lib/shared/**/*.js',
      'scripts/live-origin/chromeStartup.ts',
      'scripts/config/defaults.ts',
      'scripts/dispatch-root-deploy.ts',
      'scripts/live-origin/externalMetadataRetry.ts',
      'scripts/live-origin/liveOriginNetworkTracker.ts',
      'scripts/live-origin/liveOriginResponsePolicy.ts',
      'scripts/live-origin/verifyLiveOriginEnv.ts',
      'scripts/live-origin/verifyLiveOriginParsers.ts',
      'scripts/upstreamHttp.ts',
      'scripts/upstreamEcosystemSources.ts',
    ],
    excludes: ['**/__tests__/**'],
    tests: ['src/**/__tests__/*.test.ts', 'scripts/**/__tests__/*.test.ts'],
  },
  docBudget: {
    maxWords: 2500,
    includeGlobs: ['README.md', 'CODEBASE_TOUR.md', 'docs/**/*.md'],
  },
  rfcScore: {
    rfcRepo: 'bbcawodu/engineering-rfcs',
    rfcRef: 'v2.88',
    baseRef: 'origin/main',
    allFiles: true,
    failUnder: 85,
    warnUnder: 95,
  },
  changesetPolicy: {
    requiredTemplateSections: [
      'Linked Issue / Ticket',
      'Overview',
      'Description',
      'Testing Instructions',
      'Before & After Visual Evidence',
      'Operational Readiness Checklist',
    ],
    requiredPrBodySections: [
      'Linked Issue / Ticket',
      'Overview',
      'Description',
      'Testing Instructions',
      'Before & After Visual Evidence',
      'Operational Readiness Checklist',
    ],
    conventionalTitle: {
      enabled: true,
      requireScope: false,
    },
    diffSizeBudget: {
      warnLines: 300,
      maxLines: 750,
      excludeGlobs: [
        'dist/**',
        'dist-lib/**',
        'package-lock.json',
        'public/bradley-awodu-principal-brief.pdf',
      ],
    },
    operationalChecklist: {
      enabled: true,
      mode: 'warn',
    },
    previewTesting: {
      enabled: true,
    },
    visualEvidence: {
      enabled: true,
    },
    publishSafety: {
      enabled: true,
    },
    ticketPolicy: {
      required: true,
    },
  },
  aiContext: {
    extends: [resolveAgenticBaseContextDir()],
    targets: [
      { kind: 'agents-md', path: 'AGENTS.md' },
      { kind: 'claude-md', path: 'CLAUDE.md' },
      { kind: 'gemini-md', path: 'GEMINI.md' },
    ],
    rfc: { ref: 'v2.88' },
    rules: {
      extends: [resolveAgenticBaseRulesRegistryPath()],
      digest: { format: 'cue-index' },
    },
  },
  delivery: {
    verification: {
      floor: 'agentic',
      preProdFloor: 'agentic',
      postProdFloor: 'agentic',
    },
  },
  repoScaffolds: {
    ...PORTFOLIO_REPO_SCAFFOLDS,
    workflows: {
      ...wf,
      ...(delivery ? {
        buildOnceDelivery: {
          ...delivery,
          ...(delivery.firebase ? { firebase: { ...delivery.firebase, govCli: GOV_CLI_PIN } } : {}),
          ...(delivery.pages ? { pages: { ...delivery.pages, govCli: GOV_CLI_PIN } } : {}),
        },
      } : {}),
      ...(wf?.rfcCompliance ? { rfcCompliance: { ...wf.rfcCompliance, rfcRef: 'v2.88' } } : {}),
    },
  },
});
