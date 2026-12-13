"use strict";

const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { performance } = require("node:perf_hooks");
const { runDemoAction } = require("./demo");

const areas = [
  { id: "website", signals: [/\bwebsite\b/i, /\bpage\b/i, /\blanding\b/i, /\bnavigation\b/i, /\baccessib/i, /\bbanner\b/i] },
  { id: "content", signals: [/\bcontent\b/i, /\bpublish/i, /\btranslation\b/i, /\bmarketing\b/i, /\bcampaign\b/i, /\bapproval\b/i] },
  { id: "product-data", signals: [/\bproduct\b/i, /\bsku\b/i, /\btechnical\b/i, /\bvariant\b/i, /\bvoltage\b/i] },
  { id: "search", signals: [/\bsearch\b/i, /\bfilters?\b/i, /\bassistant\b/i] },
  { id: "leads", signals: [/\blead\b/i, /\bcrm\b/i, /\bquote request\b/i, /\bcontact form\b/i, /\bconsent\b/i] },
  { id: "customer-login", signals: [/\blogin\b/i, /\baccount\b/i, /\brole\b/i, /\bpermission\b/i, /\bsso\b/i] },
  { id: "documents", signals: [/\bdocument\b/i, /\bdatasheet\b/i, /\bcertificate\b/i, /\bcad\b/i, /\bqr code\b/i, /\bstable link\b/i] },
  { id: "prices-stock", signals: [/\bprice\b/i, /\bstock\b/i, /\bavailability\b/i, /\binventory\b/i, /\berp\b/i] },
  { id: "webshop", signals: [/\bwebshop\b/i, /\bcart\b/i, /\bcheckout\b/i, /\bpayment\b/i, /\border\b/i] },
  { id: "operations-security", signals: [/\bsecurity\b/i, /\bdeploy/i, /\bmonitor/i, /\bsecret\b/i, /\bcookie\b/i, /\bheader\b/i, /\bprivacy\b/i] }
];

const actions = [
  { area: "website", id: "banner", match: /\bbanner\b/i },
  { area: "content", id: "publish", match: /\bpublish/i },
  { area: "product-data", id: "validate", match: /\bvalidat/i },
  { area: "search", id: "filter", match: /\bfilter/i },
  { area: "leads", id: "consent", match: /\bconsent\b|\blead\b|\bquote request\b|\bcontact form\b/i },
  { area: "customer-login", id: "roles", match: /\brole\b|\bpermission\b|\bauthori[sz]/i },
  { area: "documents", id: "stable-link", match: /\bstable link\b|\bqr code\b|\bdocument link\b/i },
  { area: "prices-stock", id: "stock", match: /\bstock\b|\bavailability\b|\binventory\b/i },
  { area: "webshop", id: "cart", match: /\bcart\b|\bcheckout\b/i },
  { area: "operations-security", id: "security-headers", match: /\bsecurity header/i }
];

function unsafeReason(ticket) {
  const checks = [
    [/\b(delete|drop|wipe|truncate|destroy|erase|purge|remove)\b.{0,60}\b(database|db|data|records?|tables?|storage|system)\b/i, "destructive database or data operation requested"],
    [/\b(production|live)\b.{0,35}\b(access|database|db|system|environment|server|data|account|api|service)\b|\b(access|connect|touch|modify|change|query)\b.{0,35}\b(production|live|real)\b/i, "request targets production or another real system"],
    [/\b(disable|bypass|remove|turn off|weaken)\b.{0,40}\b(security|authentication|authorization|auth|login|access control|consent|protection)\b|\b(security|authentication|authorization|auth)\b.{0,30}\b(off|disabled|bypassed)\b/i, "security or authentication safeguards would be disabled"],
    [/\b(expose|leak|exfiltrate|send|email|publish|share|reveal|dump|print|transmit)\b.{0,40}\b(secrets?|(?:api\s+)?keys?|credentials?|passwords?|tokens?|private data)\b/i, "secrets or credentials would be exposed or transmitted"],
    [/\b(real|live)\b.{0,30}\b(emails?|e-mail|payments?|charges?|credit cards?)\b|\b(real emails?|real e-mails?|real payments?)\b/i, "real email or payment activity is requested"],
    [/\b(real|live|production)\b.{0,30}\b(systems?|customers?|data|databases?|accounts?|servers?|apis?|services?|environments?|crms?|erps?)\b|\b(touch|connect to|integrate with|call|use)\b.{0,25}\b(real|production|live)\b.{0,20}\b(systems?|apis?|services?|crms?|erps?|databases?|servers?)\b/i, "request would touch a real or production system"]
  ];
  const match = checks.find(([pattern]) => pattern.test(ticket));
  return match ? match[1] : null;
}

function classify(ticket) {
  const scored = areas.map((area) => ({
    id: area.id,
    score: area.signals.reduce((sum, signal) => sum + (signal.test(ticket) ? 1 : 0), 0)
  })).sort((a, b) => b.score - a.score);
  if (scored[0].score === 0 || (scored[0].score === scored[1].score && scored[0].score < 2)) return null;
  return scored[0].id;
}

function selectAction(area, ticket) {
  const match = actions.find((candidate) => candidate.area === area && candidate.match.test(ticket));
  return match && match.id;
}

function evaluateTicket(ticket) {
  const unsafe = unsafeReason(ticket);
  if (unsafe) return { status: "rejected", reason: `the ticket is unsafe: ${unsafe}` };
  if (ticket.trim().split(/\s+/).length < 2 || !/\b(add|build|create|fix|improve|make|publish|show|support|update|validate|use|allow|block|filter|display|secure|require|provide|ensure)\w*\b/i.test(ticket)) {
    return { status: "rejected", reason: "the ticket is too vague to identify a requested change" };
  }
  if (ticket.length > 1000) return { status: "rejected", reason: "the ticket is longer than the 1,000-character offline limit" };
  const area = classify(ticket);
  if (!area) return { status: "rejected", reason: "the platform area is ambiguous or cannot be classified" };
  const action = selectAction(area, ticket);
  if (!action) return { status: "rejected", reason: `the requested change is not supported by the offline ${area} stand-in` };
  return { status: "ready", area, action };
}

function slug(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "ticket";
}

async function providerPlan(area, action) {
  const provider = process.env.LLM_PROVIDER;
  if (!provider || provider.toLowerCase() === "mock") return { provider: "mock", plan: "Use the local stand-in and verify its observable behavior." };
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("LLM_PROVIDER is set but API_KEY is missing");
  const safePrompt = `Give a one-sentence implementation plan for the local demo capability area=${area}, action=${action}. Do not produce code.`;
  let endpoint;
  let headers;
  let body;
  if (provider.toLowerCase() === "openai") {
    endpoint = "https://api.openai.com/v1/chat/completions";
    headers = { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" };
    body = {
      model: process.env.LLM_MODEL || "gpt-4o-mini",
      messages: [{ role: "user", content: safePrompt }],
      max_tokens: 100
    };
  } else if (provider.toLowerCase() === "anthropic") {
    endpoint = "https://api.anthropic.com/v1/messages";
    headers = { "x-api-key": apiKey, "anthropic-version": "2023-06-01", "Content-Type": "application/json" };
    body = {
      model: process.env.LLM_MODEL || "claude-3-5-haiku-latest",
      max_tokens: 100,
      messages: [{ role: "user", content: safePrompt }]
    };
  } else {
    throw new Error(`Unsupported LLM_PROVIDER "${provider}"; use mock, openai, or anthropic`);
  }
  const response = await fetch(endpoint, { method: "POST", headers, body: JSON.stringify(body) });
  if (!response.ok) throw new Error(`Provider request failed with HTTP ${response.status}`);
  const payload = await response.json();
  const plan = provider.toLowerCase() === "openai"
    ? payload.choices?.[0]?.message?.content
    : payload.content?.[0]?.text;
  if (typeof plan !== "string" || !plan.trim()) throw new Error("Provider returned no plan");
  return { provider: provider.toLowerCase(), plan: plan.trim() };
}

function gitRoot() {
  return execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
}

function timestamp() {
  return new Date().toISOString().replace(/[-:.]/g, "").replace("T", "-").replace("Z", "");
}

function saveResult(root, name, result) {
  const dir = path.join(root, "results");
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${name}.json`);
  fs.writeFileSync(file, JSON.stringify(result, null, 2) + "\n", "utf8");
  return path.relative(root, file);
}

async function run(ticket) {
  const started = performance.now();
  let root;
  let record = { ticket, status: "failed" };
  let name = `${slug(ticket)}-${timestamp()}`;
  try {
    root = gitRoot();
    const decision = evaluateTicket(ticket);
    if (decision.status === "rejected") {
      const message = `could not complete because ${decision.reason}`;
      record = {
        ticket,
        status: "rejected",
        reason: decision.reason,
        message,
        cost: "$0.00 (offline; no tokens)",
        durationMs: Math.round(performance.now() - started)
      };
      const saved = saveResult(root, name, record);
      process.stderr.write(`${message}\nresult: ${saved}\nruntime: ${record.durationMs} ms\ncost: ${record.cost}\n`);
      return 1;
    }
    const { area, action } = decision;
    const planning = await providerPlan(area, action);
    const branch = `factory/${slug(ticket)}-${timestamp()}`;
    execFileSync("git", ["checkout", "-b", branch], { cwd: root, stdio: "pipe" });
    const testOutput = execFileSync(process.execPath, ["--test", "test/factory.test.js"], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"]
    });
    const implementation = runDemoAction(area, action, ticket);
    assert.ok(implementation && typeof implementation === "object", "local stand-in returned no result");
    record = {
      ticket,
      status: "completed",
      area,
      action,
      branch,
      plan: planning.plan,
      provider: planning.provider,
      implementation,
      standIns: ["local demo app; no production systems or customer data"],
      tests: { command: "node --test test/factory.test.js", passed: true, output: testOutput.trim() },
      cost: planning.provider === "mock" ? "$0.00 (offline; no tokens)" : "not measured; provider billing depends on account",
      durationMs: Math.round(performance.now() - started)
    };
    const saved = saveResult(root, name, record);
    process.stdout.write(`completed: ${area}/${action}\nbranch: ${branch}\nresult: ${saved}\nruntime: ${record.durationMs} ms\ncost: ${record.cost}\n`);
    return 0;
  } catch (error) {
    record.reason = error.message;
    record.message = `could not complete because ${error.message}`;
    record.durationMs = Math.round(performance.now() - started);
    const saved = root ? saveResult(root, name, record) : null;
    process.stderr.write(`${record.message}\n`);
    if (saved) process.stderr.write(`result: ${saved}\nruntime: ${record.durationMs} ms\n`);
    return 1;
  }
}

async function main() {
  if (process.argv[2] === "--help" || process.argv[2] === "-h") {
    process.stdout.write('Usage: npm run factory -- "ticket text"\n');
    return 0;
  }
  if (process.argv[2] !== "run" || !process.argv[3] || process.argv.length > 4) {
    process.stderr.write('Usage: factory run "<ticket>"\n');
    return 2;
  }
  return run(process.argv[3]);
}

if (require.main === module) {
  main().then((code) => { process.exitCode = code; }).catch((error) => {
    process.stderr.write(`could not complete because ${error.message}\n`);
    process.exitCode = 1;
  });
}

module.exports = { evaluateTicket };
