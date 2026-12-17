<div align="center">

# Bradley Awodu — Engineering Portfolio

**Staff Software Engineer · Living-Room Smart TV Platforms, Build-Once Edge Delivery &amp; Adaptive Video Systems**

[![License: MIT](https://img.shields.io/badge/License-MIT-ffd447.svg)](./LICENSE)
[![Built With Build-Once-SPA](https://img.shields.io/badge/Built%20With-%40build--once--spa-ff4d7d.svg)](https://github.com/build-once-spa/Build-Once-SPA-Platform)
[![UI Engine: OpenClient](https://img.shields.io/badge/UI-%40openwebclient%2Fui--kit-38d9f5.svg)](https://github.com/openwebclient/openwebclient)
[![RFC-001 v2.7](https://img.shields.io/badge/RFC--001-v2.7%20100%2F100-22c55e.svg)](https://github.com/bbcawodu/engineering-rfcs)

**Jump to:** [**Live Site ↗**](https://bbcawodu.github.io/) · [**Built With My Tooling →**](#built-with-my-own-tooling) · [**Local Dev →**](#local-development)

</div>

---

## Built With My Own Tooling

Instead of shipping a boilerplate portfolio template, this site runs live on my published open-source stack:

- **`@build-once-spa/runtime-base-path`** — zero-rebuild runtime asset and base-path resolution.
- **`@build-once-spa/deploy-cli@0.1.3`** — content-hashed release stamping (`version.json`), RFC-001 lint, and `rfc-score --ref v2.7` DAG cycle verification.
- **`@openwebclient/ui-kit@0.1.5`** — live `<sbc-app-version>` zero-framework Custom Element.
- **Zero React, zero Vue** — strict TypeScript + modern Web Components + circular View Transition light/dark theme toggle.

## Local Development

```bash
npm install
npm test
npm run preview
```
