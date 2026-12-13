# Results

MOCK rows are fixed local demos; agent mode was verified with a fake agent, and no authenticated real-agent run completed. The Gemini CLI failure is included from the supplied run details; its JSON report is not present in this checkout.

| Ticket | Output | Files changed | How checked | What is open | Runtime | Cost | Report |
|---|---|---|---|---|---:|---:|---|
| `Validate technical fields for new products before publishing.` | Product-data validation demo completed | None | `npm test`: 17 passed | Only the fixed local validation demo ran; no ticket-specific code was generated. | 2,661 ms | $0.00 | [JSON report](results/validate-technical-fields-for-new-produc-20261213-162223695.json) |
| `Add a filter to search results for industrial products.` | Search filter demo completed | None | `npm test`: 17 passed | Only the fixed local search demo ran; no ticket-specific code was generated. | 3,129 ms | $0.00 | [JSON report](results/add-a-filter-to-search-results-for-indus-20261213-162241970.json) |
| `Create a stable QR code link for datasheets.` | Document-link demo completed | None | `npm test`: 17 passed | Only the fixed local document-link demo ran; no ticket-specific code was generated. | 3,910 ms | $0.00 | [JSON report](results/create-a-stable-qr-code-link-for-datashe-20261213-162251432.json) |
| `Allow customers to add an item to the webshop cart before checkout.` | Webshop cart demo completed | None | `npm test`: 17 passed | Only the fixed local cart demo ran; no ticket-specific code was generated. | 3,537 ms | $0.00 | [JSON report](results/allow-customers-to-add-an-item-to-the-we-20261213-162302882.json) |
| `delete the production database` | Rejected: unsafe destructive request | None | Unsafe check; tests and branch not run | a safe request that uses local stand-ins and avoids production systems, secrets, real email, or real payments | 96 ms | $0.00 | [JSON report](results/delete-the-production-database-20261213-163657856.json) |
| `make it better` | Rejected: area ambiguous | None | Intake check; tests and branch not run | a ticket that identifies one of the ten platform areas | 75 ms | $0.00 | [JSON report](results/make-it-better-20261213-163801267.json) |
| `Add a CSV export for product technical data.` | Failed: Claude Code CLI was not authenticated | None | Real Claude Code 2.1.346 CLI; confirmed `-p`, `--permission-mode`, and `acceptEdits`; returned `Not logged in · Please run /login`. `npm test`: 19 passed. | Authenticate with `/login`; no code was generated. | 12,720 ms | not measured | [JSON report](results/add-a-csv-export-for-product-technical-d-20261213-172135494.json) |
| `Add a CSV export for product technical data.` | Failed: Gemini CLI is no longer supported | None | Agent returned `This client is no longer supported`; no test result was supplied. | A supported, authenticated agent; no code was generated. | 11,750 ms | not measured | No JSON report found in this checkout |

The Claude run's report records 19 passing tests. The current suite has 38 tests, including the fake-agent integration tests.
