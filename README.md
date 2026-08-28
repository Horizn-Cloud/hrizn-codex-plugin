# Hrizn for OpenAI Codex

Connect **OpenAI Codex** to your Hrizn dealership data. After a one-time sign-in,
you can ask about live inventory, published content, IdeaCloud research, OEM ad
compliance, reviews, social posts, and local market pricing — without leaving Codex.

**MCP URL:** `https://mcp.app.hrizn.io/mcp`

You do not need an API key. Codex uses OAuth against the Hrizn MCP host
authorization server (`https://mcp.app.hrizn.io`).

---

## 1. Save a dealership grant first

Do this once in Hrizn. Skipping it is the most common “no tools” failure.

1. Sign in at [app.hrizn.io](https://app.hrizn.io).
2. Open **MCP** in the left navigation.
3. Select at least one dealership and **Save**.

Granted rooftops need **Teams or higher with API Access**. Hrizn Market Maker
and Social Hub publishing need **Unlimited** on that grant.

Full product guide: [Hrizn MCP](https://api-docs.hrizn.io/guides/hrizn-mcp).

---

## 2. Install the plugin (Codex)

**Settings → Plugins → Add plugin marketplace**

| Field | Value |
| --- | --- |
| Source | `https://github.com/Horizn-Cloud/hrizn-codex-plugin` |
| Git ref | `main` |
| Sparse paths | *leave empty* |

Codex reads `.agents/plugins/marketplace.json` from the repository root. A sparse
path that excludes it (for example `plugins/codex`) fails with
`marketplace root does not contain a supported manifest`.

Install **Hrizn**, then complete OAuth when Codex prompts. The marketplace is
set to authenticate on install.

---

## 3. Or add the MCP server by hand

If you are not using the marketplace, add this to `~/.codex/config.toml`:

```toml
[mcp_servers.hrizn]
url = "https://mcp.app.hrizn.io/mcp"
scopes = ["mcp:access", "offline_access"]
```

Then sign in:

```bash
codex mcp login hrizn
```

### Why `scopes` is required

Keep `scopes = ["mcp:access", "offline_access"]`. Hrizn’s authorization-server
metadata at
`https://mcp.app.hrizn.io/.well-known/oauth-authorization-server` lists those
scopes, but Codex can still omit `mcp:access` unless the config asks for it
explicitly. A token without that scope is rejected, and Codex only shows a
missing MCP server — the tools never appear.

If you already signed in without `scopes`:

```bash
codex mcp logout hrizn && codex mcp login hrizn
```

---

## 4. Try it

- “Show inventory health for my dealership.”
- “Find vehicles on our lot that have been in stock over 60 days.”
- “List our latest published articles and content opportunities.”
- “Check this ad copy for OEM compliance. Don’t apply fixes until I confirm.”

Writes (publish, delete, review replies, social posts) ask for confirmation
first. That is expected.

---

## Troubleshooting

| What you see | What to do |
| --- | --- |
| No tools / MCP server omitted | Confirm `scopes = ["mcp:access", "offline_access"]`, then log out and log in again. |
| `mcp_grant_required` | Save a dealership on **MCP** in Hrizn, then reconnect. |
| OAuth succeeds, still no tools | Confirm the grant is saved for the **same** Hrizn user you signed in as. |
| Marketplace install error | Leave **Sparse paths** empty. |
| Market or social writes denied | Those need **Unlimited** on the granted rooftop. |

Need a human? [hrizn.io/support](https://hrizn.io/support)

---

## Related

- [Hrizn MCP docs](https://api-docs.hrizn.io/guides/hrizn-mcp)
- [Claude plugin](https://github.com/Horizn-Cloud/hrizn-claude-plugin)
- [Cursor plugin](https://github.com/Horizn-Cloud/hrizn-cursor-plugin)
- [Gemini CLI / Antigravity plugin](https://github.com/Horizn-Cloud/hrizn-antigravity-plugin)

## License

[MIT](LICENSE)
