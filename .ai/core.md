# AGENTS.md — Bradley Awodu Platform-Agnostic Multi-Page Portfolio

Follow the pinned org invariants (**RFC-001** through **RFC-007**, `bbcawodu/engineering-rfcs`) across every edit:

- **Thin Product Contract (`SHOULD` — `RFC-005`):** Before modifying any UI layout, keyboard navigation, drawer, or routing behavior, read `spec/product-spec.json` (`10` blocking `SPEC-*` behavioral invariants bound 1:1 to `[SPEC-*]` assertions in `tests/portfolio.test.ts` and `tests/liveBrowserE2E.test.ts`). When intentionally changing behavior, update `spec/product-spec.json` and the matching test in the same PR.
- **100% Platform-Agnostic Build (`MUST`):** Keep `dist/` completely host-neutral (zero `.nojekyll`, zero hardcoded hostnames or base paths in `vite.config.ts`). Delegate host-specific stamping to `npx build-once-spa stamp-static --platform <target>` at deploy time.
- **Dynamic Single-Source Ecosystem Data (`MUST`):** Never hardcode RFC counts, rule counts, manifest tags, npm package counts, or Custom Element counts in UI views or `scripts/generate-principal-brief.ts`. Synchronize from upstream sources via `npm run sync:ecosystem` and keep `public/bradley-awodu-principal-brief.pdf` generated via `npm run build:brief`.
- **Inert Controls, Glossary Tooltips & Collapsed Role Switcher (`SHOULD` — `RFC-005`):** Keep manual layout overrides disabled (`disabled` + `aria-disabled="true"` + plain-language reason) when `Auto: ON`, preserve auto-annotated `<sbc-glossary-term>` prose tooltips, and keep the top 6-Role Stakeholder Deep Dive collapsed by default.
- **Strict TypeScript, Size Budgets & Modularity (`MUST` / `SHOULD`):** Zero `: any` or `@ts-*` suppressions; `<= 150 LOC` soft / `<= 250 LOC` hard ceiling per non-test file; Markdown `<= 2,500` words soft; PRs `warn 400` / `max 1,000` lines; JSDoc on exported contracts.
- **AI Governance & Tiered Verification (`MUST` — `RFC-004`):** Never claim build/test/deploy checks pass without running them *after* the final edit; zero fabricated metrics or URLs; capture `2×N` Before/After unlisted-Gist screenshots on UI PRs.

## Required Verification Before Completing Changes

```bash
npm run context:check && npm run typecheck && npm run lint && npm run quality:check && npm test
```

## Editing this file

This file is **generated**. Edit `.ai/core.md` and run `npm run context:sync`. `npm run context:check` fails on drift.
