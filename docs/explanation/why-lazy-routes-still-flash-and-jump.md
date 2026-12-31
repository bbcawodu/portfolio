<div align="center">

# Why Lazy Routes Still Flash and Jump

**Eliminating unhydrated overlay boot flashes, split-frame route tearing, and `0px` footer teleports with `HydrationReadinessGate`, `AtomicRouteCommitContract`, and 3-tier mechanical enforcement (`RFC-005 §4.7`).**

[![License: MIT](https://img.shields.io/badge/License-MIT-ffd447.svg)](../../LICENSE)
[![RFC-005 v2.70](https://img.shields.io/badge/RFC--005-v2.70%20Atomic%20Hydration-22c55e.svg)](https://github.com/bbcawodu/engineering-rfcs/blob/main/rfcs/rfc-005/04-interactive-state-glossary-and-propagation.md)

**Jump to:** &nbsp; [**← Explanation Index**](./README.md) &nbsp;·&nbsp; [**The Failure Class →**](#the-failure-class-why-async-chunks-break-layout-stability) &nbsp;·&nbsp; [**Normative Spec →**](#the-four-invariants-of-rfc-005-47) &nbsp;·&nbsp; [**3-Tier Enforcement →**](#three-tier-mechanical-enforcement) &nbsp;·&nbsp; [**Conference CFP →**](#conference-cfp-abstract--2530-min-talk-outline)

</div>

---

## The Failure Class: Why Async Chunks Break Layout Stability

Code-splitting routes with `await import(...)` shrinks initial JavaScript payloads, yet teams routinely observe worse **Cumulative Layout Shift (CLS)** and visible flicker after adopting lazy routes. The root cause is not dynamic `import()` itself—it is **split-frame state commitment** paired with **unguarded Custom Element boot**.

Three correlated defects appear together across client-rendered SPAs:

1. **Empty-Overlay Boot Flash:** An async-configured overlay, tour banner, or dialog Custom Element paints an empty container inside `connectedCallback()` before its configuration or store data arrives, then snaps to full height or disappears a frame later.
2. **Premature Layout-Attribute Flip:** The router mutates `data-active-view`, `data-layout-variant`, or `data-panel`—or tears down the outgoing view—*before* `await import(...)` resolves. For 1–60+ frames, the DOM reflects the next route's shell chrome while its content is still in flight.
3. **`0px` View-Host Footer Teleport:** Clearing the active view host before the replacement chunk is ready collapses the view container to `0px`. Sibling footers immediately jump to the top of the viewport, then slam downward when the lazy module mounts.

```mermaid
sequenceDiagram
    participant User
    participant Router as "Router (T0 Split-Frame)"
    participant ViewHost as "View Host (#portfolio-view)"
    participant Footer as "Sibling Footer"

    User->>Router: Click /systems
    Router->>ViewHost: Clear old view + flip data-active-view (BEFORE await)
    Note over ViewHost,Footer: ViewHost collapses to 0px -> Footer teleports upward (CLS spike)
    Router->>Router: await import("./systemsView.js")
    Router->>ViewHost: Mount Systems DOM
    Note over ViewHost,Footer: Footer slams back downward (second CLS spike)
```

---

## The Four Invariants of `RFC-005 §4.7`

To eliminate this failure class structurally rather than patching individual routes, [`RFC-005-ATOMIC-HYDRATION-AND-ROUTE-COMMIT`](https://github.com/bbcawodu/engineering-rfcs/blob/main/rfcs/rfc-005/04-interactive-state-glossary-and-propagation.md#47-zero-flash-hydration-readiness--atomic-route-commit-contracts-must--rfc-005-atomic-hydration-and-route-commit) (`v2.70`) codifies four contracts:

| Failure Mode | Structural Contract | Mechanical Guard |
| :--- | :--- | :--- |
| Empty overlay/banner boot flash | `hidden` default + `HydrationReadinessGate` (`'unhydrated' \| 'hydrating' \| 'ready' \| 'dismissed'`) | AST check flags unguarded overlay `connectedCallback` render; `:not(:defined)` CSS rule check |
| Premature layout/view attribute flip | `RouteTransitionPhase` commits `data-active-view` / `data-layout-variant` + teardown inside `applyView()` | AST check flags `data-active-view` / `data-layout-variant` mutation before `await` |
| Upward footer teleport during swap | View-host `min-block-size >= 50dvh` or `flex: 1` floor + `>= 120ms` delayed loading state | CSS lint flags missing view-host vertical floor; headless probe asserts zero upward footer jump |
| Cold-boot / route-swap layout shift | Atomic commit + non-collapsing geometry + hover/focus intent prefetch (`SHOULD`) | Headless Chrome behavioral probe asserts `CLS <= 0.05` across boot + tab transitions |

```mermaid
flowchart LR
    U["unhydrated (hidden + :not(:defined))"] -->|"config/store arrives"| H["hydrating"]
    H -->|"DOM ready"| R["ready (remove hidden)"]
    R -->|"user dismisses"| D["dismissed (restore hidden)"]
```

### Atomic Route-Commit Lifecycle

Immediate navigation-intent feedback (such as updating `aria-current="page"` on a nav link) is encouraged for perceived responsiveness (`<= 100ms` input feedback). However, layout-affecting attributes and old-view teardown **must** wait until `await import(...)` resolves, executing in the same synchronous frame as new-view mounting:

```mermaid
sequenceDiagram
    participant User
    participant Renderer as "createRoutePageRenderer (T1 Atomic)"
    participant ViewHost as "View Host (min-block-size >= 50dvh)"
    participant Footer as "Sibling Footer"

    User->>Renderer: Click /systems (seq = N)
    Renderer->>Renderer: await renderActivePageBody("systems")
    Note over ViewHost,Footer: Outgoing view remains visible; ViewHost never collapses
    Renderer->>Renderer: Check seq === activeNavigationSeq (stale-race guard)
    Renderer->>ViewHost: commitRenderedPage() -> teardown + innerHTML + syncRoute() in 1 frame
    Note over ViewHost,Footer: Zero empty frames, zero upward footer teleport (CLS <= 0.05)
```

---

## Three-Tier Mechanical Enforcement

Written RFC rules decay unless enforced at compile time, lint time, and browser runtime. In [`Build-Once-SPA-Platform#638`](https://github.com/build-once-spa/Build-Once-SPA-Platform/issues/638), `RFC-005 §4.7` is implemented across three decoupled tiers:

1. **Tier 1 — Zero-Dependency Type Contracts (`@build-once-spa/contracts/hydration`):**
   Exports `HydrationReadinessState`, `HydrationReadinessGate`, `RouteTransitionPhase`, `ViewSlotGeometryContract`, and `AtomicRouteCommitContract<TRoute, TPanel>` with zero runtime dependencies and `sideEffects: false`.
2. **Tier 2 — Static AST & CSS Lint (`@build-once-spa/governance`):**
   The `atomicHydrationAndRouteCommit` check (`warn` default, ratcheting to `enforce`) inspects TypeScript ASTs for premature `data-active-view` / `data-layout-variant` mutations before `await`, unguarded overlay `connectedCallback` DOM writes, and missing `:not(:defined)` or view-host `min-block-size` CSS rules.
3. **Tier 3 — Headless Chrome Behavioral Probe (`@build-once-spa/deploy-cli`):**
   `hydrationStabilityProbe` drives real Chromium via CDP, reads `performance.getEntriesByType('layout-shift')`, asserts `CLS <= 0.05` across cold boot and route transitions, and verifies zero visible empty overlays and zero upward footer jumps.

---

## Production Dogfooding in `portfolio` (`bradleyawodu.com`)

`portfolio` applies this exact pattern across its six `pushState` routes (`/`, `/impact`, `/systems`, `/tooling`, `/packages`, `/skills`).

### Lazy Chunk Topology

In [`src/app/appRoutesRender.ts`](../../src/app/appRoutesRender.ts), the landing route (`home`) renders synchronously while the five secondary routes load via `import()`. A production `vite build` splits them into small, cacheable ES modules:

| Route | Chunk Artifact | Raw Size | Gzip Size | Load Strategy |
| :--- | :--- | ---: | ---: | :--- |
| `/` (`home`) | `portfolio.*.js` (entry) | `354.32 kB` | `101.40 kB` | Synchronous initial render |
| `/packages` | `packages.*.js` | `1.23 kB` | `0.62 kB` | Lazy `import()` + cached sync |
| `/impact` | `impact.*.js` | `3.56 kB` | `1.33 kB` | Lazy `import()` + cached sync |
| `/tooling` | `tooling.*.js` | `3.58 kB` | `1.50 kB` | Lazy `import()` + cached sync |
| `/skills` | `skills.*.js` | `4.51 kB` | `1.73 kB` | Lazy `import()` + cached sync |
| `/systems` | `systems.*.js` | `9.55 kB` | `3.54 kB` | Lazy `import()` + cached sync |

### Race-Safe Synchronous Commit (`createRoutePageRenderer`)

In [`src/app/routePageRenderer.ts`](../../src/app/routePageRenderer.ts), `createRoutePageRenderer` assigns each navigation a monotonic `activeNavigationSeq`. Cached routes (`isRouteCached(pageId)`) commit synchronously; uncached routes `await renderActivePageBody(...)` *before* entering `commitRenderedPage()`, which atomically tears down `activeRouteCleanup`, swaps `#portfolio-view` and `#portfolio-footer` inside `runViewTransition(swapView)`, and calls `shellChrome.syncRoute(pageId)` and `displayMatrix.refresh()` in the same frame.

Combined with the `UX-ABOVE-FOLD-001` and `SPEC-VIS-004` headless Chrome E2E checks in [`__tests__/liveBrowserE2E.test.ts`](../../__tests__/liveBrowserE2E.test.ts) and the multi-viewport matrix runner in [`scripts/qualify-portfolio.ts`](../../scripts/qualify-portfolio.ts), regressions to route hydration, FOUC, or layout stability fail CI before deployment.

---

## Conference CFP Abstract & 25–30 Min Talk Outline

> **Target Venues:** Perf.now(), QCon, Demuxed, ACM Queue  
> **Title:** *Why Lazy Routes Still Flash and Jump: Atomic Route Commits & Zero-Flash Hydration in Production SPAs*

### Abstract

Teams adopt `await import()` to shrink initial JavaScript bundles, only to watch Cumulative Layout Shift (CLS) regress and footers teleport across the screen during route transitions. The culprit is split-frame state commitment: flipping layout attributes and clearing outgoing views *before* async chunks resolve, combined with Custom Elements that paint empty overlay shells before configuration arrives. This talk breaks down a 4-invariant structural fix (`HydrationReadinessGate`, `RouteTransitionPhase`, non-collapsing view-host geometry, and synchronous post-`await` route commits) backed by a 3-tier enforcement pipeline—zero-dependency TypeScript contracts, static AST/CSS lint rules, and a headless Chrome CDP `layout-shift` gate (`CLS <= 0.05`)—proven across production web apps without framework lock-in.

### 25–30 Minute Outline

1. **00:00–05:00 — The Paradox of Lazy Routes:** Why smaller bundles often increase CLS; anatomy of an empty-overlay flash and a `0px` footer teleport.
2. **05:00–12:00 — Four Structural Invariants:** `HydrationReadinessGate`, `:not(:defined)` guards, `RouteTransitionPhase` atomic commit after `await`, and `min-block-size >= 50dvh`.
3. **12:00–20:00 — 3-Tier Mechanical Enforcement:** Encoding invariants as zero-dep contracts, AST/CSS lint rules (`warn -> enforce`), and a headless Chrome `CLS <= 0.05` behavioral gate.
4. **20:00–25:00 — Live Walkthrough & Takeaways:** Stale-navigation sequence guards in vanilla TypeScript (`createRoutePageRenderer`) and how to adopt the checklist in any SPA.

---

## Where to Go Next

- **Status:** You have the complete root-cause analysis, `RFC-005 §4.7` specification, 3-tier enforcement model, and conference CFP for atomic route commits.
- **Next Logical Steps:** [**🏛️ Portfolio Architecture →**](./architecture-and-domain-model.md) &nbsp;·&nbsp; [**🧭 Codebase Tour →**](../../CODEBASE_TOUR.md) &nbsp;·&nbsp; [**📚 Docs Hub →**](../README.md)
