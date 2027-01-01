/** Composition-root upstream metadata, npm search, repository, and canonical site defaults (`RFC-004`). */
export const PORTFOLIO_UPSTREAM_DEFAULTS = Object.freeze({
  rfcManifestUrl:
    'https://raw.githubusercontent.com/bbcawodu/engineering-rfcs/main/rules/rfc-manifest.json',
  openClientRegistryUrl:
    'https://raw.githubusercontent.com/openwebclient/openwebclient/main/packages/ui-tokens/src/sbcTags.ts',
  postMortemsApiUrl:
    'https://api.github.com/repos/bbcawodu/engineering-rfcs/contents/docs/post-mortems',
  npmSearchApiUrl: 'https://registry.npmjs.org/-/v1/search',
  buildOnceRepoUrl: 'https://github.com/build-once-spa/Build-Once-SPA-Platform',
  openClientRepoUrl: 'https://github.com/openwebclient/openwebclient',
  engineeringRfcsRepoName: 'bbcawodu/engineering-rfcs',
  engineeringRfcsRepoUrl: 'https://github.com/bbcawodu/engineering-rfcs',
  buildOnceScope: '@build-once-spa',
  openClientScope: '@openwebclient',
  canonicalSiteUrl: 'https://bbcawodu-portfolio.web.app/',
  rootDeployRepo: 'bbcawodu/bbcawodu.github.io',
});
