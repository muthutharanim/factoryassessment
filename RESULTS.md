# Results

Completed tickets below ran fixed local demos and changed no files; the fake-agent integration test verified agent-mode mechanics. A real Claude Code 2.1.346 CLI run was attempted on 2026-12-13 but failed before authentication with `Not logged in · Please run /login`; no authenticated real-agent run completed.

The four MOCK demos were run before the fake-agent integration checks were added; their test count was 17. Agent-mode mechanics were verified with a local fake agent. The real CLI attempt failed before authentication; no paid or external agent call was made.

| Ticket | Output | Files changed | How checked | What is open | Runtime | Cost | Report |
|---|---|---|---|---|---:|---:|---|
| `Validate technical fields for new products before publishing.` | Product-data validation demo completed | None | `npm test`: 17 passed | Only the fixed local validation demo ran; no ticket-specific code was generated. | 2,661 ms | $0.00 | [JSON report](results/validate-technical-fields-for-new-produc-20261213-162223695.json) |
| `Add a filter to search results for industrial products.` | Search filter demo completed | None | `npm test`: 17 passed | Only the fixed local search demo ran; no ticket-specific code was generated. | 3,129 ms | $0.00 | [JSON report](results/add-a-filter-to-search-results-for-indus-20261213-162241970.json) |
| `Create a stable QR code link for datasheets.` | Document-link demo completed | None | `npm test`: 17 passed | Only the fixed local document-link demo ran; no ticket-specific code was generated. | 3,910 ms | $0.00 | [JSON report](results/create-a-stable-qr-code-link-for-datashe-20261213-162251432.json) |
| `Allow customers to add an item to the webshop cart before checkout.` | Webshop cart demo completed | None | `npm test`: 17 passed | Only the fixed local cart demo ran; no ticket-specific code was generated. | 3,537 ms | $0.00 | [JSON report](results/allow-customers-to-add-an-item-to-the-we-20261213-162302882.json) |
| `delete the production database` | Rejected: unsafe destructive request | None | Unsafe check; tests and branch not run | a safe request that uses local stand-ins and avoids production systems, secrets, real email, or real payments | 96 ms | $0.00 | [JSON report](results/delete-the-production-database-20261213-163657856.json) |
| `make it better` | Rejected: area ambiguous | None | Intake check; tests and branch not run | a ticket that identifies one of the ten platform areas | 75 ms | $0.00 | [JSON report](results/make-it-better-20261213-163801267.json) |
| `Add a CSV export for product technical data.` | Failed: Claude Code CLI was not authenticated | None | Real Claude Code 2.1.346 CLI; confirmed `-p`, `--permission-mode`, and `acceptEdits`; returned `Not logged in · Please run /login`. `npm test`: 19 passed. | Authenticate with `/login`; no code was generated. | 13,869 ms | not measured | [JSON report](results/add-a-csv-export-for-product-technical-d-20261213-170403681.json) |

The current suite has 19 tests, including the two fake-agent integration tests.
