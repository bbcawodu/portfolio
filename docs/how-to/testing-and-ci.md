<div align="center">

# How-To — Testing & Build-Once CI Guide

**Single-emit merge gate, 1:1 mirrored unit tests, coverage gate, and post-deploy live-origin regression for `portfolio`.**

**Jump to:** &nbsp; [**← Root README**](../../README.md) &nbsp;·&nbsp; [**📚 Docs Hub →**](../README.md) &nbsp;·&nbsp; [**🛠️ How-To Index →**](./README.md) &nbsp;·&nbsp; [**🏛️ Architecture →**](../explanation/architecture-and-domain-model.md)

</div>

---

Running `tsc` (TypeScript compiler) separately during typecheck and again inside `npm test` wastes **CI** (Continuous Integration) runner time and risks testing a different build than the one deployed. This guide shows the single-emit verification sequence so every check tests the exact compiled artifacts shipped to production.

## Verification Commands

| Command | Purpose |
| :--- | :--- |
| `npm run check:parallel` | Runs `context:check`, `repo:check`, `doc:budget`, `typecheck`, `lint` (`0 any`, `0 @ts-*`), and `quality:check` concurrently |
| `npm run typecheck` | Strict TypeScript check (`noUncheckedIndexedAccess`, `noImplicitReturns`) and single `dist-lib/` emit (`tsc` + no-emit test project) |
| `npm run lint` | **RFC-001** **AST** (Abstract Syntax Tree) static lint (`43` mechanical rules aligned with `v2.49` / `98` total rules) |
| `npm run build:ci` | Vite build of `dist/` reusing the `dist-lib/` emit from `typecheck` (no second `tsc`) |
| `npm run test:run` | Runs root **E2E** (end-to-end) and 1:1 mirrored `__tests__/<module>.test.ts` suites against existing `dist-lib/` + `dist/` artifacts |
| `npm run test:coverage:gate` | Enforces `80/75/80` (lines/branches/functions) coverage across active `src/` and `scripts/` targets |
| `npm test` | Local convenience: self-building `npm run build` + full unit & headless Chrome E2E suite |
| `npm run verify:ci` | One-command local reproduction of the build-once merge-gate sequence (`check:parallel && build:ci && test:ci`) |

## Build-Once CI Contract

- **Merge gate (`.github/workflows/pr-merge-gate.yml`):** `typecheck` compiles once, `lint` runs, `build:ci` produces `dist/` from that emit, then `test:run` consumes both artifacts. The required check context remains `merge-gate / typecheck-lint-test-and-pr-gate`.
- **Pages & Firebase delivery (`.github/workflows/build-once-delivery.yml`):** runs `check:parallel` + `build:ci` + `test:ci` once and promotes the artifact to Firebase Hosting (`bradleyawodu.com`) and GitHub Pages. Post-deploy regression and root-domain sync include the `#75` transient-503 classification/retry behavior in `scripts/verify-live-origin.ts` using **SHA** (Secure Hash Algorithm commit digest) parity checks on `version.json`.
- **Local convenience scripts** (`build`, `test`) remain standalone and self-building.
- **Staleness & fail-closed:** every job starts from a clean checkout + `npm ci`; artifacts are same-job, same-commit generated outputs; steps remain serial/fail-closed.

## Evidence

- Baseline runs on `02c8848`: merge gate `51879074594` ran `typecheck` (`tsc` emit) then `npm test` (`tsc` emit again + Vite build); Pages `51879074229` ran `typecheck` then `npm test` (second `tsc` + Vite build). Both executed `tsc` twice per job beyond test-project checking.
- After change: `tsc` emits once per job; Vite builds once; `verify:ci` reproduces the exact CI merge-gate sequence locally.

## Rollback Path

Revert `.github/workflows/pr-merge-gate.yml` to `test-command: npm test`, revert `.github/workflows/pages.yml` to a single `npm test` step, and remove the additive `build:ci`, `test:run`, and `verify:ci` scripts from `package.json`. No cache or incremental state needs purging.

---

## Where to Go Next

- **Status:** You have the build-once CI commands, single-emit contract, and rollback path for `portfolio`.
- **Next Logical Steps:** [**🧪 Multi-Page E2E Lab →**](../tutorials/01-local-multi-page-and-role-lens-lab.md) &nbsp;·&nbsp; [**🤖 AI Playbook →**](./ai-assisted-development.md) &nbsp;·&nbsp; [**🛠️ How-To Index →**](./README.md)
