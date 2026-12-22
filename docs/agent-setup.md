<div align="center">

# Agent Setup — `portfolio` (`public-oss`)

**One-shot AI setup for the `bradleyawodu.com` multi-page portfolio SPA with cloud-agnostic copy guards, `RFC-005` visual evidence, and `<= 600`-token MCP governance.**

[![Canonical URL](https://img.shields.io/badge/Live-bradleyawodu.com-22c55e.svg)](https://bradleyawodu.com/)
[![MCP Floor](https://img.shields.io/badge/MCP%20Budget-%3C%3D600%20Tokens-0ea5e9.svg)](#1-one-block-stdio-mcp-wiring)

**Jump to:** &nbsp; [**← Docs Hub**](./README.md) &nbsp;·&nbsp; [**🤖 AI Operator Playbook →**](./how-to/ai-assisted-development.md) &nbsp;·&nbsp; [**🧪 Multi-Page Lab →**](./tutorials/01-local-multi-page-and-role-lens-lab.md)

</div>

## 1. One-Block Stdio MCP Wiring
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
- **Cloud-Agnostic Framing & Zero Fabricated Metrics:** Never mislabel cloud-agnostic delivery as AWS-only, and never invent metrics or unverified numbers.
- **Visual & Live Verification:** UI PRs require unlisted `2×N` Before/After Gist screenshots across affected routes plus `npm run typecheck && npm run lint && npm test`.
- **Zone 1 Gate:** Never push to `main` or merge PRs without explicit human approval.

End of setup file.
