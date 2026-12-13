# Local Software Factory

## Setup and run

Requires Node.js 18+ and Git.

```sh
npm install
npm run factory -- "Add an accessible banner to the product landing page"
```

Give one ticket as quoted plain text. The command checks safety, classifies it, creates a `factory/...` Git branch, runs tests, and saves a JSON report in `results/`. Run successive tickets from the currently checked-out factory branch so earlier local results remain present.

## Internals

`src/factory.js` checks for unsafe, vague, oversized, and unsupported requests; classifies against the ten brief areas; and routes to the configured agent or local stand-in. It runs `npm test` and records changed files, tests, runtime, cost/tokens, and open items. Rejected requests do not create a branch and report `could not complete because X; needed: Y`.

## Agent mode

To let a headless coding agent handle tickets beyond the local demos, set `AGENT_CMD` to its executable and arguments, for example in PowerShell:

```powershell
$env:AGENT_CMD = 'claude --permission-mode acceptEdits -p'
npm run factory -- "Add a CSV export for product technical data."
```

The factory sends the full prompt through the agent's standard input, not a shell-quoted argument, then runs `npm test` and retries the agent once with failure output if tests fail. `claude -p` accepts a prompt from standard input. The exact permission flag depends on the installed Claude Code version; evaluators should run `claude --help` to confirm it. `--permission-mode acceptEdits` is the usual option for headless file edits. Claude Code is not installed in this workspace, so `claude --help` could not be checked locally; see the [CLI reference](https://code.claude.com/docs/en/cli-reference#cli-flags) and [permission modes](https://code.claude.com/docs/en/permission-modes#common-setups). Do not use `--dangerously-skip-permissions` outside an isolated container or VM.

Evaluators install and authenticate their own agent CLI; the factory stores no agent credentials. The ticket text is sent to the configured command, so do not include real customer data, emails, or credentials. All PIM, CRM, ERP, login, and payment integrations must remain labelled local stand-ins.

If `AGENT_CMD` is unset, the factory runs offline MOCK with one fixed demo action per area: page banners, content publishing, product validation, search filters, consent-gated leads, role permissions, stable document links, stock lookup, cart quantities, and security headers. The command states that no agent was used and identifies the demo-only operation. Unsupported actions are rejected instead of reported as implemented.

## Decisions and limits

See [docs/DECISIONS.md](docs/DECISIONS.md) and [RESULTS.md](RESULTS.md). Offline MOCK is the default. Optional `LLM_PROVIDER=openai` or `LLM_PROVIDER=anthropic` with `API_KEY` requests a short plan only; it sends the area and allowlisted action, never the ticket text, and does not generate or execute code. `LLM_MODEL` can override the provider's default model. Provider use may incur account charges; the factory never calls one unless explicitly configured.

The factory has no production adapters and does not merge or commit its run branches. Ticket text is recorded in local results; do not put secrets or personal data in tickets.

## Limitations

Without `AGENT_CMD`, this is an allowlisted local stand-in with ten fixed actions, not a general-purpose code generator. Agent output still needs human review, and all external systems remain local stand-ins. Next, add evaluator-specific project checks and sandboxed agent permissions; add real-system adapters only with explicit safety controls and approval.
