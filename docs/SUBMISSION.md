# OpenAI ChatGPT / Codex submission workflow

Operator runbook for listing Hrizn MCP on OpenAI ChatGPT, Codex, and ChatGPT Work. One submission covers all three surfaces. Engineering maintains this repository; product submits through the OpenAI portal.

## Prerequisites

| Requirement | Owner | Notes |
| --- | --- | --- |
| Verified OpenAI Platform org + `api.apps.write` | Product / org admin | Required to access Apps management |
| Domain challenge token live | Ops | Store `openai-apps-challenge-token` in prod `app-secrets`; served at `GET /.well-known/openai-apps-challenge` on `mcp.app.hrizn.io` |
| Auth0 **OpenAI MCP (prod)** client | Engineering | Base callbacks configured via `setup-mcp-oauth-auth0.mjs` |
| Demo user (password only, no MFA) | Ops | OpenAI rejects 2FA reviewer accounts |
| Light + dark logos (512×512 PNG) | Design | Upload in portal; optional copies in this repo under `assets/` |

## Portal URLs

| Step | URL |
| --- | --- |
| Apps management (create/edit app, **Scan Tools**) | https://platform.openai.com/apps-manage |
| Legacy plugins entry (redirects) | https://platform.openai.com/plugins |

Do **not** use the old plugins-only flow without Apps management — the submission form and **Scan Tools** live under Apps management.

## Submission steps

1. **Regenerate the upload artifact** (from this repo):

   ```bash
   node scripts/generate-submission.mjs
   node scripts/validate-submission.mjs
   ```

2. **Open Apps management** → create or open the Hrizn app draft.

3. **MCP server** — enter:

   ```
   https://mcp.app.hrizn.io/mcp
   ```

4. **Authentication** — OAuth 2.1 + PKCE. Do not embed API keys. CIMD is preferred when ChatGPT advertises a Client ID Metadata Document; DCR remains the Auth0 fallback.

5. **Scan Tools** — imports tool names, schemas, and annotations from the live MCP endpoint into the draft.

6. **Upload JSON** — when the portal offers “Use Codex to fill this form more quickly”, upload `chatgpt-app-submission.json` from this repository. Review every field before submitting.

7. **Listing fields** — see `submission/listing.json` for copy/paste values (package name, URLs, short description).

8. **Test cases** — the JSON includes 5 positive and 3 negative cases aligned with OpenAI review requirements.

9. **Submit for review** — after all attestations and demo credentials are complete.

## OAuth callback URLs (Auth0)

The **OpenAI MCP (prod)** Auth0 client (`hrizn.us.auth0.com`) must allow:

| Callback | When |
| --- | --- |
| `https://chatgpt.com/connector_platform_oauth_redirect` | Legacy / stable redirect (pre-configured) |
| `https://platform.openai.com/apps-manage/oauth` | Apps management OAuth (pre-configured) |
| `https://chatgpt.com/connector/oauth/{callback_id}` | **Instance-specific** — copy from the app management page **after Scan Tools** |

### Union-add the instance callback

After Scan Tools, copy the exact redirect URI shown on the OpenAI app management page, then:

```bash
AWS_PROFILE=prod node scripts/ops/setup-mcp-oauth-auth0.mjs --env prod --confirm-prod \
  --chatgpt-callback 'https://chatgpt.com/connector/oauth/<callback_id>'
```

Run from [horizn-app](https://github.com/Horizn-Cloud/horizn-app). The script **union-adds** callbacks — it does not replace Cursor or Claude client lists.

**Do not** patch Claude or Cursor Auth0 callbacks for ChatGPT — use the dedicated OpenAI MCP client or DCR only.

## Domain verification

1. Copy the verification token from the OpenAI portal.
2. Store in prod Secrets Manager as `openai-apps-challenge-token`.
3. Deploy Public API MCP stack (or wait for next deploy).
4. Verify:

   ```bash
   curl -s https://mcp.app.hrizn.io/.well-known/openai-apps-challenge
   ```

   Expect `text/plain` body with the token. Missing token → **404** (by design).

## Demo account (reviewers)

| Item | Requirement |
| --- | --- |
| Auth0 user | Production `app.hrizn.io` account, **password only** — MFA disabled |
| Plan | **Unlimited** on the test rooftop (Market Maker + Social Hub writes) |
| Grant | **MCP** page → select test rooftop(s) → **Save** before connecting ChatGPT |
| Inventory / content | Populated lot, published articles, at least one IdeaCloud |
| Social | Connected profile with recent posts/reviews (optional write smoke) |

Hand reviewer email/password to OpenAI securely — **never** commit credentials to git.

## Codex desktop setup

Codex reads `~/.codex/config.toml`. OAuth is negotiated automatically:

```toml
[mcp_servers.hrizn]
url = "https://mcp.app.hrizn.io/mcp"
```

No API key. Save MCP grants on app.hrizn.io before first tool call.

## ChatGPT connector setup

Users add a custom MCP connector with URL `https://mcp.app.hrizn.io/mcp` and complete OAuth when prompted. Same grants and entitlements as Codex.

## What not to do during OpenAI prep

- Enable `MCP_REJECT_API_KEYS` — breaks legacy Cursor/Claude `hzk_` clients.
- Change `/mcp` POST contract, tool names, or RFC 9728 metadata paths.
- Drop Claude/Cursor/Inspector Auth0 callbacks when adding ChatGPT redirects.
- Submit screenshots, CSP, or custom ChatGPT UI — not required for tools-only MCP.

## Engineering gates (pre-submit)

- [ ] `curl` challenge token returns 200 when secret is set
- [ ] ChatGPT instance redirect union-added on **OpenAI MCP (prod)** Auth0 client
- [ ] Demo user: password-only, grant saved, Unlimited rooftop
- [ ] `node scripts/validate-submission.mjs` passes in this repo
- [ ] Public docs + privacy + terms URLs live

## Related docs

- Public user guide: https://api-docs.hrizn.io/guides/hrizn-mcp
- horizn-app ops packet: `docs/ops/mcp-openai-plugin.md`
- Auth0 setup: `docs/ops/mcp-oauth-auth0.md`
