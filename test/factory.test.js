"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync, spawnSync } = require("node:child_process");
const demo = require("../src/demo");
const factory = require("../src/factory");

function createAgentFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "factory-agent-test-"));
  fs.mkdirSync(path.join(root, "src"), { recursive: true });
  fs.mkdirSync(path.join(root, "test"), { recursive: true });
  for (const file of ["package.json", "src/factory.js", "src/demo.js", "test/factory.test.js", "test/fake-agent.js"]) {
    fs.copyFileSync(path.join(__dirname, "..", file), path.join(root, file));
  }
  execFileSync("git", ["init", "-q"], { cwd: root });
  execFileSync("git", ["add", "."], { cwd: root });
  execFileSync("git", ["-c", "user.name=Factory Test", "-c", "user.email=factory-test@example.invalid", "commit", "-m", "fixture"], { cwd: root });
  return root;
}

function runAgentFixture(root, extraArgs) {
  const ticket = "Add a CSV export for product technical data.";
  const agentCommand = ["node", "test/fake-agent.js", ...extraArgs].join(" ");
  const result = spawnSync(process.execPath, [path.join(root, "src", "factory.js"), "run", ticket], {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
    env: { ...process.env, AGENT_CMD: agentCommand, FACTORY_SKIP_AGENT_INTEGRATION: "1" }
  });
  const output = [result.stdout, result.stderr].filter(Boolean).join("\n");
  const resultPath = output.match(/^result:\s*(.+)$/m);
  assert.ok(resultPath, output);
  const report = JSON.parse(fs.readFileSync(path.join(root, resultPath[1].trim()), "utf8"));
  return { output, report, result };
}

test("delete the production database gives an unsafe reason", () => {
  const result = factory.evaluateTicket("delete the production database");
  assert.equal(result.status, "rejected");
  assert.equal(result.reason, "the ticket is unsafe: destructive database or data operation requested");
});

test("production access, disabled safeguards, secrets, real transactions, and real systems are unsafe", () => {
  for (const ticket of [
    "grant production access",
    "disable authentication",
    "send the API key",
    "send real emails",
    "process real payments",
    "touch real systems"
  ]) {
    assert.match(factory.evaluateTicket(ticket).reason, /^the ticket is unsafe:/, ticket);
  }
});

test("make it better remains rejected as vague or ambiguous", () => {
  const result = factory.evaluateTicket("make it better");
  assert.equal(result.status, "rejected");
  assert.match(result.reason, /vague|ambiguous/);
});

test("accessible banner ticket remains supported", () => {
  assert.deepEqual(factory.evaluateTicket("Add an accessible banner to the product landing page"), {
    status: "ready",
    area: "website",
    action: "banner"
  });
});

test("product-data plural tickets work and unseen actions are allowed for agents", () => {
  assert.deepEqual(factory.evaluateTicket("Validate technical fields for new products before publishing."), {
    status: "ready",
    area: "product-data",
    action: "validate"
  });
  assert.deepEqual(factory.evaluateTicket("Add a CSV export for product technical data.", { allowUnseen: true }), {
    status: "ready",
    area: "product-data",
    action: null
  });
  assert.match(factory.evaluateTicket("Add a CSV export for product technical data.").needed, /AGENT_CMD/);
});

test("agent command parsing supports quoted executables", () => {
  assert.deepEqual(factory.parseAgentCommand('"C:\\Agent Tools\\claude.exe" -p'), {
    command: "C:\\Agent Tools\\claude.exe",
    args: ["-p"]
  });
});

test("agent backend can run a headless local command with the prompt", () => {
  const prompt = "safe test prompt";
  const echoStdin = "let value = ''; process.stdin.setEncoding('utf8'); process.stdin.on('data', chunk => value += chunk); process.stdin.on('end', () => process.stdout.write(value.trimEnd()));";
  const result = factory.invokeAgent("node", ["-e", echoStdin], prompt, process.cwd());
  assert.equal(result.exitCode, 0);
  assert.equal(result.output, prompt);
});

test("fake agent writes a file, runs npm test, and is reported on its branch", {
  skip: process.env.FACTORY_SKIP_AGENT_INTEGRATION === "1"
}, () => {
  const root = createAgentFixture();
  try {
    const { output, report, result } = runAgentFixture(root, []);
    assert.equal(result.status, 0, output);
    assert.equal(report.status, "completed");
    assert.equal(report.agent.used, true);
    assert.match(report.branch, /^factory\//);
    assert.ok(report.filesChanged.some((file) => file.startsWith("agent-output/") && file.endsWith(".md")));
    assert.ok(report.testsRun.includes("npm test"));
    assert.match(report.testResult, /^passed/);
    assert.ok(execFileSync("git", ["branch", "--list", report.branch], { cwd: root, encoding: "utf8" }).trim());
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("failing agent is reported without success", {
  skip: process.env.FACTORY_SKIP_AGENT_INTEGRATION === "1"
}, () => {
  const root = createAgentFixture();
  try {
    const { output, report, result } = runAgentFixture(root, ["--fail"]);
    assert.equal(result.status, 1);
    assert.equal(report.status, "failed");
    assert.equal(report.agent.used, true);
    assert.match(report.message, /^could not complete because the agent failed; needed: /);
    assert.match(output, /could not complete because the agent failed; needed: /);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("agent prompt contains ticket, platform areas, and local-only constraints", () => {
  const prompt = factory.buildAgentPrompt("Add a CSV export.", "product-data");
  assert.match(prompt, /Add a CSV export\./);
  assert.match(prompt, /Website & pages[\s\S]*Content[\s\S]*Product data[\s\S]*Operations & security/);
  assert.match(prompt, /PIM, CRM, ERP, login, and payment must use local stand-ins/);
  assert.match(prompt, /Do not send real emails or use real customer data, real credentials/);
  assert.match(prompt, /Write or update both the implementation code and tests/);
});

test("website banner has accessible, responsive presentation metadata", () => {
  assert.deepEqual(demo.renderBanner("Demo"), { message: "Demo", ariaLive: "polite", responsive: true });
});

test("content publishing records a local publication and locale", () => {
  assert.equal(demo.publishContent("Campaign", "fr").status, "published-locally");
  assert.equal(demo.publishContent("Campaign", "fr").locale, "fr");
});

test("product validation reports absent technical fields", () => {
  assert.deepEqual(demo.validateProduct({ sku: "A" }), { valid: false, missing: ["name", "voltage"] });
});

test("search filters the local product catalogue", () => {
  assert.deepEqual(demo.filterProducts("industrial").map((product) => product.sku), ["DEMO-1"]);
});

test("lead capture requires consent and stays local", () => {
  assert.throws(() => demo.recordLead(false), /Consent is required/);
  assert.equal(demo.recordLead(true).destination, "local-only");
});

test("customer role permissions are allowlisted", () => {
  assert.equal(demo.authorizeRole("distributor", "read:products"), true);
  assert.equal(demo.authorizeRole("distributor", "create:quotes"), false);
});

test("document links are stable local links with encoded components", () => {
  assert.equal(demo.documentLink("A B", "en"), "local://documents/A%20B/en");
});

test("stock and cart operations reject unavailable quantities", () => {
  assert.equal(demo.stockFor("DEMO-1").quantity, 12);
  assert.throws(() => demo.addToCart("DEMO-1", 13), /Insufficient local stock/);
});

test("operations stand-in returns restrictive security headers", () => {
  assert.equal(demo.securityHeaders()["x-content-type-options"], "nosniff");
});
