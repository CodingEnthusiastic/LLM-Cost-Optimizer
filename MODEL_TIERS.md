# Task-specific model suitability

Scores are conservative engineering judgments based on the linked provider descriptions, not measured accuracy. 3 means frontier candidate for this task, 2 general production candidate, 1 basic tasks with review, 0 excluded. Run an evaluation on representative data before switching. Provider labels are not directly comparable. For DeepSeek the two endpoint roles and supported thinking modes are weak evidence, so neither is treated as universally frontier.

| Model and evidence | Chat | Extraction | Summary | Code | RAG | Agent | Judgment |
|---|---|---|---|---|---|---|---|
| [gpt-6.3-astra](https://developers.openai.com/api/docs/models/) | 3 | 3 | 3 | 3 | 3 | 3 | Flagship reasoning and coding, strongest general candidate. |
| [gpt-6.2-sol](https://developers.openai.com/api/docs/models/) | 2 | 3 | 2 | 3 | 2 | 2 | Everyday coding and agents, allow structured tagging at the top tier. |
| [gpt-6-luna](https://developers.openai.com/api/docs/models/) | 1 | 2 | 1 | 1 | 1 | 1 | Focused high-volume tasks, keep complex reasoning experimental. |
| [Claude Fable 5.2](https://platform.claude.com/docs/en/about-claude/pricing) | 3 | 3 | 3 | 3 | 3 | 3 | Long-horizon reasoning, retain for multi-step work. |
| [Claude Opus 5.5](https://platform.claude.com/docs/en/about-claude/pricing) | 3 | 3 | 3 | 3 | 3 | 3 | Agentic coding and knowledge work support demanding workflows. |
| [Claude Sonnet 5.5](https://platform.claude.com/docs/en/about-claude/pricing) | 2 | 3 | 2 | 2 | 2 | 2 | Balanced generalist, reserve complex plans for stronger models. |
| [Claude Haiku 5.5](https://platform.claude.com/docs/en/about-claude/pricing) | 1 | 2 | 1 | 1 | 0 | 1 | High-volume extraction specialist, avoid evidence-heavy Q&A. |
| [gemini-4-carbon](https://ai.google.dev/gemini-api/docs/models) | 3 | 3 | 3 | 3 | 3 | 3 | Strongest Gemini reasoning and software engineering model. |
| [gemini-4-neon](https://ai.google.dev/gemini-api/docs/models) | 3 | 3 | 3 | 3 | 3 | 2 | Strong software and knowledge work, validate longer tool loops. |
| [gemini-4-hydrogen](https://ai.google.dev/gemini-api/docs/models) | 2 | 2 | 2 | 2 | 2 | 2 | Fast general reasoning, validate high-stakes tasks. |
| [mistral-large-4-0](https://docs.mistral.ai/models/mistral-large-4-0) | 2 | 3 | 2 | 3 | 2 | 3 | Agentic coding focus, less evidence for demanding general Q&A. |
| [mistral-small-2603](https://docs.mistral.ai/models/mistral-small-4-0-26-03) | 2 | 2 | 2 | 2 | 1 | 2 | Hybrid reasoning and coding, test grounded answers separately. |
| [ministral-3b-2512](https://docs.mistral.ai/models/ministral-3-3b-25-12) | 1 | 2 | 1 | 0 | 0 | 0 | Compact edge model, restrict to short text and labels. |
| [deepseek-v4-pro](https://api-docs.deepseek.com/quick_start/pricing) | 2 | 3 | 2 | 3 | 2 | 2 | Pro reasoning profile, keep extended planning subject to evaluation. |
| [deepseek-flash](https://api-docs.deepseek.com/quick_start/pricing) | 2 | 2 | 2 | 1 | 1 | 2 | Fast general tier, lower confidence in code and long plans. |
| [openai/gpt-oss-120b](https://openai.com/open-models/) | 2 | 3 | 2 | 3 | 2 | 2 | Large open reasoning model with tool support, test grounding. |
| [qwen/qwen3.8-27b](https://console.groq.com/docs/models) | 2 | 2 | 2 | 2 | 2 | 2 | Preview model, baseline only regardless of score. |
| [openai/gpt-oss-20b](https://openai.com/open-models/) | 1 | 2 | 1 | 1 | 1 | 1 | Small open reasoning option, use only for easy work. |

The three quality options require scores of 3, 2 and 1 respectively. Only a separate easy-traffic scenario can relax the middle threshold to 1. Frontier never relaxes. The [Groq production list](https://console.groq.com/docs/models) excludes Qwen preview from automatic recommendations.

