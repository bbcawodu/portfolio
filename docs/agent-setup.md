<div align="center">

# Agent Setup — `portfolio` (`public-oss`)

**One-shot AI setup for the `bradleyawodu.com` multi-page portfolio SPA with cloud-agnostic copy guards, `RFC-005` visual evidence, and `<= 600`-token MCP governance.**

[![Canonical URL](https://img.shields.io/badge/Live-bradleyawodu.com-22c55e.svg)](https://bradleyawodu.com/)
[![MCP Floor](https://img.shields.io/badge/MCP%20Budget-%3C%3D600%20Tokens-0ea5e9.svg)](#1-one-block-stdio-mcp-wiring)

**Jump to:** &nbsp; [**← Docs Hub**](./README.md) &nbsp;·&nbsp; [**🛠️ How-To Index →**](./how-to/README.md) &nbsp;·&nbsp; [**🤖 AI Operator Playbook →**](./how-to/ai-assisted-development.md) &nbsp;·&nbsp; [**🧪 Multi-Page Lab →**](./tutorials/01-local-multi-page-and-role-lens-lab.md)

</div>

---

## 1. One-Block Stdio MCP Wiring

Configure **MCP** (Model Context Protocol — the standard JSON-RPC bridge for AI coding tools) once so your agent runs deterministic governance checks (`v2.49`: `98` rules, `43` static mechanical) without loading raw scripts:

```json
{
  "mcpServers": {
    "build-once-gov": {
      "command": "npx",
      "args": ["--yes", "@build-once-spa/governance", "mcp", "--task-class", "ui-surface"]
    }
  }
}
```

## 2. Portfolio Invariants

- **Cloud-Agnostic Framing & Zero Fabricated Metrics (`public-oss`):** Keep public open-source copy cloud-agnostic, never mislabel delivery as AWS-only, and never invent career or metric numbers.
- **Visual & Live Verification:** Refresh `public/og-preview.jpg` and [`public/previews/visual-manifest.json`](../public/previews/visual-manifest.json) via `npm run build && node scripts/refresh-visual-assets.ts`; UI PRs also require unlisted `2×N` Before/After Gist screenshots across affected routes plus `npm run check:parallel && npm test`.
- **Zone 1 Gate (Human-Consented Actions):** Never push to `main` or merge PRs without fresh explicit human approval.

---

## Where to Go Next

- **Status:** You have the minimal MCP wiring and safety invariants for `portfolio`.
- **Next Logical Steps:** [**🤖 AI Operator Playbook →**](./how-to/ai-assisted-development.md) &nbsp;·&nbsp; [**🛠️ Testing & CI Guide →**](./how-to/testing-and-ci.md) &nbsp;·&nbsp; [**← Docs Hub**](./README.md)
