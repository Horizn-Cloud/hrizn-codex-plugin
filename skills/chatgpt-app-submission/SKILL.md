---
name: chatgpt-app-submission
description: Regenerate chatgpt-app-submission.json for Hrizn MCP from canonical tool annotations, validate the file, and report review-check reminders before OpenAI Apps portal upload.
---

# ChatGPT App Submission (Hrizn)

Use this skill when preparing or refreshing the OpenAI Apps submission for Hrizn MCP.

## Workflow

1. From this repository root, run `node scripts/generate-submission.mjs`.
2. Run `node scripts/validate-submission.mjs` and fix any reported errors.
3. Open [OpenAI Apps management](https://platform.openai.com/apps-manage), create or edit the Hrizn app, enter MCP URL `https://mcp.app.hrizn.io/mcp`, and select **Scan Tools**.
4. Upload `chatgpt-app-submission.json` in the portal import field when offered.
5. Copy the instance-specific OAuth redirect from the app management page and union-add it on the **OpenAI MCP (prod)** Auth0 client (see `docs/SUBMISSION.md`).

## Source of truth

Tool hint annotations mirror `packages/public-api/mcp/tool-registry.ts` in [horizn-app](https://github.com/Horizn-Cloud/horizn-app). After MCP tool changes ship, regenerate this file from that repo or update `scripts/generate-submission.mjs` sets to match.

## Review reminders (not written into JSON)

- No custom ChatGPT UI — tools-only MCP; do not upload screenshots or CSP.
- Demo reviewer account must be password-only (no MFA).
- Save MCP dealership grants on app.hrizn.io before connecting ChatGPT.
- Verify domain challenge: `curl -s https://mcp.app.hrizn.io/.well-known/openai-apps-challenge`

## Final response

After regeneration, report tool count, test case counts, and whether Auth0 still needs the instance-specific `https://chatgpt.com/connector/oauth/{callback_id}` redirect.
