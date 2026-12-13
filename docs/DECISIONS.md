# Decisions

- Use dependency-free Node.js 18+ CommonJS and Git; the built-in test runner avoids framework and install overhead.
- Select a non-empty `AGENT_CMD` first, auto-detect `claude` second, and fall back to MOCK if neither is available.
- Keep MOCK deterministic and offline, with ten fixed local actions and no network calls.
- Use local stand-ins for every PIM, CRM, ERP, login, payment, search-index, and document-store integration.
- Reject unsafe requests before vague, oversized, ambiguous, or unsupported requests. Limit tickets to 8,000 characters; agent tickets must contain at least four words.
- In MOCK mode, reject unclassified areas and actions outside the ten demos. With an agent, allow safe unseen tickets and pass an unclassified area when needed.
- Refuse to run when tracked files are dirty. Each accepted run starts a `factory/<slug>-<timestamp>` branch, writes its report before the factory commits, then returns to the original branch.
- Send the prompt through stdin so tickets do not depend on shell quoting. Treat ticket text as data and neutralize prompt delimiters.
- Retry the agent once only when tests fail; include the final test result and measured runtime in the report.
- Where the brief is silent, use in-memory sample data, leave rejected reports uncommitted, and do not build a UI or production adapters.
- Real Claude Code CLI flags were checked with version 2.1.346, but attempted runs stopped at authentication (`Not logged in`); real authenticated agent execution remains unverified.
