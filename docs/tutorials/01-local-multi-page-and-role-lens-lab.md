<div align="center">

# Tutorial 01 — Local Multi-Page, Role Lens & Subpath E2E Lab

**A 10-minute hands-on lab: boot all 6 portfolio routes locally, test the persistent 6-Role + `Default` lens switcher and glossary tooltips, and run live headless Chrome E2E.**

[![License: MIT](https://img.shields.io/badge/License-MIT-ffd447.svg)](../../LICENSE)

**Jump to:** &nbsp; [**← Docs Hub**](../README.md) &nbsp;·&nbsp; [**🧪 Tutorials Index →**](./README.md) &nbsp;·&nbsp; [**Step 1: Build & E2E →**](#step-1--install-verify-and-run-headless-chrome-e2e) &nbsp;·&nbsp; [**Step 2: Preview & Inspect →**](#step-2--preview-all-6-routes-and-role-switcher)

</div>

---

## Step 1 — Install, Verify, and Run Headless Chrome E2E

```bash
npm ci
npm run check:parallel
npm test
```

`npm run check:parallel` validates AI context parity, repo scaffolding, word budgets, strict TypeScript, **AST** (Abstract Syntax Tree) lint, and code quality concurrently. `npm test` builds the neutral `dist/` bundle and runs all 1:1 mirrored unit tests plus live headless Chromium **E2E** (end-to-end) verification across routes, subpath deep links, and zero-overflow layout bounds.

## Step 2 — Preview All 6 Routes and Role Switcher

```bash
npm run preview
```

Visit `/`, `/impact`, `/systems`, `/tooling`, `/packages`, and `/skills`; verify the persistent Role Switcher includes `Default` plus all 6 stakeholder perspectives and that glossary terms display non-jittery hover tooltips while the expandable glossary stays at page bottom.

---

## Where to Go Next

- **Status:** Tutorial 1 of 1 complete.
- **Next Logical Steps:** [**🤖 AI Playbook →**](../how-to/ai-assisted-development.md) &nbsp;·&nbsp; [**📐 Routes & Sync Contract →**](../reference/routes-role-lens-and-upstream-sync-contract.md) &nbsp;·&nbsp; [**🧪 Tutorials Index →**](./README.md)
