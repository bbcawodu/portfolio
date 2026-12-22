## PR Checklist

- [ ] **Overview Added**
- [ ] **Issue / Ticket Linked** (or justified `chore:no-ticket` / `hotfix` label)
- [ ] **Description Write-up Completed** (decisions, investigations, rejected approaches, and impact)
- [ ] **Testing Instructions Added** (reproducible against the deployed ephemeral preview URL, not just `localhost`)
- [ ] **Unit & Headless Browser E2E Tests Added / Updated**

## Linked Issue / Ticket

- Closes #

## Overview

<!-- One-line summary of what this PR changes. -->

## Description

<!-- What changed, why, investigations performed, approaches rejected, and user/system impact. -->

## Reviewer Roles

- **Major Reviewer (Domain Expert):** `@handle` — Verify happy & sad testing instructions on the deployed preview + architecture review.
- **Minor Reviewer:** `@handle` — Code review (clarity, naming, accessibility, docs).

## Testing Instructions

**Deployed Ephemeral Preview URL:** `https://<preview-host>/` *(automatically backfilled by `build-once-gov sync-preview` once the PR preview deploys; client-side PRs fail `check-changeset` if this placeholder remains unreplaced)*
**Build Provenance Manifest:** `https://<preview-host>/version.json` *(confirm `commitSha` matches PR head)*

### Happy Paths
1. Open the deployed preview URL above and verify `/`, `/systems`, `/tooling`, `/impact`, and `/about` hydrate with `0` console/HTTP `>= 400` errors.
2. Verify persistent Stakeholder Role Deep Dive (`Default` + 6 roles) and interactive probes.

### Sad Paths / Edge Cases
1. Hard-refresh a deep route with an invalid lens query (e.g., `/systems?lens=invalid`) and verify clean fallback to `Default`.
2. Verify `0px` horizontal overflow across `390px–1440px` viewports and missing asset `404` handling.

## Before & After Visual Evidence

<!-- Required for UI / layout / theme PRs (RFC-005 §2.6). Upload PNGs to an unlisted GitHub Gist (`gh gist create` without `--public`) and verify every raw URL returns HTTP 200; NEVER commit `.png` files into Git. -->

| Surface / State | Before (`origin/main`) | After (this PR) |
| :--- | :--- | :--- |
| Desktop (`1280×800`) | ![Before Desktop](https://gist.githubusercontent.com/...) | ![After Desktop](https://gist.githubusercontent.com/...) |
| Mobile (`390×844`) | ![Before Mobile](https://gist.githubusercontent.com/...) | ![After Mobile](https://gist.githubusercontent.com/...) |

## Operational Readiness Checklist

### Universal Floor
- [ ] **Rollback / Revert Path:** Revert PR or roll back deployment cleanly without data loss.
- [ ] **Compatibility & SemVer:** Backward compatibility, additive evolution, or planned sunset verified.
- [ ] **Monitoring & Post-Merge Verification:** Live canonical origin (`https://bradleyawodu.com/version.json`) verified against the merged SHA with `0` console/HTTP `>= 400` errors after deploy.
- [ ] **Deterministic Gates & Safety:** `npm run typecheck`, `npm run lint`, `npm run quality:check`, `npm run build`, `npm test`, `audit_publish_safety.py --strict .`, and AI-assisted review (`RFC-004`) completed.

### Context Extensions
- [ ] **UI Surface:** Zero console errors, responsive `0px` overflow across `390px–1440px`, and RFC-005 visual evidence verified.
