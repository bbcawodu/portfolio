<div align="center">

# Testing & CI Guide

**`portfolio` — Build-once merge gate, GitHub Pages deploy, and post-deploy live-origin regression**

[<kbd>&nbsp;README&nbsp;</kbd>](../../README.md) [<kbd>&nbsp;Docs Hub&nbsp;</kbd>](../README.md) [<kbd>&nbsp;Architecture&nbsp;</kbd>](../explanation/architecture-and-domain-model.md)

</div>

## Verification Commands

| Command | Purpose |
| :--- | :--- |
| `npm run typecheck` | Strict TypeScript check and single `dist-lib/` emit (`tsc` + no-emit test project) |
| `npm run lint` | RFC-001 AST lint (`0 any`, `0 @ts-*`) |
| `npm run build:ci` | Vite build of `dist/` reusing the `dist-lib/` emit from `typecheck` (no second `tsc`) |
| `npm run test:run` | Runs `tests/*.test.ts` against existing `dist-lib/` + `dist/` artifacts |
| `npm test` | Local convenience: self-building `npm run build` + full test suite |
| `npm run verify:ci` | One-command local reproduction of the build-once merge-gate sequence |

## Build-once CI contract

- **Merge gate (`.github/workflows/pr-merge-gate.yml`):** `typecheck` compiles once, `lint` runs, `build:ci` produces `dist/` from that emit, then `test:run` consumes both artifacts. The required check context remains `merge-gate / typecheck-lint-test-and-pr-gate`.
- **Pages deploy (`.github/workflows/build-once-delivery.yml`):** runs the same `check:parallel` + `build:ci` + `test:ci` DAG once and promotes the artifact to Firebase Hosting and GitHub Pages. Post-deploy regression and root-domain sync include the #75 transient-503 classification/retry behavior in `scripts/verify-live-origin.ts`.
- **Local convenience scripts** (`build`, `test`) remain standalone and self-building.
- **Staleness & fail-closed:** every job starts from a clean checkout + `npm ci`; artifacts are same-job, same-commit generated outputs; steps remain serial/fail-closed.

## Evidence

- Baseline runs on `02c8848`: merge gate `51879074594` ran `typecheck` (`tsc` emit) then `npm test` (`tsc` emit again + Vite build); Pages `51879074229` ran `typecheck` then `npm test` (second `tsc` + Vite build). Both executed `tsc` twice per job beyond test-project checking.
- After change: `tsc` emit once per job; Vite build once; scripts/one `verify:ci` local run recorded in PR evidence. Exact-SHA timings are recorded on the PR CI run.

## Rollback path

Revert `.github/workflows/pr-merge-gate.yml` to `test-command: npm test`, revert `.github/workflows/pages.yml` to a single `npm test` step, and remove the additive `build:ci`, `test:run`, and `verify:ci` scripts from `package.json`. No cache or incremental state needs purging.
