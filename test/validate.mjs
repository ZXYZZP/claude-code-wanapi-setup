import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function startMockAnthropic() {
  const seen = [];
  const server = http.createServer((req, res) => {
    assert.equal(req.method, "POST");
    assert.equal(req.url, "/v1/messages");
    assert.equal(req.headers["x-api-key"], "test-claude-max-key");
    assert.equal(req.headers["anthropic-version"], "2023-06-01");
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      const parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      seen.push(parsed);
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          id: "msg_test_1",
          type: "message",
          role: "assistant",
          model: parsed.model,
          content: [{ type: "text", text: `OK (${parsed.model})` }],
        }),
      );
    });
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, seen, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

test("setup.sh --print and smoke scripts (cURL, Python, Node) work against mock /v1/messages", async () => {
  const { stdout: printed } = await execFileAsync("bash", [path.join(ROOT, "scripts/setup.sh"), "--print"], {
    encoding: "utf8",
    env: { ...process.env, ANTHROPIC_BASE_URL: "https://old-provider.example" },
  });
  assert.match(printed, /export ANTHROPIC_BASE_URL="https:\/\/api\.wanapi\.ai"/);
  assert.match(printed, /export ANTHROPIC_MODEL="claude-sonnet-5-6"/);
  assert.doesNotMatch(printed, /https:\/\/api\.wanapi\.ai\/v1/);

  const mcpCfg = JSON.parse(readFileSync(path.join(ROOT, "mcp/claude-code-mcp.json"), "utf8"));
  assert.equal(mcpCfg.mcpServers.wanapis.env.WANAPIS_BASE_URL, "https://api.wanapi.ai/v1");
  assert.ok(mcpCfg.mcpServers.wanapis.args.includes("--package=@wanapis/mcp@0.3.1"));

  const { server, seen, baseUrl } = await startMockAnthropic();
  const env = {
    ...process.env,
    ANTHROPIC_BASE_URL: baseUrl,
    ANTHROPIC_AUTH_TOKEN: "test-claude-max-key",
    ANTHROPIC_MODEL: "claude-opus-5-6",
  };
  try {
    assert.equal(
      (await execFileAsync("bash", [path.join(ROOT, "examples/smoke.sh")], { env, encoding: "utf8" })).stdout.trim(),
      "OK (claude-opus-5-6)",
    );
    assert.equal(
      (await execFileAsync("python3", [path.join(ROOT, "examples/smoke.py")], { env, encoding: "utf8" })).stdout.trim(),
      "OK (claude-opus-5-6)",
    );
    assert.equal(
      (await execFileAsync("node", [path.join(ROOT, "examples/smoke.mjs")], { env, encoding: "utf8" })).stdout.trim(),
      "OK (claude-opus-5-6)",
    );
    assert.equal(seen.length, 3);
    assert.ok(seen.every((s) => s.model === "claude-opus-5-6"));
  } finally {
    server.close();
  }
});

test("README and scripts stay brand-pure and free of secrets or retired model IDs", () => {
  for (const rel of [
    "README.md",
    "scripts/setup.sh",
    "scripts/setup.ps1",
    "examples/smoke.sh",
    "examples/smoke.py",
    "examples/smoke.mjs",
    "mcp/claude-code-mcp.json",
  ]) {
    const text = readFileSync(path.join(ROOT, rel), "utf8");
    assert.doesNotMatch(text, /sk-[A-Za-z0-9]{16,}/);
    assert.doesNotMatch(text, /wanapis\.com|Alipay|CNY|RMB|claude-sonnet-4\.7|gpt-5\.5|500\+/);
  }
  const readme = readFileSync(path.join(ROOT, "README.md"), "utf8");
  assert.match(readme, /wanapi\.ai\/guides\/claude-code-custom-api/);
  assert.match(readme, /claude max/);
  assert.match(readme, /wanapi\.ai\/model\/claude-sonnet-5-6\/llms\.txt/);
});
