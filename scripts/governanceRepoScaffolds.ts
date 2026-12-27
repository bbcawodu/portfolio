import type { RepoScaffoldsConfig } from '@build-once-spa/governance';

/** Declarative workflow and PR-template scaffold settings for `build-once-gov repo sync`. */
export const PORTFOLIO_REPO_SCAFFOLDS: RepoScaffoldsConfig = {
  workflows: {
    buildOnceDelivery: {
      enabled: true,
      name: 'Build-Once SPA Verify & Multi-Target Delivery',
      artifactNamePrefix: 'portfolio-dist',
      distDir: 'dist',
      configPath: 'build-once-spa.config.ts',
      nodeVersionFile: '.nvmrc',
      runInstall: true,
      typecheckCommand: 'npm run check:parallel',
      lintCommand: '',
      buildCommand: 'npm run build:ci',
      testCommand: 'npm run test:ci',
      runQualityCheck: false,
      requireTicket: true,
      firebase: {
        gcpProjectId: 'openweb-static-hosting',
        firebaseSiteId: 'bbcawodu-portfolio',
        distDir: 'dist',
        verifyExpectSelector: 'main',
        deployCli: 'npx --yes @build-once-spa/deploy-cli@0.5.11',
        govCli: 'npx --yes @build-once-spa/governance@0.19.2',
      },
      pages: {
        basePath: '/portfolio',
        distDir: 'dist',
        verifyLiveUrl: 'https://bbcawodu.github.io/portfolio/',
        verifyExpectSelector: 'main',
        deployCli: 'npx --yes @build-once-spa/deploy-cli@0.5.11',
        govCli: 'npx --yes @build-once-spa/governance@0.19.2',
        postDeployJobName: 'sync-root-domain',
        postDeployCommand: 'node scripts/dispatch-root-deploy.ts',
        postDeployVerifyCommand:
          'node scripts/verify-live-origin.ts --url https://bbcawodu.github.io/ --expected-sha "$GITHUB_SHA" --retry-attempts 48 --retry-delay-ms 5000',
      },
    },
    rfcCompliance: {
      enabled: true,
      configPath: 'build-once-spa.config.ts',
      rfcRef: 'v2.46',
      allFiles: true,
      govCli: 'npx --yes @build-once-spa/governance@0.19.2',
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
};
