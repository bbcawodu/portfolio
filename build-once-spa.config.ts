import {
  resolveAgenticBaseContextDir,
  resolveAgenticBaseRulesRegistryPath,
} from '@build-once-spa/agentic';
import { defineGovernanceConfig } from '@build-once-spa/governance';

export default defineGovernanceConfig({
  presets: ['rfc-001', 'spa-app'],
  lint: {
    noFrameworks: true,
    emptyDirs: { enabled: true },
    siblingPaths: { enabled: true },
    strictHygiene: { mode: 'audit' },
    structure: { mode: 'audit' },
  },
  coverage: {
    minLines: 80,
    minBranches: 75,
    minFuncs: 80,
    includes: [
      'dist-lib/config/**/*.js',
      'dist-lib/data/**/*.js',
      'dist-lib/platform/**/*.js',
      'dist-lib/router.js',
      'dist-lib/selectors/**/*.js',
      'dist-lib/services/**/*.js',
      'dist-lib/styles/**/*.js',
      'dist-lib/views/**/displayMatrix*.js',
      'dist-lib/views/shared/icons.js',
      'dist-lib/views/**/render*.js',
      'scripts/chromeStartup.ts',
      'scripts/dispatch-root-deploy.ts',
      'scripts/externalMetadataRetry.ts',
      'scripts/liveOriginNetworkTracker.ts',
      'scripts/liveOriginResponsePolicy.ts',
    ],
    excludes: ['**/__tests__/**'],
    tests: [
      'src/**/__tests__/*.test.ts',
      'tests/portfolio.test.ts',
      'tests/chromeStartup.test.ts',
      'tests/dispatchRootDeploy.test.ts',
      'tests/liveOriginNetworkPolicy.test.ts',
      'tests/tintTokens.test.ts',
    ],
  },
  docBudget: {
    maxWords: 2500,
    includeGlobs: ['README.md', 'CODEBASE_TOUR.md', 'docs/**/*.md'],
  },
  rfcScore: {
    rfcRepo: 'bbcawodu/engineering-rfcs',
    rfcRef: 'v2.46',
    baseRef: 'origin/main',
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
      mode: 'error',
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
    rfc: { ref: 'v2.46' },
    rules: {
      extends: [resolveAgenticBaseRulesRegistryPath()],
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
    workflows: {
      mergeGate: {
        enabled: true,
        configPath: 'build-once-spa.config.ts',
        nodeVersionFile: '.nvmrc',
        runInstall: true,
        typecheckCommand: 'npm run check:parallel',
        lintCommand: '',
        buildCommand: 'npm run build:ci',
        testCommand: 'npm run test:ci',
        extraCommand: '',
        runQualityCheck: false,
        runPrGate: true,
        requireTicket: true,
      },
      ticketSync: {
        enabled: true,
        nodeVersionFile: '.nvmrc',
        runInstall: true,
        includeParentRollup: true,
        includePrDelivery: true,
      },
    },
    prTemplate: {
      enabled: true,
      sectionPrompts: {
        'Testing Instructions': [
          '**Deployed Ephemeral Preview URL:** `https://<preview-host>/` *(automatically backfilled by `build-once-gov sync-preview` once the PR preview deploys; UI PRs require a verified preview URL or explicit non-UI scope)*',
          '**Build Provenance Manifest:** `https://<preview-host>/version.json` *(confirm `commitSha` matches PR head)*',
          '',
          '<!-- Exact commands run after your final edit and observed results, plus preview happy & sad paths. -->',
        ].join('\n'),
        'Before & After Visual Evidence': [
          '<!-- Required for UI / layout / theme PRs (RFC-005 §2.6). Upload PNGs to an unlisted GitHub Gist (`gh gist create` without `--public`) and verify every raw URL returns HTTP 200; NEVER commit `.png` files into Git. For non-UI governance/CI PRs, state N/A. -->',
        ].join('\n'),
      },
    },
  },
});
