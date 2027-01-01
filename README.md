<div align="center">

# Bradley Awodu — Engineering Portfolio (Platform-Agnostic Multi-Page SPA)

**Staff Software Engineer · Living-Room Smart TV Platforms, Build-Once Multi-Cloud Delivery &amp; Adaptive Video Systems**

[![License: MIT](https://img.shields.io/badge/License-MIT-ffd447.svg)](./LICENSE)
[![Built With Build-Once-SPA](https://img.shields.io/badge/Built%20With-%40build--once--spa-ff4d7d.svg)](https://github.com/build-once-spa/Build-Once-SPA-Platform)
[![UI Engine: OpenClient](https://img.shields.io/badge/UI-%40openwebclient%2Fui--kit-38d9f5.svg)](https://github.com/openwebclient/openwebclient)
[![RFCs v2.49](https://img.shields.io/badge/RFCs-v2.49%20(98%20Rules%20%C2%B7%2043%20Mechanical)-22c55e.svg)](https://github.com/bbcawodu/engineering-rfcs)

**Jump to:** &nbsp; [**🌐 Live Site ↗**](https://bradleyawodu.com/) &nbsp;·&nbsp; [**📚 Docs Hub →**](./docs/README.md) &nbsp;·&nbsp; [**🧭 Codebase Tour →**](./CODEBASE_TOUR.md) &nbsp;·&nbsp; [**🤖 AI Playbook →**](./docs/how-to/ai-assisted-development.md) &nbsp;·&nbsp; [**🧰 Full Stack Onboarding ↗**](https://github.com/bbcawodu/engineering-rfcs/blob/main/docs/TECH_STACK_ONBOARDING.md) &nbsp;·&nbsp; [**🗺 Multi-Page Sitemap →**](#multi-page-architecture) &nbsp;·&nbsp; [**☁️ Deploy Anywhere →**](#deploy-anywhere-zero-vendor-lock-in) &nbsp;·&nbsp; [**🛠 Local Dev →**](#local-development--verification)

</div>

---

## Multi-Page Architecture

Most static portfolio sites hardcode host paths, skip automated layout verification, and drift from production engineering standards. This repository dogfoods (runs in production) our own open-source platform and **UI** (User Interface) packages as a 6-route **SPA** (Single-Page Application — a client-rendered web app that transitions views without full-page reloads) using `history.pushState()` with automatic subpath resolution via `@build-once-spa/runtime-base-path` and `#/` fallback on offline `file://`:

- `/` — **Overview:** 30-second walk-in guide, stakeholder role-lens switcher, and live runtime proof.
- `/impact` — **Funimation & Crunchyroll Impact:** 9 production initiatives (multi-year multi-repo production delivery across Smart TV, web, and platform systems) with quantified before-vs-after **ROI** (Return on Investment).
- `/systems` — **Systems & Live Demos:** Interactive consoles across Streaming/Smart TV, Healthcare/**HIPAA** (Health Insurance Portability and Accountability Act), Defense/Sovereign Enclave, and Security.
- `/tooling` — **Built With My Tooling:** Live stack breakdown and 7 before-vs-after ROI comparisons.
- `/packages` — **24 Published npm Packages:** Direct links to all live `@build-once-spa/*` and `@openwebclient/*` releases (including the root `shared-browser-client-components` package published from the `openwebclient/` workspace repo).
- `/skills` — **Skills & Contact:** Technical depth grid and direct contact links.

---

## Deploy Anywhere (Zero Vendor Lock-In)

`npm run build` produces a **100% host-neutral `dist/` bundle** (zero GitHub-specific `.nojekyll`, zero hardcoded base paths, zero rebuilds per environment). Stamp the exact same `dist/` directory for any static host or **CDN** (Content Delivery Network) at deploy time:

```bash
# 1. Build once (neutral output in dist/)
npm run build

# 2. Stamp for your chosen host (pick one — zero code changes)
npm run stamp:firebase      # GCP Firebase Hosting Spark ($0/mo + preview channels)
npm run stamp:aws           # AWS S3 + CloudFront (root or /previews/pr-N/ subpath)
npm run stamp:cloudflare    # Cloudflare Pages (_redirects)
npm run stamp:netlify       # Netlify (_redirects)
npm run stamp:github-pages  # GitHub Pages (404.html + .nojekyll)
```

### Multi-Cloud & Multi-Provider Capability Matrix

| Capability | Primary / Free-Tier Provider | Enterprise / Alternative Adapters |
| :--- | :--- | :--- |
| **Static Hosting & Edge CDN** | GCP Firebase Hosting Spark (`$0/mo`) | AWS S3 OAC + CloudFront, Cloudflare Pages, GitHub Pages |
| **Ephemeral PR Previews** | Firebase Preview Channels | CloudFront `/previews/pr-N/` (14-day S3 lifecycle) |
| **Keyless CI Identity** | GitHub **OIDC** (OpenID Connect) → GCP **WIF** (Workload Identity Federation) | AWS IAM OIDC (`sts:AssumeRoleWithWebIdentity`) |
| **Changeset & Merge Gates (`ChangesetPort`)** | GitHub PRs | GitLab MRs, Local Git (`--provider local-git`) |
| **Task & Delivery FSM (`TaskTrackerPort`)** | GitHub Projects v2 | Jira Cloud (5-state `delivery:*` **FSM** — Finite-State Machine) |
| **Zero-Trust Security Plane** | AWS Lambda + DynamoDB + **KMS** (Key Management Service) ES256 | Conforms to provider-agnostic capability ports |

---

## Standards, Tests & Living Visual Provenance

- **Executable Governance (`v2.49`):** Fallback ecosystem stats and verification gates align with `engineering-rfcs` `v2.49` (**98** active executable rules: **43** static mechanical **AST** [Abstract Syntax Tree] checks + **55** semantic review rules).
- **Package `#subpath` Imports:** `package.json` maps `#src/*`, `#dist/*`, and `#scripts/*` so modules import cleanly without fragile `../../../` relative paths.
- **1:1 Mirrored Unit Tests & Live E2E:** Every non-exempt module pairs with a co-located unit test (`src/**/__tests__/<module>.test.ts`, `scripts/**/__tests__/<module>.test.ts`), complemented by headless Chrome **E2E** (end-to-end) routing and layout-containment checks (`__tests__/liveBrowserE2E.test.ts`).
- **Living Visual Provenance:** [`public/previews/visual-manifest.json`](./public/previews/visual-manifest.json) tracks owner, route, viewport, byte size, and source commit for `public/og-preview.jpg` (the **OG** — OpenGraph social share preview card) and all 6 `/systems` preview JPEGs (`npm run build && node scripts/refresh-visual-assets.ts`).

---

## Local Development & Verification

```bash
npm install
npm run check:parallel      # Runs context:check, repo:check, doc:budget, typecheck, lint & quality:check concurrently
npm run build
npm run test:ci             # Runs Node coverage-gate (80/75/80) & headless Chrome E2E concurrently
npm run verify:ci           # Full build-once merge-gate reproduction
npm run preview
```

---

## AI-Assisted Contributions (`RFC-004`)

All AI-assisted edits in this repository follow [**RFC-004 — AI Usage, Agentic Governance & Verification Invariants ↗**](https://github.com/bbcawodu/engineering-rfcs/blob/main/rfcs/rfc-004/README.md) and [`AGENTS.md`](./AGENTS.md): line-by-line human ownership, post-edit test/E2E verification, zero fabricated career or metric claims, and strictly deterministic **CI** (Continuous Integration) gates (`FM-2`).

---

## Where to Go Next

- **Status:** Complete — you have the full sitemap, build-once multi-cloud deploy commands, `v2.49` governance overview, and local verification guide for `portfolio`.
- **Next Logical Steps:**
  - Walk the codebase in 5 minutes: [**🧭 Codebase Tour →**](./CODEBASE_TOUR.md)
  - Browse Diataxis guides: [**📚 Docs Hub →**](./docs/README.md)
  - Explore the underlying delivery platform: [**Build-Once-SPA-Platform ↗**](https://github.com/build-once-spa/Build-Once-SPA-Platform)
  - Inspect the governing engineering standards: [**OpenClient Engineering RFCs ↗**](https://github.com/bbcawodu/engineering-rfcs)
