#!/usr/bin/env bash
set -euo pipefail

BASE="${ANTHROPIC_BASE_URL:-https://api.wanapi.ai}"
BASE="${BASE%/}"
API_KEY="${ANTHROPIC_AUTH_TOKEN:-${WANAPI_API_KEY:-}}"
if [[ -z "$API_KEY" ]]; then
  echo "Error: set ANTHROPIC_AUTH_TOKEN (or WANAPI_API_KEY) from the 'claude max' group." >&2
  exit 1
fi

MODEL="${ANTHROPIC_MODEL:-claude-sonnet-5-6}"

PAYLOAD=$(jq -n --arg model "$MODEL" \
  '{model:$model,max_tokens:128,messages:[{role:"user",content:"Reply with OK and your model family in 5 words."}]}')

curl -fsS "${BASE}/v1/messages" \
  -H "x-api-key: ${API_KEY}" \
  -H "anthropic-version: 2023-06-01" \
  -H "Content-Type: application/json" \
  -d "$PAYLOAD" | jq -r '.content[] | select(.type == "text") | .text'
