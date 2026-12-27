<div align="center">

# Codebase Tour — `portfolio` (`bradleyawodu.com`)

**5-minute guided map of the 6-route zero-framework SPA, persistent role switcher, living visual provenance manifest, and multi-cloud stamping scripts.**

[![Live Site](https://img.shields.io/badge/Live-bradleyawodu.com%20↗-22c55e.svg)](https://bradleyawodu.com/)
[![RFCs v2.49](https://img.shields.io/badge/RFCs-v2.49%20(98%20Rules%20%C2%B7%2043%20Mechanical)-22c55e.svg)](https://github.com/bbcawodu/engineering-rfcs)

**Jump to:** &nbsp; [**← Root README**](./README.md) &nbsp;·&nbsp; [**📚 Docs Hub →**](./docs/README.md) &nbsp;·&nbsp; [**🏛️ Architecture →**](./docs/explanation/architecture-and-domain-model.md) &nbsp;·&nbsp; [**🤖 AI Playbook →**](./docs/how-to/ai-assisted-development.md)

</div>

---

## Read These 6 Load-Bearing Areas in Order

| Step | Area | Path | What to Look For |
| :-: | :--- | :--- | :--- |
| **1** | **RFC-001** App & Domain Modules | [`src/`](./src/) | Layered `api/`, `state/`, `selectors/`, `router/`, `controllers/`, `components/`, `views/`, `styles/`, `data/`, `platform/`, `config/` modules with barrel `index.ts` re-exports, canonical `types.ts` contracts, and `#src/*` / `#dist/*` **#subpath imports** (Node.js native aliases in `package.json` replacing deep `../../../` paths). Consumes `@openwebclient/ui-kit` from the `openwebclient/` repo (root npm package `shared-browser-client-components`). |
| **2** | Upstream & Live-Origin Scripts | [`scripts/live-origin/`](./scripts/live-origin/) | Cohesive live-origin regression helpers (`scripts/live-origin/index.ts`), `upstreamEcosystemSources.ts` (`v2.49` / `98` rules / `72` Web Components sync), and `#scripts/*` imports. |
| **3** | Living Visual Provenance | [`public/previews/visual-manifest.json`](./public/previews/visual-manifest.json) | Machine-verified inventory for `public/og-preview.jpg` (the **OG** — OpenGraph social share card) and all 6 `/systems` preview JPEGs; refreshed locally via `scripts/refresh-visual-assets.ts` against `dist/` in headless Chromium. |
| **4** | Governance Config | [`build-once-spa.config.ts`](./build-once-spa.config.ts) | `rfc-001` + `spa-app` presets, CI `rfcScore` pin (`v2.48` manifest tag; fallback data synced to `v2.49` with `98` executable rules: `43` static **AST** [Abstract Syntax Tree] mechanical + `55` semantic), `structure: enforce` (`src`, `scripts`), `coverage-gate` (`80/75/80`), `docBudget` (`<= 2,500` words), `run-parallel`, and `aiContext`. |
| **5** | Deployment Workflow | [`.github/workflows/build-once-delivery.yml`](./.github/workflows/build-once-delivery.yml) | Single-**DAG** (Directed Acyclic Graph) **CI** (Continuous Integration) verification, keyless Firebase Spark previews/prod deploys, and GitHub Pages mirror dispatch. |
| **6** | 1:1 Mirrored Unit & E2E Tests | [`__tests__/`](./__tests__/) | Root headless Chrome **E2E** (end-to-end) suite (`__tests__/liveBrowserE2E.test.ts`) plus **1:1 mirrored unit tests** (`src/**/__tests__/<module>.test.ts`, `scripts/**/__tests__/<module>.test.ts`) so every behavioral module has an explicit co-located test owner. |

---

## Where to Go Next

- **Status:** You have the 5-minute codebase map for `portfolio`.
- **Next Logical Steps:** [**🏛️ Architecture →**](./docs/explanation/architecture-and-domain-model.md) &nbsp;·&nbsp; [**🤖 AI Playbook →**](./docs/how-to/ai-assisted-development.md) &nbsp;·&nbsp; [**📚 Docs Hub →**](./docs/README.md)
