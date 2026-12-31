<div align="center">

# How-To — Composable Tooling Adoption Guide

**Adopt `@build-once-spa/*` and `@openwebclient/*` independently (à la carte), incrementally (brownfield ladder), or cumulatively (full-stack compounding gains).**

[![License: MIT](https://img.shields.io/badge/License-MIT-ffd447.svg)](../../LICENSE)
[![Zero Lock-In](https://img.shields.io/badge/Adoption-Zero%20Lock--In-0ea5e9.svg)](#1-three-adoption-modes)

**Jump to:** &nbsp; [**<- How-To Index**](./README.md) &nbsp;·&nbsp; [**1. Adoption Modes ->**](#1-three-adoption-modes) &nbsp;·&nbsp; [**2. Brownfield Ladder ->**](#2-brownfield-adoption-ladder) &nbsp;·&nbsp; [**3. CLI Snippets ->**](#3-verified-cli-and-ci-snippets)

</div>

---

## 1. Three Adoption Modes

Every package in `@build-once-spa/*` and `@openwebclient/*` is MIT-licensed, published with `"sideEffects": false`, and designed to work without requiring the rest of the stack.

| Adoption Mode | Path & Mechanism | Concrete Value Unlocked |
| :--- | :--- | :--- |
| **Independent (À la carte)** | Drop in any single leaf package (`media-parsers`, `playback-steering`, `playback-drm`, `subtitle-ass`, `backend-conformance`, or `governance` CLI). | Immediate fix for one bottleneck (e.g., BIF/VTT/ASS parsing, multi-CDN steering, or AST/PR lint) with zero framework migration. |
| **Incremental (Brownfield Ladder)** | Layer Step 1 (`governance` + `runtime-base-path`) -> Step 2 (`deploy-cli` + `vite`) -> Step 3 (`ui-tokens` / `sbc-*` Web Components). | Zero big-bang rewrite; existing React/Vue apps keep running while gaining subpath portability, PR previews, and Smart TV readiness. |
| **Cumulative (Full-Stack)** | Combine `engineering-rfcs` manifest + `build-once-spa-platform` + `openwebclient` + `openclient-security-plane`. | Eliminates cross-repo drift, enforces `0` cycles and `<= 55 KB` TV budgets in CI, and ships one SHA-256 bundle across 14 targets. |

---

## 2. Brownfield Adoption Ladder

```mermaid
flowchart LR
    L1[Step 1 Governance CLI and runtime-base-path] -->|zero rewrite| L2[Step 2 deploy-cli and ephemeral previews]
    L2 -->|shared tokens| L3[Step 3 Leaf media and sbc Web Components]
    L3 -->|full stack| L4[Step 4 Multi-OEM 14-target parity]
```

### When to Stop on the Ladder

- **Stop at Step 1** if you only need deterministic TypeScript/CI hygiene (`rfc-score`, `coverage-gate`, `check-changeset`) or subpath-safe asset URLs (`resolveStaticAssetUrl`).
- **Stop at Step 2** if you already have a React/Vue SPA and want one compiled `dist/` promoted across Firebase, GitHub Pages, CloudFront, or air-gapped origins with live `version.json` SHA verification.
- **Advance to Step 3–4** when you need zero-framework Smart TV/Console portability (`<= 55 KB` foundation), `<= 14`-node virtualized rails, or swappable `MediaBackendContract` adapters.

---

## 3. Verified CLI and CI Snippets

### Independent: Run Governance & Metrics Diff Locally

```bash
npx build-once-gov check-quality --root .
npx build-once-gov coverage-gate --root .
npx build-once-gov metrics diff --baseline WAVE_C_METRICS_BASELINE.json --current WAVE_P4_METRICS_CHECKPOINT.json
```

### Incremental: Stamp One Build for Multiple Origins

```bash
npm run build
npx build-once-spa stamp-static --dist dist --platform firebase-hosting --base-path /
npx build-once-spa stamp-static --dist dist --platform github-pages --base-path /portfolio
```

### Cumulative: Parallel Quality + E2E Gate

```bash
npx build-once-gov run-parallel context:check repo:check doc:budget typecheck lint quality:check --compact
```

---

## Where to Go Next

- **Post-Mortem:** [**Wave C/D Optimization Post-Mortem ->**](../explanation/wave-cd-optimization-post-mortem.md)
- **Benchmarks:** [**Streaming Web Client Benchmarks ->**](../reference/streaming-client-benchmarks.md)
