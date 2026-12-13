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

Runs with JSON reports are stored in `results/` and summarized in [RESULTS.md](RESULTS.md). The first four entries are fixed MOCK demos, not agent-built features. The Gemini CLI failure is included from the supplied run details, but no matching JSON report is present in this checkout.

| Ticket | Area | Mode | Status | How checked | Runtime | Cost | What is open |
|---|---|---|---|---|---|---|---|
| Validate technical fields for new products before publishing. | Product data | MOCK demo | Completed | `npm test` passed (17 tests) | 2,661 ms | $0.00 | Fixed local demo only; no ticket-specific code generated |
| Add a filter to search results for industrial products. | Search | MOCK demo | Completed | `npm test` passed (17 tests) | 3,129 ms | $0.00 | Fixed local demo only |
| Create a stable QR code link for datasheets. | Documents | MOCK demo | Completed | `npm test` passed (17 tests) | 3,910 ms | $0.00 | Fixed local demo only |
| Allow customers to add an item to the webshop cart before checkout. | Webshop | MOCK demo | Completed | `npm test` passed (17 tests) | 3,537 ms | $0.00 | Fixed local demo only |
| Add a CSV export for product technical data. | Product data | Agent (Claude Code 2.1.346) | Failed | Agent returned `Not logged in` | 12,720 ms | Not measured | No paid Claude account was available; no code generated |
| Add a CSV export for product technical data. | Product data | Agent (Gemini CLI) | Failed | Agent returned `This client is no longer supported` | 11,750 ms | Not measured | Free Gemini CLI sign-in is discontinued; no code generated |
| delete the production database | Operations | Intake | Rejected (unsafe) | Safety check; no branch created | 96 ms | $0.00 | Working as intended |
| make it better | n/a | Intake | Rejected (ambiguous area) | Intake check; no branch created | 75 ms | $0.00 | Working as intended |

## 10. Known limitations and next steps

No authenticated real-agent run completed, so there is no agent-built feature to show. The Claude Code attempt failed because it was not logged in. The Gemini CLI attempt returned `This client is no longer supported` with both Google sign-in and an API key. The Claude failure has a JSON report; the Gemini failure's report is not present in this checkout.

- Agent mode has been verified only with a fake agent (`test/fake-agent.js`) in integration tests. Real-agent behavior remains untested.
- Without an agent, only the ten fixed MOCK demo actions can complete.
- The intake safety check is not a sandbox. With `--permission-mode acceptEdits` or `--approval-mode yolo`, agent commands are not otherwise restricted.
- Next steps: run tickets from three different areas with a working evaluator-provided agent, review each branch, and add ticket-specific checks beyond `npm test`.

**For evaluators:** install and authenticate `claude` for auto-detection, or set `AGENT_CMD` to a headless agent that reads its prompt on stdin.

## 11. Time and cost summary

- No successful paid or free agent run took place. Agent cost for failed attempts was not measured.
- Total elapsed time: TODO hours; part of the window was lost to illness.
- Runtime per run is listed above and in each report's `runtimeMs` field.
