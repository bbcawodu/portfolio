import { OPENCLIENT_PACKAGES } from './openclientPackagesData.ts';
import {
  BUILD_ONCE_REPO,
  makePkg,
  npmPackageUrl,
  type PublishedNpmPackage,
} from './packageRecord.ts';

export { npmPackageUrl, OPENCLIENT_PACKAGES, type PublishedNpmPackage };

/** All published packages in the `@build-once-spa/*` cloud-agnostic edge delivery, IaC & governance suite. */
export const BUILD_ONCE_PACKAGES: ReadonlyArray<PublishedNpmPackage> = Object.freeze([
  makePkg('@build-once-spa/governance', '0.46.0',
    'Parameterized .ts/.json config, RFC-001/005 gates, deterministic 5-state Delivery FSM (auto-reopen on prod failure) & AI agent verification.',
    '5-State Delivery FSM & AI Gates', `${BUILD_ONCE_REPO}/tree/main/packages/governance`),
  makePkg('@build-once-spa/runtime-base-path', '0.3.0',
    'Zero-dependency runtime base-path resolver, Webpack publicPath & packaged file:// fallback.',
    'Zero Per-Env Rebuilds', `${BUILD_ONCE_REPO}/tree/main/packages/runtime-base-path`),
  makePkg('@build-once-spa/vite', '0.2.3',
    'Vite plugin injecting synchronous runtime base-path bootstrap & preload-scanner rewrite for build-once SPAs.',
    'Drop-In Vite Build-Once Adapter', `${BUILD_ONCE_REPO}/tree/main/packages/vite-adapter`),
  makePkg('@build-once-spa/react', '0.1.5',
    'React Context, hooks, static asset components & React Router basename helpers.',
    'React Runtime Subpath Routing', `${BUILD_ONCE_REPO}/tree/main/packages/react-adapter`),
  makePkg('@build-once-spa/vue', '0.1.5',
    'Vue 3 plugin, composable & Vue Router base-path helper.',
    'Vue 3 Runtime Subpath Routing', `${BUILD_ONCE_REPO}/tree/main/packages/vue-adapter`),
  makePkg('@build-once-spa/cdk-spa-preview', '0.3.1',
    'Optional AWS IaC adapter implementing SpaHostingPort private origin previews & canary routing.',
    'Optional AWS Preview Adapter ($8/mo)', `${BUILD_ONCE_REPO}/tree/main/packages/cdk-spa-preview`),
  makePkg('@build-once-spa/deploy-cli', '0.7.7',
    'CI-agnostic CLI for version.json stamping, static host adapters & post-deploy live Chromium regression with CDN retry polling.',
    'SHA Stamp & Post-Deploy Live Verify', `${BUILD_ONCE_REPO}/tree/main/packages/deploy-cli`),
  makePkg('@build-once-spa/npm-publisher', '0.3.1',
    'Registry-agnostic topological monorepo publisher & secret-free .npmrc synchronizer.',
    'Topological Multi-Package Publish', `${BUILD_ONCE_REPO}/tree/main/packages/npm-publisher`),
  makePkg('@build-once-spa/agentic', '0.30.1',
    'Model-agnostic agentic engineering CLI and programmatic API for portable AI context packs, cross-model session handoffs, and cost/freedom-aware routing.',
    'Context Sync, Tool Floor & Cost Router', `${BUILD_ONCE_REPO}/tree/main/packages/agentic`),
  makePkg('@build-once-spa/client-router', '0.3.1',
    'Zero-dependency client-side history/subpath router for build-once SPAs.',
    'Published Platform Package', `${BUILD_ONCE_REPO}/tree/main/packages/client-router`),
  makePkg('@build-once-spa/app-boot', '0.4.0', 'Zero-dependency, SSR-safe deterministic 7-phase SPA boot pipeline with typed context passing, LIFO disposal, and structured boot tracing.',
    'Published Platform Package', `${BUILD_ONCE_REPO}/tree/main/packages/app-boot`),
  makePkg('@build-once-spa/contracts', '0.5.0', 'Zero-runtime-dependency pure TypeScript structural contracts for environment tiers, logging, event buses, reactive state, plugins, and telemetry.',
    'Published Platform Package', `${BUILD_ONCE_REPO}/tree/main/packages/contracts`),
  makePkg('@build-once-spa/k8s-paas', '0.2.0', 'Score.dev-aligned WorkloadSpec schema, strict validator, #390 release-channel overlay merger, and immutable OCI digest policy implementing ContainerWorkloadPort.',
    'Published Platform Package', `${BUILD_ONCE_REPO}/tree/main/packages/k8s-paas`),
  makePkg('@build-once-spa/math', '0.2.1', 'Zero-dependency Wave-0 math primitives for scalar, geometry, scroll, stats, and quantization.',
    'Published Platform Package', `${BUILD_ONCE_REPO}/tree/main/packages/math`),
  makePkg('@build-once-spa/webpack', '0.1.4', 'Zero-dependency Webpack 5 plugin (processAssets hook) pairing synchronous runtime __webpack_public_path__ bootstrap with bundler-agnostic app-shell transforms.',
    'Published Platform Package', `${BUILD_ONCE_REPO}/tree/main/packages/webpack`),
]);

/** Derived single-source package counts preventing stale hardcoded numbers across routes and cards. */
export const BUILD_ONCE_PACKAGE_COUNT = BUILD_ONCE_PACKAGES.length;
export const OPENCLIENT_PACKAGE_COUNT = OPENCLIENT_PACKAGES.length;
export const TOTAL_PUBLISHED_PACKAGES = BUILD_ONCE_PACKAGE_COUNT + OPENCLIENT_PACKAGE_COUNT;

const PACKAGE_BY_NAME: ReadonlyMap<string, PublishedNpmPackage> = new Map(
  [...BUILD_ONCE_PACKAGES, ...OPENCLIENT_PACKAGES].map((pkg) => [pkg.name, pkg]),
);

/** Resolves a package's full metadata record from the single-source registry manifest. */
export function getPublishedPackage(pkgName: string): PublishedNpmPackage | undefined {
  return PACKAGE_BY_NAME.get(pkgName);
}

/** Resolves a package's current tracked version from the single-source registry manifest. */
export function getPublishedPackageVersion(pkgName: string): string {
  return PACKAGE_BY_NAME.get(pkgName)?.version ?? 'latest';
}
