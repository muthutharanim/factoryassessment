# Local Software Factory

## 1. What this is

This is a plain Node.js command-line factory: give it a plain-text ticket, and it returns a tested branch and report or a clear explanation of why it could not proceed. It has no user interface. The ten areas are Website & pages, Content, Product data, Search & AI assistant, Leads & CRM, Customer login, Documents, Prices & stock, Webshop, and Operations & security.

## 2. Requirements

Requires Node.js 18+ (the `package.json` engine requirement) and Git. An optional headless `claude` CLI or another agent that reads its prompt from stdin can implement unseen tickets. This project has no dependencies or devDependencies.

## 3. Setup on another machine

```sh
git clone <repository-url>
cd <repository-directory>
npm test
```

No install or API key is needed for tests or offline MOCK mode.

## 4. Run a ticket

```sh
npm run factory -- "Add a filter to search results for industrial products."
```

Agent selection is: non-empty `AGENT_CMD`, then `claude` detected on `PATH`, then MOCK. Set `FACTORY_DISABLE_CLAUDE_AUTODETECT=1` to force MOCK. MOCK supports only ten fixed demo actions; other tickets are rejected with a reason. Real unseen tickets need an agent.

PowerShell with an explicit, quoted executable path:

```powershell
$env:AGENT_CMD = '"C:\Tools\Claude Code\claude.exe" -p --permission-mode acceptEdits --output-format json'
npm run factory -- "Add a CSV export for product technical data."
```

Bash:

```sh
export AGENT_CMD='claude -p --permission-mode acceptEdits --output-format json'
npm run factory -- "Add a CSV export for product technical data."
```

The agent prompt is sent on stdin. The command creates a new `factory/<slug>-<timestamp>` branch, lets the agent edit code and tests, then runs `npm test`. If the tests fail, it retries once with the last 4,000 characters of failure output. The factory saves a result, commits the branch, and returns to the branch that was checked out when the run started. Rejected tickets get an explanation and what is needed, create no branch, and leave the report uncommitted.

Claude Code 2.1.346 was checked with `claude --help`; `-p`, `--permission-mode`, `acceptEdits`, and `--output-format json` are supported. Evaluators provide and authenticate their own agent CLI; the factory stores no credentials.

## 5. What happens inside

```text
start: record current branch; require tracked files to be clean
  -> intake: length, safety, and ticket detail checks
  -> classify area (or "unclassified" for an agent)
  -> reject with reason + needed, or create factory/<slug>-<timestamp>
  -> AGENT_CMD / auto-detected claude: implement code + tests
     MOCK: run tests and select one fixed demo action
  -> npm test (agent only: retry once on failure, then retest)
  -> save results/<ticket>-<timestamp>.json
  -> git add -A and commit on factory branch
  -> checkout the original branch
```

The safety check runs before vague-ticket and area checks. The tracked-tree guard prevents runs from mixing with existing edits. The agent must not commit; commits are made by the factory.

## 6. The result file

Each JSON report contains `ticket`, `status`, `area`, `action`, `branch`, `filesChanged`, `testsRun`, `testResult`, `testAttempts`, `runtimeMs`, `tokens`, `cost`, `open`, `mode`, and `agentCommand`. Depending on the run it can also contain `implementation`, `demoOnly`, `agent` (`used`, `attempts`, `exitCode`, `error`), `reason`, `needed`, `message`, or `gitError`. Each `testAttempts` item records `command`, `passed`, `count`, `error`, and `output`.

Runtime is measured elapsed time. MOCK reports `$0.00` and zero tokens. Agent JSON output may provide `total_cost_usd` and token usage; otherwise both are `not measured`.

## 7. Safety rules

Tickets over 8,000 characters, destructive database/table/data requests, production access, disabled security or authentication, exposure of secrets/credentials, real email/payment activity, and requests to touch real systems are rejected. In agent mode, empty tickets and tickets under four words are also rejected; safe ambiguous or unseen tickets can be sent to the agent as `unclassified`. MOCK keeps strict action and area checks. Ticket text is treated as untrusted data; ticket delimiters are neutralized in the agent prompt.

PIM, CRM, ERP, login, payment, search-index, and document-store integrations are local stand-ins only:

- Website & pages: banner data object, not rendered markup.
- Content: a local publishing status and locale.
- PIM: sample-product field validation and local product data.
- Search index: filtering the in-memory product list.
- CRM: consent-gated local lead record.
- Login: allowlisted local role/permission checks.
- Document store: encoded `local://` document links.
- ERP: fixed local stock and quantity checks.
- Payment: a local cart only; no payment is processed.
- Operations & security: a restrictive header data object.

MOCK makes no network calls. Do not put real customer data, email addresses, credentials, or secrets in a ticket.

## 8. Key decisions and assumptions

- Plain CommonJS Node.js with no dependencies; the built-in test runner avoids framework/install overhead.
- `AGENT_CMD` takes precedence over auto-detected Claude; MOCK is the offline fallback.
- Unsafe requests are checked before vague, oversized, and ambiguous/unsupported requests; the limit is 8,000 characters.
- Agent tickets need at least four words. MOCK also requires a recognized area and one of its fixed actions.
- Each accepted run starts from the current branch, uses a clean tracked worktree, and gets its own factory branch. The factory commits; the agent does not.
- Agents receive ticket text on stdin. One retry is allowed only after a failed test run.
- Where the brief is silent, demos use in-memory sample data, rejected reports stay uncommitted, and there are no production adapters or UI.

See [docs/DECISIONS.md](docs/DECISIONS.md) for the decision log.

## 9. Own tickets

Fill the TODOs after running these tickets with the evaluator's agent access. No run results are inferred here.

| Ticket | Area | Branch | Status | Files changed | How checked | Runtime | Cost | What is open |
|---|---|---|---|---|---|---|---|---|
| Add an accessible banner to the product landing page. | Website & pages | TODO | TODO | TODO | TODO | TODO | TODO | TODO |
| Publish a French content update for the sales campaign. | Content | TODO | TODO | TODO | TODO | TODO | TODO | TODO |
| Validate technical fields for new products before publishing. | Product data | TODO | TODO | TODO | TODO | TODO | TODO | TODO |
| Add a filter to search results for industrial products. | Search & AI assistant | TODO | TODO | TODO | TODO | TODO | TODO | TODO |
| Create a stable QR code link for datasheets. | Documents | TODO | TODO | TODO | TODO | TODO | TODO | TODO |
| Allow customers to add an item to the webshop cart before checkout. | Webshop | TODO | TODO | TODO | TODO | TODO | TODO | TODO |

## 10. Known limitations and next steps

Without an available agent, only the ten fixed MOCK actions can complete; all other tickets are rejected. Agent mode has only been verified with a fake agent in tests. A real authenticated Claude Code run has not completed, so real-agent behavior remains untested. Next steps are to run the own tickets with evaluator-provided agent access, review every branch, and add project-specific checks as needed.

## 11. Time and cost summary

Total elapsed time: TODO. Total agent cost/tokens: TODO. Fill these from the actual run reports; no aggregate is estimated here.
