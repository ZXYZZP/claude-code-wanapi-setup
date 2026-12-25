#!/usr/bin/env node
/**
 * Minimal Anthropic /v1/messages smoke test against WanAPI (Node.js 20+, zero dependencies).
 */
const apiKey = process.env.ANTHROPIC_AUTH_TOKEN || process.env.WANAPI_API_KEY || "";
if (!apiKey) {
  console.error("Error: set ANTHROPIC_AUTH_TOKEN (or WANAPI_API_KEY) from the 'claude max' group.");
  process.exit(1);
}
const base = (process.env.ANTHROPIC_BASE_URL || "https://api.wanapi.ai").replace(/\/+$/, "");
const model = process.env.ANTHROPIC_MODEL || "claude-sonnet-5-6";

const res = await fetch(`${base}/v1/messages`, {
  method: "POST",
  headers: {
    "x-api-key": apiKey,
    "anthropic-version": "2023-06-01",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model,
    max_tokens: 128,
    messages: [{ role: "user", content: "Reply with OK and your model family in 5 words." }],
  }),
  signal: AbortSignal.timeout(60000),
});
if (!res.ok) {
  console.error(`HTTP ${res.status}: ${await res.text()}`);
  process.exit(1);
}
const reply = await res.json();
const text = (reply.content || [])
  .filter((b) => b && b.type === "text")
  .map((b) => b.text)
  .join("\n")
  .trim();
console.log(text);
