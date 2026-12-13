# Local Software Factory

## Setup and run

Requires Node.js 18+ and Git.

```sh
npm install
npm run factory -- "Add an accessible banner to the product landing page"
```

Give one ticket as quoted plain text. The command classifies it, selects a supported local demo operation, creates a `factory/...` Git branch, runs the test suite, and saves a JSON report in `results/`. Run successive tickets from the currently checked-out factory branch so earlier local results remain present.

## Internals

`src/factory.js` checks for unsafe, vague, oversized, and unsupported requests; classifies against the ten brief areas; selects an allowlisted action; and runs the corresponding local stand-in in `src/demo.js`. It executes `node --test test/factory.test.js` before reporting completion. Rejected requests do not create an implementation branch and are reported with `could not complete because ...`.

The demo has one representative action per area: page banners, content publishing, product validation, search filters, consent-gated leads, role permissions, stable document links, stock lookup, cart quantities, and security headers. These are small executable local examples, not integrations or general-purpose implementations.

## Decisions and limits

See [docs/DECISIONS.md](docs/DECISIONS.md) and [RESULTS.md](RESULTS.md). Offline MOCK is the default and has no API key or token cost. Optional `LLM_PROVIDER=openai` or `LLM_PROVIDER=anthropic` with `API_KEY` requests a short plan only; it sends the area and allowlisted action, never the ticket text, and does not generate or execute code. `LLM_MODEL` can override the provider's default model. Provider use may incur account charges; this repository never calls one unless explicitly configured.

The factory supports only the listed actions, has no production adapters, and does not merge or commit its run branches. Ticket text is recorded in local results; do not put secrets or personal data in tickets.

## Limitations

This is an allowlisted local stand-in with ten fixed actions, not a general-purpose code generator or production integration. The next step would be to expand the reviewed action set and connect each action to repository-specific build and test commands; real-system adapters would require separate safety controls and explicit approval.
