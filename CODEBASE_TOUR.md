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
| **1** | RFC-001 App & Domain Modules | [`src/`](./src/) | Layered `api/`, `state/`, `selectors/`, `router/`, `controllers/`, `components/`, `views/`, `styles/`, `data/`, `platform/`, `config/` modules with barrel `index.ts` & canonical `types.ts` files |
| **2** | Upstream & Live-Origin Scripts | [`scripts/live-origin/`](./scripts/live-origin/) | Cohesive live-origin regression helpers (`scripts/live-origin/index.ts`) plus `upstreamEcosystemSources.ts` |
| **3** | Governance Config | [`build-once-spa.config.ts`](./build-once-spa.config.ts) | `rfc-001` + `spa-app` presets, `v2.48` RFC pin, `structure: enforce` (`src`, `scripts`), `coverage-gate` (`80/75/80`), `docBudget`, `run-parallel`, `aiContext` |
| **4** | Deployment Workflow | [`.github/workflows/build-once-delivery.yml`](./.github/workflows/build-once-delivery.yml) | Single-DAG CI verification, keyless Firebase Spark previews/prod deploys, and GitHub Pages mirror dispatch |
| **5** | Automated Tests | [`__tests__/`](./__tests__/) | Root browser E2E (`__tests__/liveBrowserE2E.test.ts`) plus co-located unit suites (`src/**/__tests__/`, `scripts/__tests__/`, `scripts/live-origin/__tests__/`) |

---

## Where to Go Next

- **Status:** You have the portfolio codebase map.
- **Next Logical Steps:** [**🏛️ Architecture →**](./docs/explanation/architecture-and-domain-model.md) &nbsp;·&nbsp; [**🤖 AI Playbook →**](./docs/how-to/ai-assisted-development.md) &nbsp;·&nbsp; [**📚 Docs Hub →**](./docs/README.md)
