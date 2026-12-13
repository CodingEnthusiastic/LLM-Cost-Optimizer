# Text inference rates

USD per million billable tokens, checked 2026-12-13. Standard paid tier, excluding tools, storage, taxes and residency premiums. Scope limited to 100,000 input and 8,192 output tokens per request. Prices are estimates for unchanged token counts across tokenizers. A dash means no discount modeled. Cold requests pay base input unless a write rate is specified.

## OpenAI

- gpt-6.3-astra: input $8 / output $40 per 1M tokens — cache write $10 / read $0.4, batch 50% off — https://developers.openai.com/api/docs/pricing/ — checked 2026-12-13
- gpt-6.2-sol: input $2 / output $10 per 1M tokens — cache write $2.5 / read $0.1, batch 50% off — https://developers.openai.com/api/docs/pricing/ — checked 2026-12-13
- gpt-6-luna: input $0.1 / output $0.5 per 1M tokens — cache write $0.125 / read $0.01, batch 50% off — https://developers.openai.com/api/docs/pricing/ — checked 2026-12-13

## Anthropic

- Claude Fable 5.2: input $8 / output $40 per 1M tokens — cache write $10 / read $0.2, batch 50% off — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-13
- Claude Opus 5.5: input $4 / output $20 per 1M tokens — cache write $5 / read $0.2, batch 50% off — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-13
- Claude Sonnet 5.5: input $2 / output $10 per 1M tokens — cache write $2.5 / read $0.1, batch 50% off — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-13
- Claude Haiku 5.5: input $0.1 / output $0.5 per 1M tokens — cache write $0.125 / read $0.01, batch 50% off — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-13

## Google

- gemini-4-carbon: input $4 / output $20 per 1M tokens — cache write $4 / read $0.2, batch 50% off — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-13
- gemini-4-neon: input $3 / output $15 per 1M tokens — cache write $3 / read $0.15, batch 50% off — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-13
- gemini-4-hydrogen: input $1.5 / output $7.5 per 1M tokens — cache write $1.5 / read $0.075, batch 50% off — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-13

## Mistral

- mistral-large-4-0: input $0.7 / output $2.1 per 1M tokens — cache write $0.7 / read $0.07, batch 50% off — https://docs.mistral.ai/models/mistral-large-4-0 — checked 2026-12-13
- mistral-small-2603: input $0.15 / output $0.6 per 1M tokens — cache write $0.15 / read –, batch 50% off — https://docs.mistral.ai/models/mistral-small-4-0-26-03 — checked 2026-12-13
- ministral-3b-2512: input $0.1 / output $0.1 per 1M tokens — cache write $0.1 / read –, batch 50% off — https://docs.mistral.ai/models/ministral-3-3b-25-12 — checked 2026-12-13

## DeepSeek

- deepseek-v4-pro: input $1.32 / output $3.96 per 1M tokens — cache write $1.32 / read $0.044, batch – — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-13
- deepseek-flash: input $0.3 / output $1.2 per 1M tokens — cache write $0.3 / read $0.006, batch – — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-13

## Groq

- openai/gpt-oss-120b: input $0.33 / output $0.71 per 1M tokens — cache write $0.33 / read $0.165, batch 50% off — https://console.groq.com/docs/models — checked 2026-12-13
- qwen/qwen3.8-27b: input $0.8 / output $4 per 1M tokens — cache write $0.8 / read –, batch – — https://console.groq.com/docs/models — checked 2026-12-13
- openai/gpt-oss-20b: input $0.17 / output $0.36 per 1M tokens — cache write $0.17 / read $0.085, batch 50% off — https://console.groq.com/docs/models — checked 2026-12-13

## Interpretation

- OpenAI uses 30-minute writes and Anthropic uses five-minute writes. Google uses implicit cache hits. We model one cold write and subsequent warm hits for an eligible shared prefix. Actual reuse depends on provider minima, retention and traffic timing.
- [Mistral batch](https://docs.mistral.ai/capabilities/batch) applies to deferred requests. Large 4 uses the versioned model card above. No cached rate assumed for Small or Ministral.
- [Groq cache](https://console.groq.com/docs/prompt-caching) and [batch](https://console.groq.com/docs/batch) are mutually exclusive. Qwen is preview and available for baseline estimates only.
- [DeepSeek](https://api-docs.deepseek.com/quick_start/pricing) lists two unique endpoints. Flash aliases share one model. Above rates are peak (01–04 and 06–10 UTC weekdays excluding Chinese holidays). Off-peak Pro costs $0.66 / $1.98 with $0.022 reads and Flash costs $0.15 / $0.60 with $0.003 reads. Split mixed schedules into separate lines. Use peak for comparisons unless off-peak is selected.
- The 20% committed capacity scenario is a fictional Meterline assumption from the brief.


### Cache thresholds

Checked 2026-12-13. [OpenAI](https://developers.openai.com/api/docs/guides/prompt-caching/) uses 1,024 tokens, [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) 512 for these models and [Gemini 4](https://ai.google.dev/gemini-api/docs/caching) 4,096. For Groq, Mistral and [DeepSeek](https://api-docs.deepseek.com/guides/kv_cache) the estimator applies a 1,024-token planning cutoff as a product assumption. No additional fees for explicit cache storage are modeled.

