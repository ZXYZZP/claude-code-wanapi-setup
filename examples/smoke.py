#!/usr/bin/env python3
"""Minimal Anthropic /v1/messages smoke test against WanAPI (Python 3 stdlib only)."""

from __future__ import annotations

import json
import os
import sys
from urllib.request import Request, urlopen


def main() -> None:
    api_key = os.getenv("ANTHROPIC_AUTH_TOKEN") or os.getenv("WANAPI_API_KEY") or ""
    if not api_key:
        sys.exit("Error: set ANTHROPIC_AUTH_TOKEN (or WANAPI_API_KEY) from the 'claude max' group.")
    base = (os.getenv("ANTHROPIC_BASE_URL") or "https://api.wanapi.ai").rstrip("/")
    model = os.getenv("ANTHROPIC_MODEL") or "claude-sonnet-5-6"

    payload = {
        "model": model,
        "max_tokens": 128,
        "messages": [{"role": "user", "content": "Reply with OK and your model family in 5 words."}],
    }
    req = Request(
        f"{base}/v1/messages",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "x-api-key": api_key,
            "anthropic-version": "2023-06-01",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    with urlopen(req, timeout=60) as resp:
        reply = json.loads(resp.read().decode("utf-8"))
    texts = [b.get("text", "") for b in reply.get("content", []) if isinstance(b, dict) and b.get("type") == "text"]
    print("\n".join(texts).strip())


if __name__ == "__main__":
    main()
