# Hrizn for OpenAI ChatGPT / Codex

**Content Operating System for automotive dealerships.**

Submission and operator package for [Hrizn MCP](https://api-docs.hrizn.io/guides/hrizn-mcp) on OpenAI ChatGPT, Codex, and ChatGPT Work. The hosted MCP server lives at `https://mcp.app.hrizn.io/mcp`; this repository holds listing copy, `chatgpt-app-submission.json`, validation scripts, and Codex skill guidance — not a duplicate MCP server.

## Repository layout

| Path | Purpose |
| --- | --- |
| `chatgpt-app-submission.json` | Upload artifact for [OpenAI Apps management](https://platform.openai.com/apps-manage) |
| `scripts/` | Generate and validate the submission JSON |
| `skills/` | Codex skills for Hrizn MCP usage and submission prep |
| `docs/` | Operator runbook (portal, OAuth callbacks, Auth0) |

## Quick start

```bash
node scripts/generate-submission.mjs
node scripts/validate-submission.mjs
```

See [docs/SUBMISSION.md](docs/SUBMISSION.md) for the full OpenAI portal workflow.

## Related repositories

- [hrizn-claude-plugin](https://github.com/Horizn-Cloud/hrizn-claude-plugin) — Claude Code marketplace
- [hrizn-cursor-plugin](https://github.com/Horizn-Cloud/hrizn-cursor-plugin) — Cursor marketplace
- [hrizn-antigravity-plugin](https://github.com/Horizn-Cloud/hrizn-antigravity-plugin) — Google Antigravity

## License

[MIT](LICENSE)
