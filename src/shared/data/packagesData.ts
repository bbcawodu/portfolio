import { PORTFOLIO_UPSTREAM_DEFAULTS } from '../config/index.ts';

/** Published npm package metadata with value framing plus direct npmjs.com and GitHub source links. */
export interface PublishedNpmPackage {
  name: string;
  version: string;
  valueLabel: string;
  npmUrl: string;
  githubUrl: string;
  summary: string;
}

const BUILD_ONCE_REPO = PORTFOLIO_UPSTREAM_DEFAULTS.buildOnceRepoUrl;
const OPENCLIENT_REPO = PORTFOLIO_UPSTREAM_DEFAULTS.openClientRepoUrl;

/** Builds a direct, clickable npmjs.com URL for any scoped or unscoped package name. */
export function npmPackageUrl(pkgName: string): string {
  return `https://www.npmjs.com/package/${pkgName}`;
}

function makePkg(
  name: string,
  version: string,
  summary: string,
  valueLabel: string,
  githubUrl: string,
): PublishedNpmPackage {
  return { name, version, valueLabel, npmUrl: npmPackageUrl(name), githubUrl, summary };
}

/** All published packages in the `@build-once-spa/*` cloud-agnostic edge delivery, IaC & governance suite. */
export const BUILD_ONCE_PACKAGES: ReadonlyArray<PublishedNpmPackage> = Object.freeze([
  makePkg('@build-once-spa/governance', '0.20.0',
    'Parameterized .ts/.json config, RFC-001/005 gates, deterministic 5-state Delivery FSM (auto-reopen on prod failure) & AI agent verification.',
    '5-State Delivery FSM & AI Gates', `${BUILD_ONCE_REPO}/tree/main/packages/governance`),
  makePkg('@build-once-spa/runtime-base-path', '0.1.0',
    'Zero-dependency runtime base-path resolver, Webpack publicPath & packaged file:// fallback.',
    'Zero Per-Env Rebuilds', `${BUILD_ONCE_REPO}/tree/main/packages/runtime-base-path`),
  makePkg('@build-once-spa/vite', '0.1.1',
    'Vite plugin injecting synchronous runtime base-path bootstrap & preload-scanner rewrite for build-once SPAs.',
    'Drop-In Vite Build-Once Adapter', `${BUILD_ONCE_REPO}/tree/main/packages/vite-adapter`),
  makePkg('@build-once-spa/react', '0.1.0',
    'React Context, hooks, static asset components & React Router basename helpers.',
    'React Runtime Subpath Routing', `${BUILD_ONCE_REPO}/tree/main/packages/react-adapter`),
  makePkg('@build-once-spa/vue', '0.1.0',
    'Vue 3 plugin, composable & Vue Router base-path helper.',
    'Vue 3 Runtime Subpath Routing', `${BUILD_ONCE_REPO}/tree/main/packages/vue-adapter`),
  makePkg('@build-once-spa/cdk-spa-preview', '0.1.1',
    'Optional AWS IaC adapter implementing SpaHostingPort private origin previews & canary routing.',
    'Optional AWS Preview Adapter ($8/mo)', `${BUILD_ONCE_REPO}/tree/main/packages/cdk-spa-preview`),
  makePkg('@build-once-spa/deploy-cli', '0.5.12',
    'CI-agnostic CLI for version.json stamping, static host adapters & post-deploy live Chromium regression with CDN retry polling.',
    'SHA Stamp & Post-Deploy Live Verify', `${BUILD_ONCE_REPO}/tree/main/packages/deploy-cli`),
  makePkg('@build-once-spa/npm-publisher', '0.1.3',
    'Registry-agnostic topological monorepo publisher & secret-free .npmrc synchronizer.',
    'Topological Multi-Package Publish', `${BUILD_ONCE_REPO}/tree/main/packages/npm-publisher`),
  makePkg('@build-once-spa/agentic', '0.14.4',
    'Model-agnostic agentic engineering CLI and programmatic API for portable AI context packs, cross-model session handoffs, and cost/freedom-aware routing.',
    'Context Sync, Tool Floor & Cost Router', `${BUILD_ONCE_REPO}/tree/main/packages/agentic`),
]);

/** All published packages in the `@openwebclient/*` living-room & zero-framework UI suite. */
export const OPENCLIENT_PACKAGES: ReadonlyArray<PublishedNpmPackage> = Object.freeze([
  makePkg('shared-browser-client-components', '0.1.21',
    'Root convenience entry exporting all 72 Web Components, media engines & legacy ES2017 builds.',
    'All-In-One Living-Room Bundle', OPENCLIENT_REPO),
  makePkg('@openwebclient/all', '0.1.21',
    'Unified umbrella re-exporting all @openwebclient/* packages and COMPONENT_REGISTRY.',
    'Scoped Umbrella Re-Export', `${OPENCLIENT_REPO}/tree/main/packages/all`),
  makePkg('@openwebclient/core', '0.1.9',
    'EventBus, reactive signals/store, router, i18n, viewport memory reclaimer, PWA SW & WCAG audit.',
    'Zero-Framework App Kernel & TV RAM Guard', `${OPENCLIENT_REPO}/tree/main/packages/core`),
  makePkg('@openwebclient/platform', '0.1.9',
    '14-target DeviceContext, LRUD spatial nav, gamepad/remote input, OEM hooks & billing.',
    '14-Target Smart TV & D-Pad Navigation', `${OPENCLIENT_REPO}/tree/main/packages/platform`),
  makePkg('@openwebclient/backend-contract', '0.1.11',
    'MediaBackendContract, HTTP retry/errors, open stream/IPTV catalog & InMemory adapter.',
    'Vendor-Neutral Media API Contract', `${OPENCLIENT_REPO}/tree/main/packages/backend-contract`),
  makePkg('@openwebclient/backend-jellyfin', '0.1.8',
    'Opt-in Jellyfin REST + WebSocket DI adapter with QuickConnect, Live TV & SyncPlay.',
    'Self-Hosted Jellyfin Server Adapter', `${OPENCLIENT_REPO}/tree/main/packages/backend-jellyfin`),
  makePkg('@openwebclient/backend-ott', '0.1.8',
    'Opt-in OTT/SVOD DI adapter with single-flight 401 refresh, catalog & profiles.',
    'Commercial SVOD / OTT Backend Adapter', `${OPENCLIENT_REPO}/tree/main/packages/backend-ott`),
  makePkg('@openwebclient/media-core', '0.1.9',
    'Zero-Shaka playback controller, BIF trickplay, live subtitles, IPTV M3U parser & QoE telemetry.',
    'Lightweight Playback & Subtitle Engine', `${OPENCLIENT_REPO}/tree/main/packages/media-core`),
  makePkg('@openwebclient/media-shaka', '0.1.11',
    'Opt-in Shaka MSE/EME engine, live DVR caption sync, Widevine/FairPlay/HDCP DRM & Tizen AVPlay driver.',
    'Adaptive HLS/DASH, Live DVR & DRM', `${OPENCLIENT_REPO}/tree/main/packages/media-shaka`),
  makePkg('@openwebclient/media-ads', '0.1.8',
    'Opt-in VAST/VMAP/IMA/OMID/SSAI/PAL ad-insertion modules.',
    'AVOD / FAST Ad-Insertion Modules', `${OPENCLIENT_REPO}/tree/main/packages/media-ads`),
  makePkg('@openwebclient/media-books', '0.1.8',
    'Zero-dependency binary CBZ/EPUB/PDF archive decoders with ZIP-slip protection.',
    'Comics, Manga & E-Book Archive Decoders', `${OPENCLIENT_REPO}/tree/main/packages/media-books`),
  makePkg('@openwebclient/ui-kit', '0.1.17',
    'BaseElement, theme engine, adaptive top-bar/rail/drawer nav, Cold-Start UX primitives & DevTools overlay.',
    'Zero-Framework Design System & Nav Shell', `${OPENCLIENT_REPO}/tree/main/packages/ui-kit`),
  makePkg('@openwebclient/ui-player', '0.1.14',
    'Zero-iframe <sbc-video-player>, live subtitle tracks, universal <sbc-source-launcher>, skip button & QoS HUD.',
    'Cinema Video Player & QoS HUD', `${OPENCLIENT_REPO}/tree/main/packages/ui-player`),
  makePkg('@openwebclient/ui-catalog', '0.1.16',
    'Full-bleed cinema hero, borderless scrim carousels, virtualized TV recycler rail, search & auth/paywall flows.',
    'Cinema Hero, Rails & Discovery UI', `${OPENCLIENT_REPO}/tree/main/packages/ui-catalog`),
  makePkg('@openwebclient/ui-ecosystem', '0.1.15',
    'Live TV IPTV M3U guide, SyncPlay room, Music hub, Comics/Manga reader & Admin console.',
    'Live TV, SyncPlay, Music & Reader Hubs', `${OPENCLIENT_REPO}/tree/main/packages/ui-ecosystem`),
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
