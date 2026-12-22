## PR Checklist

> **Architecture / Release Gate:** Target manifest changes, staged bootstrap changes, or hosting construct changes must be verified against both the local edge simulator and target release packs.

- [ ] **Overview Added**
- [ ] **Issue / Ticket Linked**
- [ ] **Description Write-up Completed** (decisions, investigations, rejected approaches, and release impact)
- [ ] **Testing Instructions Added** (reproducible against the deployed ephemeral preview URL, not just `localhost`)
- [ ] **Unit, Release-Composition & Live Edge Integration Tests Added / Updated**
- [ ] **Zero React / Zero Vue & Zero Build-Once Re-Implementation Invariants Preserved**

## Linked Issue / Ticket

- Closes #

## Overview

<!-- One-line summary of what this PR changes. -->

## Description

<!-- What changed, why, investigations performed, approaches rejected, and release/runtime impact. -->

## Reviewer Roles

- **Major Reviewer (Domain Expert):** `@handle` — Verify happy & sad testing instructions on the deployed preview + deep architecture review.
- **Minor Reviewer:** `@handle` — Code review (clarity, naming, target manifests, docs).

## Testing Instructions

**Deployed Ephemeral Preview URL:** `https://<preview-domain>/previews/pr-<number>/`

### Happy Paths
1. Open the deployed preview URL above and hard-refresh a nested deep link (`/previews/pr-<number>/items/feature-001`).
2. Verify multi-target release composition (`npm run build:all-targets`).

### Sad Paths / Edge Cases
1. Verify preview gating (`403` without token), SHA mismatch catch, and missing asset `404` handling.

## Before & After Visual Evidence

<!-- Required for UI / layout / theme PRs (RFC-005). Upload PNGs to an unlisted GitHub Gist (`gh gist create` without `--public`) and verify every raw URL returns HTTP 200; NEVER commit `.png` files into Git. -->

| Surface / State | Before (`origin/main`) | After (this PR) |
| :--- | :--- | :--- |
| Desktop (`1280×800`) | ![Before Desktop](https://gist.githubusercontent.com/...) | ![After Desktop](https://gist.githubusercontent.com/...) |
| Mobile (`390×844`) | ![Before Mobile](https://gist.githubusercontent.com/...) | ![After Mobile](https://gist.githubusercontent.com/...) |

## Operational Readiness Checklist

<!-- Universal Operational Readiness Floor (4-item baseline) -->

- [ ] **1. Build, Typecheck, Lint & Test Suite Pass:** `npm run typecheck`, `npm run lint`, `npm run build`, `npm test` (including live headless Chromium E2E), and `npm run quality:check` pass with zero failures after the final edit.
- [ ] **2. Surface & Layout Invariants Verified (`RFC-005`):** Header-to-content spacing (`16px–28px`), collapsed-by-default top 6-Role Deep Dive, anti-jitter glossary tooltips, inert strict-binding controls, dedicated-slot tour, and `0px` box leaks across `390px–1440px` verified.
- [ ] **3. Live Canonical Origin Parity:** Live canonical site (`https://bbcawodu.github.io/version.json`) verified against the merged source SHA with `0` console/HTTP `>= 400` errors after deploy.
- [ ] **4. Publish Safety, Privacy & AI Review Gate (`RFC-004`):** `audit_publish_safety.py --strict` passes with zero tracked secrets, workstation paths, fabricated career/metric claims, or committed PNGs; any AI-assisted code reviewed line-by-line by the PR author and verified post-edit.
