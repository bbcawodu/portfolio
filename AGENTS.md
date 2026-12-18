# AGENTS.md — Bradley Awodu Platform-Agnostic Multi-Page Portfolio

Follow **RFC-001**, **RFC-002**, **RFC-003**, **RFC-004**, and **RFC-005** (`bbcawodu/engineering-rfcs`) across every edit:

- **Thin Product Contract (`SHOULD` — `RFC-005`):** Before modifying any UI layout, keyboard navigation, drawer, or routing behavior, read `spec/product-spec.json` (`7` blocking `SPEC-*` behavioral invariants bound 1:1 to `[SPEC-*]` assertions in `tests/portfolio.test.ts` and `tests/liveBrowserE2E.test.ts`). When intentionally changing behavior, update `spec/product-spec.json` and the matching test in the same PR.

- **100% Platform-Agnostic Build (`MUST`):** Keep `dist/` completely host-neutral (zero `.nojekyll`, zero hardcoded hostnames or base paths in `vite.config.ts`). Delegate host-specific stamping to `npx build-once-spa stamp-static --platform <target>` at deploy time.
- **Multi-Page Cold-Start UX (`MUST` / `SHOULD`):** Preserve real URL routing (`/` through `/skills`) across root, subpath mounts, and offline `file://` hashes; keep the persistent Direct Contact Bar and **Page X of 6 · Where to Go Next** footer on every page; keep Healthcare/HIPAA and Defense/GovCloud as separate domain cards.
- **Strict TypeScript & Modularity (`MUST` / `SHOULD`):** Zero `: any` or `@ts-*` suppressions; `<= 150 LOC` soft / `<= 250 LOC` hard ceiling; JSDoc on exported interfaces and constants.
- **Verified, Non-Compressed Manual UI / Console Walkthroughs (`MUST`):** When documenting manual cloud/web UI steps (AWS Console, Cloudflare, DNS, GitHub), never guess or fabricate button names or radio options from memory — verify current live official docs and list every screen, required field, email/MFA pause, and success cue explicitly.
- **Quantitative Comparative Analysis — Adoption & Pedagogical (`SHOULD` — RFC-001 Section 10.7):** Pair Before-vs-After comparative analysis with assumption-stated dollar (`$/yr`), engineering-time (`eng-hrs/yr`), and concrete operational metrics across portfolio impact/tooling sections, keeping card copy concise and scannable.
- **AI Governance & Zero-Stub/Zero-Fabrication Discipline (`MUST` — [RFC-004](https://github.com/bbcawodu/engineering-rfcs/blob/main/rfcs/rfc-004/README.md)):** Never claim build/test/deploy checks pass without running them *after* the final edit; zero fabricated career/biographical history, metrics, or URLs; zero unimplemented `TODO: implement` stubs in production code; keep blocking CI gates strictly deterministic (`FM-2`).

## Required Verification Before Completing Changes

```bash
npm run typecheck && npm run lint && npm test
```
