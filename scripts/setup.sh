#!/usr/bin/env bash
# Usage:
#   source scripts/setup.sh          # sets Claude Code env vars in your current shell
#   bash scripts/setup.sh --print    # prints non-secret exports without prompting

WANAPI_ANTHROPIC_BASE="${WANAPI_ANTHROPIC_BASE_URL:-https://api.wanapi.ai}"
WANAPI_CLAUDE_MODEL="${WANAPI_CLAUDE_MODEL:-claude-sonnet-5-6}"
WANAPI_CLAUDE_FAST_MODEL="${WANAPI_CLAUDE_FAST_MODEL:-claude-sonnet-5-6}"

if [[ "${1:-}" == "--print" ]]; then
  cat <<EOF
export ANTHROPIC_BASE_URL="${WANAPI_ANTHROPIC_BASE}"
export ANTHROPIC_MODEL="${WANAPI_CLAUDE_MODEL}"
export ANTHROPIC_SMALL_FAST_MODEL="${WANAPI_CLAUDE_FAST_MODEL}"
# Then set ANTHROPIC_AUTH_TOKEN from a hidden prompt or secret manager:
# read -rs -p 'WanAPI key (claude max group): ' ANTHROPIC_AUTH_TOKEN && export ANTHROPIC_AUTH_TOKEN
EOF
  exit 0
fi

export ANTHROPIC_BASE_URL="${WANAPI_ANTHROPIC_BASE}"
export ANTHROPIC_MODEL="${WANAPI_CLAUDE_MODEL}"
export ANTHROPIC_SMALL_FAST_MODEL="${WANAPI_CLAUDE_FAST_MODEL}"

if [[ -z "${ANTHROPIC_AUTH_TOKEN:-}" ]]; then
  read -rs -p "WanAPI key (claude max group): " ANTHROPIC_AUTH_TOKEN
  echo ""
  export ANTHROPIC_AUTH_TOKEN
fi

echo "Configured Claude Code -> ${ANTHROPIC_BASE_URL} (model=${ANTHROPIC_MODEL})"
