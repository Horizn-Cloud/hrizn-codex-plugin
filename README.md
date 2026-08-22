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
scopes = ["mcp:access", "offline_access"]
```

Sign in with OAuth when prompted. Save dealership grants on **MCP** in app.hrizn.io before calling tools.

### `scopes` is required

Without it, Codex builds its scope list from the Auth0 discovery document (`openid profile offline_access …`), which by design never advertises custom API scopes. Auth0 then mints a token with the correct audience but no `mcp:access`, and every call fails:

```
{"code":-32001,"message":"MCP access token missing mcp:access"}
```

Codex reports this only as a missing MCP server — the tools silently do not appear. If you already authenticated without `scopes`, re-run login after adding it:

```bash
codex mcp logout hrizn && codex mcp login hrizn
```

One-off equivalent: `codex mcp login hrizn --scopes mcp:access,offline_access`.

This cannot be fixed on the Auth0 side. `api.accessToken.addScope` in a Post Login Action is refused for third-party applications (`Attempting to add scopes (mcp:access) to an access token for a third-party application`), and every MCP OAuth client is third-party. The client has to request the scope.

Full operator workflow: [docs/SUBMISSION.md](docs/SUBMISSION.md).

## Related repositories

- [hrizn-claude-plugin](https://github.com/Horizn-Cloud/hrizn-claude-plugin) — Claude Code marketplace
- [hrizn-cursor-plugin](https://github.com/Horizn-Cloud/hrizn-cursor-plugin) — Cursor marketplace
- [hrizn-antigravity-plugin](https://github.com/Horizn-Cloud/hrizn-antigravity-plugin) — Google Antigravity

## License

[MIT](LICENSE)
