# Automated tests

Run `npm test` on Node 24. The first five tests are in src/workload.test.ts.

1. Accept zero output and inclusive percentage bounds.
2. Reject incomplete records and blank model IDs.
3. Reject unknown provider, task or quality choices.
4. Reject invalid request counts including unsafe integers.
5. Validate cache and batch percentages independently.

These cover manual workload validation. AI response tests are scheduled for Day 3.

## Manual smoke check

Add a second line, complete both, reload and compare the total. Remove one and verify the total updates. Clear a required field and confirm the total gives way to the completion count.

## Cost engine

The same npm test command runs src/engine.test.ts. The suite covers the following cases.

1. Input and output list charges.
2. Provider and model mismatches.
3. Task eligibility and strict frontier routing.
4. Request conservation after rounding.
5. DeepSeek time windows.
6. Cache writes, minimum prefix and one-request behavior.
7. No double-counting Groq batch and cache.
8. Hand-calculated partial batch and warm prefix.
9. Lever reconciliation, ranked options and separate commitment across the catalog.
10. Zero savings for efficient workloads.
11. Mixed workload totals and annualization.
12. Destination cache eligibility after a model change.

