<div align="center">

# Codebase Tour — `portfolio` (`bradleyawodu.com`)

**5-minute guided map of the 6-route zero-framework SPA, persistent role switcher, glossary tooltips, upstream sync script, and multi-cloud stamping scripts.**

[![Live Site](https://img.shields.io/badge/Live-bradleyawodu.com%20↗-22c55e.svg)](https://bradleyawodu.com/)

**Jump to:** &nbsp; [**← Root README**](./README.md) &nbsp;·&nbsp; [**📚 Docs Hub →**](./docs/README.md) &nbsp;·&nbsp; [**🏛️ Architecture →**](./docs/explanation/architecture-and-domain-model.md) &nbsp;·&nbsp; [**🤖 AI Playbook →**](./docs/how-to/ai-assisted-development.md)

</div>

---

## Read These 5 Load-Bearing Areas in Order

| Step | Area | Path | What to Look For |
| :-: | :--- | :--- | :--- |
| **1** | App Shell & Routing | [`src/`](./src/) | `history.pushState()` 6-page router, runtime base-path boot, persistent Role Switcher (`Default` + 6 lenses), glossary tooltips |
| **2** | Upstream Ecosystem Sync | [`scripts/upstreamEcosystemSources.ts`](./scripts/upstreamEcosystemSources.ts) | Live data ingestion from ecosystem repos and post-mortems |
| **3** | Governance Config | [`build-once-spa.config.ts`](./build-once-spa.config.ts) | `rfc-001` + `spa-app` presets, `v2.45` RFC pin, `coverage-gate` (`80/75/80`), `docBudget`, `run-parallel`, `aiContext` |
| **4** | Deployment Workflows | [`.github/workflows/firebase-hosting.yml`](./.github/workflows/firebase-hosting.yml) | Keyless GCP Firebase Hosting Spark previews, custom domain prod deploys, and rollback |
| **5** | Automated Tests | [`tests/`](./tests/) | Unit assertions and live headless Chrome multi-page/subpath E2E |

---

## Where to Go Next

- **Status:** You have the portfolio codebase map.
- **Next Logical Steps:** [**🏛️ Architecture →**](./docs/explanation/architecture-and-domain-model.md) &nbsp;·&nbsp; [**🤖 AI Playbook →**](./docs/how-to/ai-assisted-development.md) &nbsp;·&nbsp; [**📚 Docs Hub →**](./docs/README.md)
