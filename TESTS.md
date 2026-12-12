# Automated tests

Run `npm test` on Node 24. All five tests are in src/workload.test.ts.

1. Accept zero output and inclusive percentage bounds.
2. Reject incomplete records and blank model IDs.
3. Reject unknown provider, task or quality choices.
4. Reject invalid request counts including unsafe integers.
5. Validate cache and batch percentages independently.

These cover manual workload validation. The cost engine and AI response tests are scheduled separately.

## Manual smoke check

Add a second line, complete both, reload and compare the total. Remove one and verify the total updates. Clear a required field and confirm the total gives way to the completion count.
