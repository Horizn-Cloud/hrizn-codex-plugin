# Hrizn for OpenAI ChatGPT / Codex

**Content Operating System for automotive dealerships.**

Submission and operator package for [Hrizn MCP](https://api-docs.hrizn.io/guides/hrizn-mcp) on OpenAI ChatGPT, Codex, and ChatGPT Work. The hosted MCP server lives at `https://mcp.app.hrizn.io/mcp`; this repository holds listing copy, `chatgpt-app-submission.json`, validation scripts, and Codex skill guidance — not a duplicate MCP server.

## Repository layout

| Path | Purpose |
| --- | --- |
| `.agents/plugins/marketplace.json` | Codex marketplace manifest (repo root) |
| `plugins/hrizn/` | The Codex plugin: `.codex-plugin/plugin.json`, `.mcp.json`, `skills/`, `assets/` |
| `chatgpt-app-submission.json` | Upload artifact for [OpenAI Apps management](https://platform.openai.com/apps-manage) |
| `scripts/` | Generate and validate the submission JSON |
| `skills/chatgpt-app-submission/` | Codex skill for regenerating the submission artifact |
| `docs/` | Operator runbook (portal, OAuth callbacks, Auth0) |

## Install in Codex

**Settings → Plugins → Add plugin marketplace**

| Field | Value |
| --- | --- |
| Source | `https://github.com/Horizn-Cloud/hrizn-codex-plugin` |
| Git ref | `main` |
| Sparse paths | *leave empty* |

Codex reads `.agents/plugins/marketplace.json` from the repository root, so a sparse path that excludes it (for example `plugins/codex`) fails with `marketplace root does not contain a supported manifest`. Install **Hrizn** from the marketplace, then sign in with OAuth when prompted.

## Quick start

```bash
npm run generate   # writes chatgpt-app-submission.json (62 tools)
npm run validate   # checks the submission JSON plus plugin and marketplace manifests
```

## OpenAI portal

1. Open [platform.openai.com/apps-manage](https://platform.openai.com/apps-manage).
2. Add MCP URL `https://mcp.app.hrizn.io/mcp` and select **Scan Tools**.
3. Upload `chatgpt-app-submission.json` when the portal offers Codex-assisted import.
4. After Scan Tools, union-add the instance OAuth callback on Auth0 (see [docs/SUBMISSION.md](docs/SUBMISSION.md)).

## Codex usage without the marketplace

```toml
# ~/.codex/config.toml
[mcp_servers.hrizn]
url = "https://mcp.app.hrizn.io/mcp"
```

Sign in with OAuth when prompted. Save dealership grants on **MCP** in app.hrizn.io before calling tools.

Full operator workflow: [docs/SUBMISSION.md](docs/SUBMISSION.md).

## Related repositories

- [hrizn-claude-plugin](https://github.com/Horizn-Cloud/hrizn-claude-plugin) — Claude Code marketplace
- [hrizn-cursor-plugin](https://github.com/Horizn-Cloud/hrizn-cursor-plugin) — Cursor marketplace
- [hrizn-antigravity-plugin](https://github.com/Horizn-Cloud/hrizn-antigravity-plugin) — Google Antigravity

## License

[MIT](LICENSE)
