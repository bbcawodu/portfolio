/** Published npm package metadata with direct npmjs.com and GitHub links. */
export interface PublishedNpmPackage {
  name: string;
  version: string;
  npmUrl: string;
  summary: string;
}

/** Builds a direct, clickable npmjs.com URL for any scoped or unscoped package name. */
export function npmPackageUrl(pkgName: string): string {
  return `https://www.npmjs.com/package/${pkgName}`;
}

function makePkg(name: string, version: string, summary: string): PublishedNpmPackage {
  return { name, version, npmUrl: npmPackageUrl(name), summary };
}

/** All published packages in the `@build-once-spa/*` edge delivery, AWS CDK & governance suite. */
export const BUILD_ONCE_PACKAGES: ReadonlyArray<PublishedNpmPackage> = Object.freeze([
  makePkg('@build-once-spa/governance', '0.1.3', 'Parameterized .ts/.json/package.json config, composable presets, RFC-001 lint, PR/ticket sync & drift audits.'),
  makePkg('@build-once-spa/runtime-base-path', '0.1.0', 'Zero-dependency runtime base-path resolver, Webpack publicPath & packaged file:// fallback.'),
  makePkg('@build-once-spa/vite', '0.1.1', 'Vite plugin injecting synchronous runtime base-path bootstrap & preload-scanner rewrite for build-once SPAs.'),
  makePkg('@build-once-spa/react', '0.1.0', 'React Context, hooks, static asset components & React Router basename helpers.'),
  makePkg('@build-once-spa/vue', '0.1.0', 'Vue 3 plugin, composable & Vue Router base-path helper.'),
  makePkg('@build-once-spa/cdk-spa-preview', '0.1.1', 'AWS CDK v2 construct for private S3 OAC + CloudFront JS 2.0 PR previews & canary routing.'),
  makePkg('@build-once-spa/deploy-cli', '0.1.4', 'CI-agnostic CLI for version.json stamping, static host adapters, live Chromium verify & deploy planning.'),
  makePkg('@build-once-spa/npm-publisher', '0.1.1', 'Registry-agnostic topological monorepo publisher & secret-free .npmrc synchronizer.'),
]);

/** All published packages in the `@openwebclient/*` living-room & zero-framework UI suite. */
export const OPENCLIENT_PACKAGES: ReadonlyArray<PublishedNpmPackage> = Object.freeze([
  makePkg('shared-browser-client-components', '0.1.12', 'Root convenience entry exporting all 64 Web Components, media engines & legacy ES2017 builds.'),
  makePkg('@openwebclient/all', '0.1.12', 'Unified umbrella re-exporting all @openwebclient/* packages and COMPONENT_REGISTRY.'),
  makePkg('@openwebclient/core', '0.1.6', 'EventBus, reactive signals/store, router, i18n, viewport memory reclaimer, PWA SW & WCAG audit.'),
  makePkg('@openwebclient/platform', '0.1.6', '14-target DeviceContext, LRUD spatial nav, gamepad/remote input, OEM hooks & billing.'),
  makePkg('@openwebclient/backend-contract', '0.1.8', 'MediaBackendContract, HTTP retry/errors, open stream/IPTV catalog & InMemory adapter.'),
  makePkg('@openwebclient/backend-jellyfin', '0.1.6', 'Opt-in Jellyfin REST + WebSocket DI adapter with QuickConnect, Live TV & SyncPlay.'),
  makePkg('@openwebclient/backend-ott', '0.1.6', 'Opt-in OTT/SVOD DI adapter with single-flight 401 refresh, catalog & profiles.'),
  makePkg('@openwebclient/media-core', '0.1.6', 'Zero-Shaka playback controller, BIF trickplay, live subtitles, IPTV M3U parser & QoE telemetry.'),
  makePkg('@openwebclient/media-shaka', '0.1.7', 'Opt-in Shaka MSE/EME engine, live DVR caption sync, Widevine/FairPlay/HDCP DRM & Tizen AVPlay driver.'),
  makePkg('@openwebclient/media-ads', '0.1.6', 'Opt-in VAST/VMAP/IMA/OMID/SSAI/PAL ad-insertion modules.'),
  makePkg('@openwebclient/media-books', '0.1.6', 'Zero-dependency binary CBZ/EPUB/PDF archive decoders with ZIP-slip protection.'),
  makePkg('@openwebclient/ui-kit', '0.1.9', 'BaseElement, theme engine, adaptive top-bar/rail/drawer nav, Cold-Start UX primitives & DevTools overlay.'),
  makePkg('@openwebclient/ui-player', '0.1.8', 'Zero-iframe <sbc-video-player>, live subtitle tracks, universal <sbc-source-launcher>, skip button & QoS HUD.'),
  makePkg('@openwebclient/ui-catalog', '0.1.10', 'Full-bleed cinema hero, borderless scrim carousels, virtualized TV recycler rail, search & auth/paywall flows.'),
  makePkg('@openwebclient/ui-ecosystem', '0.1.9', 'Live TV IPTV M3U guide, SyncPlay room, Music hub, Comics/Manga reader & Admin console.'),
]);

/** Derived single-source package counts preventing stale hardcoded numbers across routes and cards. */
export const BUILD_ONCE_PACKAGE_COUNT = BUILD_ONCE_PACKAGES.length;
export const OPENCLIENT_PACKAGE_COUNT = OPENCLIENT_PACKAGES.length;
export const TOTAL_PUBLISHED_PACKAGES = BUILD_ONCE_PACKAGE_COUNT + OPENCLIENT_PACKAGE_COUNT;

const PACKAGE_BY_NAME: ReadonlyMap<string, PublishedNpmPackage> = new Map(
  [...BUILD_ONCE_PACKAGES, ...OPENCLIENT_PACKAGES].map((pkg) => [pkg.name, pkg]),
);

/** Resolves a package's current tracked version from the single-source registry manifest. */
export function getPublishedPackageVersion(pkgName: string): string {
  return PACKAGE_BY_NAME.get(pkgName)?.version ?? 'latest';
}
