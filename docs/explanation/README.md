<div align="center">

# Documentation — Explanation Guides

**Why `portfolio` (`bradleyawodu.com`) is built as a live production dogfooding surface instead of a throwaway static brochure.**

**Jump to:** &nbsp; [**📚 Docs Hub →**](../README.md) &nbsp;·&nbsp; [**🏠 Root README →**](../../README.md) &nbsp;·&nbsp; [**🧭 Codebase Tour →**](../../CODEBASE_TOUR.md)

</div>

---

Static portfolio sites often drift from real engineering practice because they skip multi-origin routing, continuous layout checks, and live release verification. This folder explains how `portfolio` avoids that trap through **dogfooding** (using our own published libraries in production) and **build-once delivery** (compiling one host-neutral bundle that stamps onto any CDN without rebuilding).

- [Architecture & Dogfooding Domain Model](./architecture-and-domain-model.md) — How one compiled `dist/` bundle deploys across Firebase Hosting Spark (`bradleyawodu.com`), ephemeral PR previews, and the GitHub Pages mirror while consuming `@build-once-spa/*` and `@openwebclient/ui-kit` (published from the `openwebclient/` workspace repo).

---

## Where to Go Next

- **Status:** You know what architectural rationale lives in Explanation.
- **Next Logical Steps:** [**📐 Reference Contracts →**](../reference/README.md) &nbsp;·&nbsp; [**🧪 Tutorials →**](../tutorials/README.md) &nbsp;·&nbsp; [**← Docs Hub**](../README.md)
