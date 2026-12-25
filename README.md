# Claude Code + WanAPI Setup (`claude-sonnet-5-6` / `claude-opus-5-6` + MCP)

One-minute setup scripts, `/v1/messages` smoke checks (**cURL**, **Python 3**, **Node.js 20+**), and `@wanapis/mcp@0.3.1` MCP configuration for running **Claude Code** on [WanAPI](https://wanapi.ai) (`https://api.wanapi.ai`).

- **Full Claude Code custom API guide**: [wanapi.ai/guides/claude-code-custom-api](https://wanapi.ai/guides/claude-code-custom-api)
- **Live USD pricing & prompt-caching rates**: [wanapi.ai/pricing](https://wanapi.ai/pricing) · [Live JSON feed](https://api.wanapi.ai/api/pricing)
- **Machine-readable model specs (`llms.txt`)**: [claude-sonnet-5-6/llms.txt](https://wanapi.ai/model/claude-sonnet-5-6/llms.txt) · [claude-opus-5-6/llms.txt](https://wanapi.ai/model/claude-opus-5-6/llms.txt)
- **Agent onboarding & MCP setup**: [wanapi.ai/agents](https://wanapi.ai/agents) · [`@wanapis/mcp@0.3.1`](https://github.com/ZXYZZP/wanapis-mcp)

## Before You Start: Select the `claude max` Key Group

On WanAPI, new API keys default to the `default` group. To call `claude-sonnet-5-6` or `claude-opus-5-6`, select the **`claude max`** group when creating your API key in the [WanAPI Console](https://console.wanapi.ai) (pay-as-you-go USD via Stripe). Both models support Anthropic prompt caching (`0.1x` cache-read multiplier in the live catalog).

| Model ID | Required Key Group | Endpoint | Model Spec (`llms.txt`) |
| --- | --- | --- | --- |
| `claude-sonnet-5-6` | `claude max` | `POST /v1/messages` | [claude-sonnet-5-6/llms.txt](https://wanapi.ai/model/claude-sonnet-5-6/llms.txt) |
| `claude-opus-5-6` | `claude max` | `POST /v1/messages` | [claude-opus-5-6/llms.txt](https://wanapi.ai/model/claude-opus-5-6/llms.txt) |

> Note: Set `ANTHROPIC_BASE_URL=https://api.wanapi.ai` **without** a trailing `/v1`. Claude Code and the Anthropic SDK automatically append `/v1/messages`.

## 1. Configure Claude Code

### macOS / Linux (Bash / Zsh)

Source the interactive helper (prompts for your key silently — never echoes it to terminal history):

```bash
source scripts/setup.sh
claude
```

Or print the non-secret exports without sourcing:

```bash
bash scripts/setup.sh --print
```

### Windows (PowerShell)

```powershell
. .\scripts\setup.ps1
claude
```

## 2. Verify `/v1/messages` with a Smoke Test

Export your key (from the `claude max` group) and run any of the zero-dependency checks:

```bash
read -rs -p 'WanAPI key (claude max group): ' ANTHROPIC_AUTH_TOKEN
export ANTHROPIC_AUTH_TOKEN

bash examples/smoke.sh
python3 examples/smoke.py
node examples/smoke.mjs
```

Set `ANTHROPIC_MODEL=claude-opus-5-6` to test Opus instead of the default `claude-sonnet-5-6`.

## 3. Add `@wanapis/mcp` to Claude Code (Video, Image, Cost Estimation & Zero-Login Onboarding)

Give Claude Code access to live models — including Muse Video 2, Seedance, Kling, GPT Image 2, Seedream, and MiniMax H3 — with pre-flight cost estimation (`wanapis_estimate_cost`):

```bash
claude mcp add wanapis -- npx -y --package=@wanapis/mcp@0.3.1 wanapis-mcp
```

Or copy the template in [`mcp/claude-code-mcp.json`](mcp/claude-code-mcp.json) and pass `WANAPI_API_KEY` from your environment or secret store (never commit API keys to JSON files).

## Troubleshooting

| Symptom | Likely Cause | Fix |
| --- | --- | --- |
| `404` on request | `ANTHROPIC_BASE_URL` ended with `/v1` | Set `ANTHROPIC_BASE_URL=https://api.wanapi.ai` |
| `403` model not allowed | API key created in `default` group | Create or switch key to the `claude max` group in [console.wanapi.ai](https://console.wanapi.ai) |
| `401` unauthorized | Missing or revoked key | Check `ANTHROPIC_AUTH_TOKEN` / `x-api-key` |
| `402` payment required | Low balance with `X-WanAPI-Payment: v0` | Top up via the returned Stripe checkout URL and retry once |

## Offline Validation Tests

```bash
node --test test/validate.mjs
```

## License

MIT

Disclosure: Maintained by the WanAPI team ([wanapi.ai](https://wanapi.ai)).
