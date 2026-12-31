<div align="center">

# Wave C/D Optimization Post-Mortem & Before/After Metrics Report

**8-repository quantitative delta (`WAVE_C_METRICS_BASELINE.json` -> `WAVE_P4_METRICS_DIFF.json`), graph-simplification findings, browser unload mechanics, and honest CI/bundle limitations.**

[![License: MIT](https://img.shields.io/badge/License-MIT-ffd447.svg)](../../LICENSE)
[![Schema 1.1](https://img.shields.io/badge/Metrics%20Schema-1.1%20Verified-22c55e.svg)](#1-8-repo-beforeafter-metrics-delta)

**Jump to:** &nbsp; [**<- Explanation Index**](./README.md) &nbsp;·&nbsp; [**1. 8-Repo Deltas ->**](#1-8-repo-beforeafter-metrics-delta) &nbsp;·&nbsp; [**2. Graph Findings ->**](#2-graph-simplification-and-package-boundary-findings) &nbsp;·&nbsp; [**3. Browser Mechanics ->**](#3-build-levers-and-browser-unload-mechanics) &nbsp;·&nbsp; [**4. Limitations ->**](#4-uncontrolled-limitations-and-ci-pivots)

</div>

---

## 1. 8-Repo Before/After Metrics Delta

Baseline metrics were captured in `WAVE_C_METRICS_BASELINE.json` (Schema `1.0`, `2026-12-28T22:51:20Z`) and compared against Wave P4 via `build-once-gov metrics diff` in `WAVE_P4_METRICS_DIFF.json` (Schema `1.1`, `2026-12-30T19:18:54Z`) plus `WAVE_P4_EXTENDED_METRICS_CHECKPOINT.md` (`2026-12-30T19:28:00Z`).

| Repository | Arrow-First % (Before -> After) | Non-Arrow Fns | `package.json` Completeness | Key Topology / Bundle Delta |
| :--- | :---: | :---: | :---: | :--- |
| `build-once-spa-platform` | `52.41%` -> `100%` | `1,690` -> `0` | `53.57%` -> `80.56%` | `13` -> `17` pkgs; avg wave depth `1.77` -> `1.59`; `55` placement hits (`45` gravity, `10` islands) |
| `shared-browser-client-components` | `55.09%` -> `100%` | `1,382` -> `0` | `38.50%` -> `87.84%` | `24` -> `36` pkgs (`35` post-#238); avg wave depth `2.58` -> `2.44`; barrels `102` -> `92` |
| `best-media-software-system-ever` | `66.88%` -> `100%` | `260` -> `0` | `37.50%` -> `100%` | `dist/` `754` files (`3.54 MB` gzip); barrels `61` -> `58`; `dist-lib` `171.84 KB` gzip |
| `openclient-security-plane` | `27.57%` -> `30.35%` | `197` -> `374` | `37.50%` -> `100%` | Import cycles `1` -> `0`; files scanned `89` -> `178` |
| `bradley-awodu-portfolio` | `55.81%` -> `57.33%` | `209` -> `233` | `25.00%` -> `75.00%` | `0` cycles; `rfc-score: 100`; `0` lint violations/warnings |
| `ai-context` | `50.36%` -> `41.99%` | `68` -> `105` | `25.00%` -> `87.50%` | Dist gzip `177.7 KB` -> `168.9 KB` (`-4.95%`); `0` drift across 4 surfaces |
| `engineering-rfcs` | `43.48%` -> `43.48%` | `13` -> `13` | `25.00%` -> `75.00%` | `0` cycles; `0` lint violations; `rfc-score: 100` |
| `computer-science-guide` | `32.44%` -> `32.44%` | `152` -> `152` | `12.50%` -> `75.00%` | Jest `38/38` suites (`105/105` tests); `86.22%` lines |

### Extended 5-Dimension Checkpoint (`2026-12-30T19:28:00Z`)

- **Governance & Typing:** All 8 repos achieved `rfc-score: 100`. `openwebclient` hit `97.79%` line coverage (`1030/1037` tests), `build-once-spa-platform` hit `90.55%` (`1662/1694`), `openclient-security-plane` hit `95.71%` (`177/190`), and `best-media` hit `93.66%` (`302/315`).
- **Smart TV Ingredient Budgets (`bench:tv:run`):** `PASS` (`0` violations) — `core`: `18.73 KB` (`<= 30 KB`), `platform`: `6.13 KB` (`<= 25 KB`), `corePlusPlatform`: `24.86 KB` (`<= 55 KB`), `fullLibrary`: `239.68 KB` across `627` files (`<= 245 KB`).
- **Empirical Velocity & Churn (`PM-012` -> `PM-011`):** `PM-012` 48h pre-inflection baseline (`154` PRs, `3.21 PRs/hr`, `+194,263 / -73,380` LOC, `1,738` LOC churn/PR) transitioned at `PM-011` 12h inflection to `7.50 PRs/hr` (`2.34x` velocity) with `673` LOC churn/PR (`-61%` churn per PR).

---

## 2. Graph-Simplification and Package-Boundary Findings

```mermaid
flowchart LR
    W0[Wave 0 data-types and tokens] -->|pure interfaces| W1[Wave 1 core and parsers]
    W1 -->|contracts| W2[Wave 2 runtime and playback-core]
    W2 -->|adapter ports| W3[Wave 3 drivers and UI components]
```

1. **Boundary-First Clustering vs. File-Count Pooling:** Pooling packages solely because they have `< 10` or `< 5` files breaks runtime-environment isolation (pure JS/Worker vs. DOM) and standalone OSS adoptability. In `openwebclient#234` (`43 -> 33` packages), truly co-evolving UI/media fragments merged while `playback-steering`, `playback-drm`, `media-syncplay`, `subtitle-ass`, and `backend-conformance` remained independent leaf packages.
2. **4-Wave Sweet Spot (`maxDepth <= 3`) vs. 3-Wave Goodhart Trap:** Resolving genuine critical-path inversions (`backend-contract -> transport`, `playback-core -> media-core/playback-drm`, retiring `media-shaka`) flattened the graph cleanly to 4 waves (`35` packages, `94` internal edges, `0` cycles post-`#238`). Forcing 3 waves would degrade Ports & Adapters isolation or inflate `data-types` into a compile-time god-package.
3. **Wave-0 Pure-Type Boundary (`>= 2` Consumer Rule, `openwebclient#236`):** Lifting 11 pure interfaces (`0 B` runtime) shared by `>= 2` sibling domains (`EventBus`, `DeviceContext`, `VideoCapabilityProfile`, `DrmConfigInput`, `StreamAdapterLike`, `VideoElementLike`, `QosMetrics`, `VideoQualityLevel`, `L1ExtensionRegistry`, `PersistedStorage`, `RawMediaItemInput`) into `data-types/*` severed `20+` phantom type-only edges and dropped 6 packages by a full wave (`playback-steering`, `playback-drm`, `media-ads`, `media-syncplay` `2 -> 1`; `backend-jellyfin`, `backend-ott` `3 -> 2`).
4. **Platform Split (`openwebclient#235`):** Splitting `packages/platform` (`88` files) into `device-profiles` (`55`), `platform-billing` (`5`), and lean `platform` (`~28`) cut the Smart TV shell footprint roughly in half.

---

## 3. Build Levers and Browser Unload Mechanics

- **Static vs. Dynamic ESM Split:** Boot paths keep zero static top-level imports of player, reader, or heavy media modules; `createLazyComponentRegistry` splits async chunks (`SbcBookReader`, `SbcPhotoViewer`, `SbcMusicHub`, `admin`, `discovery`), externalizes `vendor/shaka-player`, and isolates JASSUB WASM in a lazy Worker with `"sideEffects": false` and zero `export *`.
- **Browser Memory Reclamation (`50-350 MB` on Smart TVs):** ECMAScript's per-Window Module Map and `customElements.define()` are permanent on the main thread. Actual memory reclamation comes from deterministic `disconnectedCallback()` teardown (`shakaPlayer.destroy()`, `video.pause()`, `removeAttribute('src')`, `video.load()`, `URL.revokeObjectURL`), `Worker.terminate()` for WASM/parser Realms, and optional same-origin `<iframe>` isolation for leaky legacy TV DRM SDKs.

```mermaid
sequenceDiagram
    participant App as App Shell
    participant Player as sbc-video-player
    participant Video as HTMLVideoElement
    participant Worker as WASM Worker

    App->>Player: Remove element from DOM
    Player->>Video: pause and remove src and load
    Player->>Worker: terminate isolated realm
    Note over Player,Video: Hardware decoder and GPU surfaces released
```

- **Native ESM vs. Bundlers:** `<script type="importmap">` + native `import()` enables zero-bundler lazy loading, but bundlers (Vite/Rolldown) eliminate HTTP/2 waterfalls across dozens of files, tree-shake dead exports, and preserve Chromium `56-79` Smart TV compatibility (where Import Maps `< 89` are unsupported).

---

## 4. Uncontrolled Limitations and CI Pivots

1. **Container Entry-Chunk Enforcement Gap:** `bench:tv` passed on `packages/*/dist` (`core+platform = 24.86 KB` gzip), yet `bench:container:run` failed (`58.03 KB` eager gzip vs. `55 KB` cap, `+3.03 KB`), and `best-media` `dist-lib` measured `171.84 KB` gzip vs. `45 KB` TV cap. Neither `build-workbench.mjs` nor `vite.config.mjs` enforces `manualChunks` or a post-build metafile gate forbidding `ui-player` / `playback-driver-*` in eager boot yet.
2. **No Physical Smart TV Hardware Telemetry Yet:** Measurements are gzip bytes and desktop headless Chromium rather than wall-clock parse/TBT/decoder-release telemetry on physical ARM Cortex-A53 Tizen/webOS/Vizio hardware.
3. **Main-Thread Module-Map & Native ESM Waterfalls:** Cached player JS bytecode remains resident in the tab after first playback unless isolated in a Worker/iframe, and bundler-less native ESM waterfalls over real RTT links remain unmeasured.
4. **CI vs. Local Divergences Caught:** `GITHUB_ACTIONS` OIDC leakage in `npm-publisher`, HTML `crossorigin="use-credentials"` required for `manifest.webmanifest` behind preview auth, sandbox `EPERM 127.0.0.1` loopback failures in unit tests, and `skills` generic-bucket avoidance (`agentskills` + `--ignore-scripts` store + 3-class `engines.node` vs. `devEngines` separation).

---

## Where to Go Next

- **Benchmarks:** [**Streaming Web Client Benchmarks ->**](../reference/streaming-client-benchmarks.md)
- **Adoption Guide:** [**Composable Tooling Adoption Guide ->**](../how-to/composable-tooling-adoption.md)
