# Decisions

- Use dependency-free Node.js 18+ and Git; Node's built-in test runner avoids framework and install overhead.
- Use deterministic offline MOCK by default. Optional OpenAI or Anthropic planning receives only the detected area and fixed action identifier, never raw ticket text; provider output cannot modify code.
- Use one executable local stand-in for each of the brief's ten areas. Explicitly reject requests outside those examples rather than claiming generic implementation.
- Reject unsafe requests and requests requiring real/production systems before creating a branch. Vague or ambiguous tickets fail with a specific reason and a saved local result when the workspace is a Git repository.
- Create a uniquely named `factory/...` branch for each supported run; leave the branch checked out so sequential runs preserve prior result artifacts.
- Persist run reports in `results/`. Reports include measured elapsed runtime; mock cost is zero, while configured provider charges are not inferred.
- Validate tickets in this order: unsafe/destructive, vague, oversized, then ambiguous or unsupported.
- When `AGENT_CMD` is set, send the full prompt on stdin in a new branch; otherwise use MOCK, and report agent runs separately from fixed demos.
- Real CLI verification used Claude Code 2.1.346 and confirmed `-p`, `--permission-mode`, and `acceptEdits`; the run stopped before agent execution because the CLI returned `Not logged in · Please run /login`, so successful real-agent execution remains unverified.
- Use dependency-free Node.js 18+ and the built-in test runner to avoid install dependencies and keep execution portable.
- No UI was built because the brief asks for a software factory, not an application.
