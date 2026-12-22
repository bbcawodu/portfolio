<div align="center">

# Explanation — Portfolio Architecture & Dogfooding Model

**How `bradleyawodu.com` dogfoods `@build-once-spa/*` and `@openwebclient/ui-kit` to serve 6 routes identically across custom domain, Firebase Hosting Spark, and GitHub Pages.**

[![License: MIT](https://img.shields.io/badge/License-MIT-ffd447.svg)](../../LICENSE)

**Jump to:** &nbsp; [**← Docs Hub**](../README.md) &nbsp;·&nbsp; [**Dogfooding Flow →**](#dogfooding-and-multi-origin-delivery) &nbsp;·&nbsp; [**Where to Go Next →**](#where-to-go-next)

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

Rather than building a throwaway static brochure, `portfolio` serves as a live production consumer of `@build-once-spa/runtime-base-path`, `@build-once-spa/deploy-cli`, `@build-once-spa/governance`, and `@openwebclient/ui-kit`. Every PR deploys an ephemeral Firebase preview channel, runs headless Chrome E2E across all 6 pages, and verifies live `version.json` SHA parity after merge.

---

## Where to Go Next

- **Status:** You understand the portfolio's dogfooding and multi-origin architecture.
- **Next Logical Steps:** [**🧭 Codebase Tour →**](../../CODEBASE_TOUR.md) &nbsp;·&nbsp; [**🧪 Multi-Page Lab →**](../tutorials/01-local-multi-page-and-role-lens-lab.md) &nbsp;·&nbsp; [**← Docs Hub**](../README.md)
