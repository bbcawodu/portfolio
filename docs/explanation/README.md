<div align="center">

# Documentation — Explanation Guides

**Why `portfolio` (`bradleyawodu.com`) is built as a live production dogfooding surface instead of a throwaway static brochure.**

**Jump to:** &nbsp; [**📚 Docs Hub →**](../README.md) &nbsp;·&nbsp; [**🏠 Root README →**](../../README.md) &nbsp;·&nbsp; [**🧭 Codebase Tour →**](../../CODEBASE_TOUR.md)

</div>

---

Static portfolio sites often drift from real engineering practice because they skip multi-origin routing, continuous layout checks, and live release verification. This folder explains how `portfolio` avoids that trap through **dogfooding** (using our own published libraries in production) and **build-once delivery** (compiling one host-neutral bundle that stamps onto any CDN without rebuilding).

- [Architecture & Dogfooding Domain Model](./architecture-and-domain-model.md) — How one compiled `dist/` bundle deploys across Firebase Hosting Spark (`bradleyawodu.com`), ephemeral PR previews, and the GitHub Pages mirror while consuming `@build-once-spa/*` and `@openwebclient/ui-kit` (published from the `openwebclient/` workspace repo).
- [Why Lazy Routes Still Flash and Jump](./why-lazy-routes-still-flash-and-jump.md) — Root-cause case study, `RFC-005 §4.7` atomic route-commit & zero-flash hydration invariants, 3-tier mechanical enforcement, and conference CFP outline.
- [Wave C/D Optimization Post-Mortem & Metrics Report](./wave-cd-optimization-post-mortem.md) — 8-repo `build-once-gov metrics diff` deltas, graph-simplification findings (`43 -> 35` packages, `4` waves), browser unload mechanics, and honest CI/bundle limitations.

---

## Where to Go Next

- **Status:** You know what architectural rationale lives in Explanation.
- **Next Logical Steps:** [**📐 Reference Contracts →**](../reference/README.md) &nbsp;·&nbsp; [**🧪 Tutorials →**](../tutorials/README.md) &nbsp;·&nbsp; [**← Docs Hub**](../README.md)
