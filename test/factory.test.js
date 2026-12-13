"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const demo = require("../src/demo");
const factory = require("../src/factory");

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
  const result = factory.invokeAgent(process.execPath, ["-e", "process.stdout.write(process.argv[1])", prompt], process.cwd());
  assert.equal(result.exitCode, 0);
  assert.equal(result.output, prompt);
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
