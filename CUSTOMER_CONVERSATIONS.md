# Customer conversations

**Incomplete.** No interviews have been conducted or supplied. The public reading below is secondary research only. Replace this preparation section with three genuine 150–300 word accounts before submitting.

## Public reading and questions to test

- [Manus on context engineering](https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus) describes how small changes early in the prompt can invalidate reuse. Ask the engineer to compare the repeated portion of a prompt with observed cache hits. TokenLedger currently estimates warm hits and could overstate savings on sparse traffic.
- [Anthropic’s research system](https://www.anthropic.com/research/multi-agent-research-system) reports much greater token consumption for multi-agent work than chat in its own system. Ask whether the team counts one customer action or every underlying model call. Do not extrapolate their ratio to another service.
- [OpenAI’s spending controller example](https://developers.openai.com/cookbook/articles/per_run_spending_controller_responses_api) draws a boundary around model-token charges. Ask which charges on the last invoice came from tools, storage or hosted services. A discrepancy can change whether someone trusts the result.

## Interview guide

Invite three people who personally pay for or manage an LLM API bill. Ask for 10–15 minutes and permission to publish anonymized quotes in a public repository. Do not request prompts, credentials or raw invoices.

1. What changed on your last bill? What did you check first?
2. Walk me through a typical request. How many calls happen before the customer sees an answer?
3. Which requests could wait overnight? What would make a model change unsafe?
4. Try the calculator with rounded numbers. Which result would you question first?
5. What would you need before sharing this estimate with a colleague?

For each account, record initials, role, company stage, approximate monthly spend, at least three exact quotations, the most surprising observation and the actual product change it motivated. Keep a suggestion distinct from a shipped change.
