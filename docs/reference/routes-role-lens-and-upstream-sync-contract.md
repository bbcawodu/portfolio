<div align="center">

# Reference — Routes, Role Lens & Upstream Ecosystem Sync Contract

**Exact 6-route map, persistent role-lens values, living visual provenance manifest, and live upstream ecosystem sync sources (`v2.49`).**

[![Live: bradleyawodu.com](https://img.shields.io/badge/Live-bradleyawodu.com-22c55e.svg)](https://bradleyawodu.com/)
[![RFCs v2.49](https://img.shields.io/badge/RFCs-v2.49%20(98%20Rules%20%C2%B7%2043%20Mechanical)-22c55e.svg)](https://github.com/bbcawodu/engineering-rfcs)

**Jump to:** &nbsp; [**← Docs Hub**](../README.md) &nbsp;·&nbsp; [**📐 Reference Index →**](./README.md) &nbsp;·&nbsp; [**Route Table →**](#multi-page-route-contract) &nbsp;·&nbsp; [**Host Stamping & Upstream Sync →**](#host-stamping-upstream-sync--visual-provenance) &nbsp;·&nbsp; [**Where to Go Next →**](#where-to-go-next)

</div>

---

## Multi-Page Route Contract

| Route | Purpose | Interactive Capabilities |
| :--- | :--- | :--- |
| **`/`** | Executive overview & cold-start walk-in | Role switcher (`Default` + 6 stakeholder lenses), live runtime proof |
| **`/impact`** | Quantified Staff/Principal streaming impact | Before-vs-after structural & **ROI** (Return on Investment) tables |
| **`/systems`** | Live systems & zero-trust consoles | Live AWS `us-east-1` **JWKS** (JSON Web Key Set) probe + links to 4 platform demos & `openwebclient/` apps |
| **`/tooling`** | Built-with-my-tooling stack breakdown | 7 comparative before/after ROI analyses & live `v2.49` (`98` rules: `43` static mechanical + `55` semantic) telemetry |
| **`/packages`** | 24 published npm packages (`9` platform + `15` OpenClient) | Direct npm & GitHub source links (including root `shared-browser-client-components` from `openwebclient/`) |
| **`/skills`** | Technical breadth & contact links | Verified public profile links |

## Host Stamping, Upstream Sync & Visual Provenance

- **Build-Once Stamping:** `npm run build` outputs a neutral `dist/` directory stamped via `npm run stamp:firebase` (canonical [bradleyawodu.com](https://bradleyawodu.com/) + [bbcawodu-portfolio.web.app](https://bbcawodu-portfolio.web.app/)), `stamp:aws`, `stamp:cloudflare`, `stamp:netlify`, or `stamp:github-pages` (`bbcawodu/bbcawodu.github.io` mirror).
- **Upstream Sync:** [`scripts/upstreamEcosystemSources.ts`](../../scripts/upstreamEcosystemSources.ts) pulls live `engineering-rfcs` (`v2.49`, `98` rules, post-mortem count) and `openwebclient/` Custom Element counts (`72` `sbc-*` tags) from source instead of hand-typed stale numbers.
- **Living Visual Provenance:** [`public/previews/visual-manifest.json`](../../public/previews/visual-manifest.json) records owner, route, viewport, JPEG dimensions, byte size, and source commit for `public/og-preview.jpg` (**OG** — OpenGraph social share card) and all 6 `/systems` preview images (`scripts/refresh-visual-assets.ts`).

---

## Where to Go Next

- **Status:** You have the route, upstream sync, and living visual provenance contracts.
- **Next Logical Steps:** [**🏛️ Architecture & Domain Model →**](../explanation/architecture-and-domain-model.md) &nbsp;·&nbsp; [**🧭 Codebase Tour →**](../../CODEBASE_TOUR.md) &nbsp;·&nbsp; [**📐 Reference Index →**](./README.md)
