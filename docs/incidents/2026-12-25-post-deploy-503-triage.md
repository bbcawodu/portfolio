# Post-Deploy 503 Triage — GitHub Pages Run `51825096165`

**PR-ready note for ticket [#75](https://github.com/bbcawodu/portfolio/issues/75).**

## Root Cause

The post-merge `Deploy Portfolio to GitHub Pages` workflow run `51825096165` failed on merged commit `846dd69cc74cc44de14279b900056c839e49f8cc` (PR `#74`). `build` and `deploy` succeeded; `post-deploy-regression` failed in `Run post-deploy live origin regression (RFC-001 Section 10.12)`, which skipped `sync-root-domain`.

The failure was a **transient HTTP 503 from external metadata**, not a same-origin product asset defect. The verifier treated every `Network.responseReceived` status `>= 400` as `HTTP >=400 assets`, without separating same-origin assets from cross-origin upstream metadata.

## Evidence

- Failed job log failure summary:
  `HTTP >=400 assets: 503 https://raw.githubusercontent.com/bbcawodu/engineering-rfcs/main/rules/rfc-manifest.json` (reported 3× while auditing `/`, `/impact`, `/systems` on [bbcawodu.github.io/portfolio](https://bbcawodu.github.io/portfolio/)).
- Same run's product health was clean: `desktop.len=3586`, `overflow=0`, `navLinks=12`, empty `svgLeaks`/`htmlEscapes`/`stuckOpacity`, `mobileOverflow=0`.
- `manifest.commitSha` matched the deployed SHA `846dd69cc74cc44de14279b900056c839e49f8cc` (`releaseId: sha-846dd69c`).
- Triage evidence in ticket `#75`: the upstream manifest URL returned HTTP 200 at `2026-12-25 18:00 UTC`, `version.json` returned 200 with matching SHA, and local `verify_live_origins.ts` passed `10/10` across all origins.

## Fix Summary

- Post-deploy verifier classifies HTTP responses against the target origin:
  - **Same-origin product assets** (`>= 400`), console errors, and page errors remain hard failures with no retry.
  - **External metadata** (for example `raw.githubusercontent.com` manifest) receives a bounded GET-only retry with capped exponential backoff and jitter (default 3 retries, 500 ms base, 5-attempt hard cap).
  - Repeated identical responses are deduplicated; non-GET and non-5xx external failures are not retried and fail with explicit diagnostics.
  - Transient recovery is logged with the JSON smoke report; persistent external failures remain an actionable failing gate.
- Runtime hydration (`src/services/liveEcosystemClient.ts`) keeps its existing soft-fail behavior on persistent 503/network errors, returning `null` without caching partial data or throwing uncaught errors.

## Follow-ups

- Re-verify the post-merge `main` workflow on the exact merged SHA after approval: `post-deploy-regression` green, `sync-root-domain` runs, local `verify_live_origins.ts` `10/10`.
- Track recurrence of upstream `raw.githubusercontent.com` 503s; if they become frequent, consider a verifier-side metadata cache or moving the upstream manifest to a first-party deployment artifact.
