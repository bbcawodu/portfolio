<div align="center">

# Reference — Streaming Web Client Benchmarks (OpenClient vs. Industry)

**Reproducibly measured OpenClient (`openwebclient` + `best-media`) footprints, Jellyfin Web OSS architectural parity, and public industry web client comparisons with strict provenance caveats.**

[![License: MIT](https://img.shields.io/badge/License-MIT-ffd447.svg)](../../LICENSE)
[![Methodology: Zero Fabrication](https://img.shields.io/badge/Methodology-Zero%20Fabrication-10b981.svg)](#methodology-and-integrity-guardrails)

**Jump to:** &nbsp; [**<- Reference Index**](./README.md) &nbsp;·&nbsp; [**1. Tier 1 Clean-Room ->**](#1-tier-1--clean-room-openclient-measurements) &nbsp;·&nbsp; [**2. Tier 2 Industry ->**](#2-tier-2--public-industry-web-client-comparison) &nbsp;·&nbsp; [**3. Post-Mortem ->**](../explanation/wave-cd-optimization-post-mortem.md)

</div>

---

## Methodology and Integrity Guardrails

Per `RFC-004` (`NO-FABRICATION` and privacy boundaries), this reference reports **zero fabricated timings**, **zero proprietary or prior-employer telemetry**, and **zero auth-wall or anti-bot bypassing**. Every OpenClient metric below is directly measured from compiled workspace artifacts on `2026-12-30`; industry comparisons cite only public architectural properties and explicitly state what is not directly measured.

---

## 1. Tier 1 — Clean-Room OpenClient Measurements

Measured from compiled `packages/*/dist/` and `dist-lib/` ES modules via `zlib.gzipSync` (level 9) and enforced in CI (`npm run bench:tv:run`, `npm run bench:container:run`, and `WAVE_P4_EXTENDED_METRICS_CHECKPOINT.md` on `2026-12-30T19:28:00Z`):

| Metric / Gate | OpenClient Measured Value | CI Budget / Target | Status & Scope Caveat |
| :--- | :---: | :---: | :--- |
| **`@openwebclient/core` (`dist/`)** | `18.73 KB` gzip | `<= 30.00 KB` | Pass — unminified ESM `dist/` (`49` files) |
| **`@openwebclient/platform` (`dist/`)** | `6.13 KB` gzip | `<= 25.00 KB` | Pass — lean post-`#235` split (`device-profiles` isolated) |
| **`core + platform` Foundation** | `24.86 KB` gzip | `<= 55.00 KB` | Pass — `54.8%` below Smart TV foundation ceiling |
| **Full `@openwebclient/*` Library** | `239.68 KB` gzip (`627` files) | `<= 245.00 KB` | Pass — all 35 packages, `0` React / `0` Vue |
| **Workbench Eager Container (`bench:container`)** | `58.03 KB` gzip | `<= 55.00 KB` | Fail (`+3.03 KB`) — `workbench-app` (`28.27 KB`) + `core-runtime` (`27.99 KB`) |
| **`best-media` Composer `dist-lib/`** | `171.84 KB` gzip (`498` files) | `<= 45.00 KB` TV cap | Over Cap (`+126.84 KB`) — pending `manualChunks` split |
| **10,000-Item Recycler Window** | `<= 14` DOM nodes | `<= 14` nodes | Pass — 50 scroll hops in `computeVirtualWindow` |
| **BIF + `JASSUB` Worker Teardown** | `0` leaked `ObjectURL`s | `0` leaks | Pass — 50-cycle `disconnectedCallback()` soak |

### Jellyfin Web OSS Parity Context

| Dimension | Jellyfin Web OSS (`jellyfin-web`) | OpenClient (`openwebclient` + `best-media`) | Scope Caveat |
| :--- | :--- | :--- | :--- |
| **UI Runtime** | React + legacy jQuery/MPA views bundled via Webpack | Zero-framework W3C Custom Elements (`sbc-*`) | Structural comparison (`jellyfin-web` public repo) |
| **Backend Coupling** | Coupled to Jellyfin REST + WebSocket APIs | `MediaBackendContract` DI (`Jellyfin`, `OTT`, `InMemory`) | `0` UI rewrites on backend swap |
| **Smart TV / Console Targets** | Separate native wrappers (`jellyfin-tizen`, `jellyfin-webos`) | Single core + 14 `DeviceContext` capability profiles | Measured in workspace CI; physical TV hardware TBD |
| **Virtualization & Teardown** | Standard DOM lists + plugin player lifecycle | `<= 14` DOM nodes @ `n = 10,000`; `0`-leak 50-cycle soak | Local Node/Chromium harness, not physical TV ARM |

---

## 2. Tier 2 — Public Industry Web Client Comparison

The table below compares **publicly documented architectural strategies** across major streaming web clients. Unauthenticated landing shells differ from authenticated player apps; no private internal telemetry is claimed or extrapolated.

| Dimension | Netflix Web Client | Hulu Web Client | Leading Anime Streaming Platforms Web Client | OpenClient (`openwebclient`) |
| :--- | :--- | :--- | :--- | :--- |
| **Framework Strategy** | React on authenticated web; vanilla JS experiments on public signup shells | React SPA with server-driven navigation/shelf composition | React SPA web client | Zero-framework W3C Custom Elements (`sbc-*`, `0` React/Vue) |
| **Playback Engine Coupling** | Custom MSE/EME player (`Cadmium`) | Shaka / MSE / EME multi-DRM player | Shaka / dash.js MSE/EME adaptive player | Engine-agnostic `playback-core` + Wave-3 drivers (`html`, `tizen`, `shaka`) |
| **Smart TV Portability** | Separate Gibbon/NRDP C++ & WebView targets | Living-room Web/SDK targets | Multi-OEM Smart TV WebView apps | 14 `DeviceContext` profiles + `DisplayMatrix` from 1 codebase |
| **ASS/SSA Anime Subtitles** | Server-side/timed-text rendering | Timed-text WebVTT/TTML | Client-side libass/WASM worker | Lazy `subtitle-ass` JASSUB WASM Worker (`Worker.terminate()` on unmount) |
| **OSS Governance & Auditability** | Proprietary | Proprietary | Proprietary | MIT OSS; `98+` executable RFC gates (`rfc-score: 100`) |

> **Scope Caveat:** Netflix, Hulu, and Leading Anime Streaming Platforms rows reflect publicly documented engineering architecture (public tech blogs and unauthenticated web client behavior) as of `2026-12`. Because authenticated playback bundles sit behind subscriber sessions, exact authenticated JS transfer weights for commercial services are intentionally omitted rather than estimated.

---

## Where to Go Next

- **Post-Mortem:** [**Wave C/D Optimization Post-Mortem ->**](../explanation/wave-cd-optimization-post-mortem.md)
- **Adoption Guide:** [**Composable Tooling Adoption Guide ->**](../how-to/composable-tooling-adoption.md)
