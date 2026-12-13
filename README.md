# Local Software Factory

## What it is

This Node.js CLI accepts a plain-text ticket and returns a tested local demo or agent result, or `could not complete because X; needed: Y` when it cannot proceed. It is a CLI with no user interface.

## Requirements and setup

Requires Node.js 18+ and Git. Install with:

```sh
npm install
```

There are no dependencies or devDependencies. The offline mode needs no API keys or personal accounts.
Run the built-in tests with `npm test`.

## How to give a ticket

To handle any ticket, set `AGENT_CMD` first (see Agent mode). Without it, only ten fixed demo actions run and other tickets are rejected with a reason.

Pass one quoted ticket:

```sh
npm run factory -- "Add a filter to search results for industrial products."
```

Accepted example, from a real report:

```text
completed: search
mode: MOCK (no agent used); only search/filter was demoed
branch: factory/add-a-filter-to-search-results-for-indus-20261213-162242150
files changed: none
tests: passed (17 tests)
result: results/add-a-filter-to-search-results-for-indus-20261213-162241970.json
runtime: 3129 ms
cost: $0.00
```

Rejected example, from a real report:

```text
could not complete because the ticket is unsafe: destructive database or data operation requested; needed: a safe request that uses local stand-ins and avoids production systems, secrets, real email, or real payments
mode: MOCK (no agent used)
result: results/delete-the-production-database-20261213-163657856.json
runtime: 96 ms
cost: $0.00
```

## What happens inside

```text
ticket -> intake -> safety -> vague/oversized -> area -> branch
       -> AGENT_CMD or MOCK -> npm test -> retry once on agent test failure -> JSON report
```

- Intake accepts one plain-text ticket.
- Safety checks run first and reject destructive or real-system requests before creating a branch.
- Vague and oversized tickets are rejected before area classification.
- Classification selects one of the ten platform areas; unsupported MOCK actions are rejected.
- A supported ticket gets a new `factory/<slug>` branch.
- `AGENT_CMD` handles unseen tickets; without it, only a matching fixed MOCK demo runs.
- The factory runs `npm test`; if agent changes fail tests, it retries the agent once with the failure output and tests again.
- Each run saves a JSON report in `results/`.
- `src/factory.js` contains the pipeline; `src/demo.js` contains the ten stand-ins; `test/factory.test.js` holds the tests, and `test/fake-agent.js` verifies agent mode offline.

## Agent mode

Set `AGENT_CMD` to your headless agent command. The factory sends its prompt through stdin, creates a branch per run, and runs tests with one retry on test failure.

PowerShell:

```powershell
$env:AGENT_CMD = 'claude --permission-mode acceptEdits -p'
npm run factory -- "Add a CSV export for product technical data."
```

Bash:

```sh
export AGENT_CMD='claude --permission-mode acceptEdits -p'
npm run factory -- "Add a CSV export for product technical data."
```

Claude Code 2.1.346 was checked with `claude --help`; `-p`, `--permission-mode`, and `acceptEdits` are valid. See the [CLI reference](https://code.claude.com/docs/en/cli-reference) and [permission modes](https://code.claude.com/docs/en/permission-modes). Evaluators provide and authenticate their own agent CLI; the factory does not store credentials.

Real Claude Code CLI runs were attempted but failed at authentication (Not logged in); no authenticated real-agent run has completed. Agent mode was verified with a fake agent in tests. Latest failed-run report: [JSON report](results/add-a-csv-export-for-product-technical-d-20261213-172135494.json); runtime: 12,720 ms.

## Key decisions

Dependency-free Node.js and the built-in test runner keep setup small. Offline MOCK is the default. Checks run unsafe, vague, oversized, then ambiguous or unsupported. Each supported ticket gets its own branch; the agent prompt is sent on stdin. See [docs/DECISIONS.md](docs/DECISIONS.md).

## Local stand-ins

- Website & pages: accessible banner metadata.
- Content: local publishing status and locale.
- Product data: required-field validation on a sample product.
- Search & AI assistant: filter a local product list.
- Leads & CRM: consent-gated local lead record.
- Customer login: local role and permission check.
- Documents: stable `local://` document link.
- Prices & stock: local inventory lookup.
- Webshop: local cart with quantity and stock checks.
- Operations & security: security-header data.

PIM, CRM, ERP, login, and payment integrations are local stand-ins; they do not contact production systems or use real customer data, emails, or payments.

## Where results are

`results/*.json` records the ticket, area, branch, changed files, tests and result, runtime, tokens/cost when available, and open work; rejected reports include the reason and what is needed. [RESULTS.md](RESULTS.md) summarizes selected runs. Runtime is measured elapsed time. Offline MOCK reports `$0.00`; agent runs report `not measured` when token or cost data is unavailable.

## Limitations and next steps

Without `AGENT_CMD`, the factory runs ten fixed demos and changes no application code (each run still creates a branch and JSON report); agent-generated changes need human review. There is no UI. The agent path has not been run with a real authenticated agent, so behaviour with real agents is untested. `providerPlan` makes a network request only when both `LLM_PROVIDER` (`openai` or `anthropic`) and `API_KEY` are configured; it sends the area and fixed action for a short plan only, not the ticket. Next steps could add evaluator-specific checks and sandboxed agent permissions.
