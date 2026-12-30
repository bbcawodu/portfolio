<div align="center">

# Explanation — Portfolio Architecture & Dogfooding Model

**How `bradleyawodu.com` dogfoods `@build-once-spa/*` and `@openwebclient/ui-kit` to serve 6 routes identically across custom domain, Firebase Hosting Spark, and GitHub Pages.**

[![License: MIT](https://img.shields.io/badge/License-MIT-ffd447.svg)](../../LICENSE)

**Jump to:** &nbsp; [**← Docs Hub**](../README.md) &nbsp;·&nbsp; [**🏛️ Explanation Index →**](./README.md) &nbsp;·&nbsp; [**Dogfooding Flow →**](#dogfooding-and-multi-origin-delivery) &nbsp;·&nbsp; [**Where to Go Next →**](#where-to-go-next)

</div>

---

## Dogfooding and Multi-Origin Delivery

```mermaid
flowchart TD
    SRC["Portfolio Source (6 pushState Routes + Role Lens + Glossary)"]
    BUILD["Build Once (npm run build -> Neutral dist/)"]
    FB["Canonical Live: Firebase Hosting Spark (bradleyawodu.com + bbcawodu-portfolio.web.app)"]
    GHP["Secondary Mirror: GitHub Pages (bbcawodu.github.io via repository_dispatch)"]

    SRC --> BUILD --> FB
    BUILD --> GHP
```

Rather than building a throwaway static brochure, `portfolio` **dogfoods** (runs in production as a real consumer) `@build-once-spa/runtime-base-path`, `@build-once-spa/deploy-cli`, `@build-once-spa/governance`, and `@openwebclient/ui-kit` (published from the `openwebclient/` workspace repo alongside root package `shared-browser-client-components`). Client navigation uses `history.pushState()` (HTML5 browser URL updates without full-page reloads), while every PR deploys an ephemeral Firebase preview channel, runs headless Chrome **E2E** (end-to-end) checks across all 6 pages, and verifies live `version.json` **SHA** (Secure Hash Algorithm commit digest) parity after merge.

---

## CS, Algorithmic & Systems-Design Foundations

`portfolio` turns its own live delivery pipeline into a verifiable systems-engineering artifact:

- **Role-Lens Finite State Machine (`src/app/controllers/bindPersonaLens.ts`):** Models persona/role-lens switching as a deterministic state transition (`URL` / storage -> active lens -> DOM filter projection), keeping all 6 `pushState` routes synchronized with zero full-page reloads.
- **Live Ecosystem Verification Architecture (`version.json` + Headless E2E):** Treats production deployment as a continuous invariant check—comparing deployed `version.json` commit SHAs and running headless Chromium assertions across all 6 routes on both Firebase Hosting and the GitHub Pages mirror.
- **Public Non-NDA CS & Systems Framing:** Connects interactive case studies and architecture diagrams to first-principles CS concepts (DAGs, sliding windows, monotonic predicates, state machines, and TTL leases) using strictly public, vendor-neutral open-source implementations.

---

## Where to Go Next

- **Status:** You understand the portfolio's dogfooding and multi-origin architecture.
- **Next Logical Steps:** [**🧭 Codebase Tour →**](../../CODEBASE_TOUR.md) &nbsp;·&nbsp; [**🧪 Multi-Page Lab →**](../tutorials/01-local-multi-page-and-role-lens-lab.md) &nbsp;·&nbsp; [**🏛️ Explanation Index →**](./README.md)
