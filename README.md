# langchain-test-models

**English** · [Español](README_SP.md)

**Test several AI models on your own cases and see which one gets them right.**

A command-line app, built with TypeScript and [LangChain](https://docs.langchain.com/oss/javascript/langchain/overview), to compare models from different providers before choosing one. It sends the same cases to every model, checks each answer against the expected one, and reports hits, tokens and latency.

LangChain provides a single interface for all providers, so switching models means editing one line in `.env`.

## How it works

```mermaid
flowchart LR
    M["Models<br/>(.env)"] --> C["All combinations"]
    S["System prompts<br/>(JSON)"] --> C
    U["Cases and expected answers<br/>(JSON)"] --> C
    C --> L["LangChain<br/>one interface"]
    L --> G["Gemini"]
    L --> Q["Groq"]
    L --> A["Claude"]
    G & Q & A --> T["Comparison tables"]
```

- Every **model × system prompt × case** combination is run.
- The calls in a batch run in parallel, and the batch is repeated 3 times to check consistency.
- A failed call shows its error and the rest carry on. If a model takes more than 30 seconds, the execution stops.

The included example screens resumes for a backend position (`fit`, `reject` or `review`). The candidates are fictional.

## Getting started

Requires **Node.js 20+** and an API key for each provider you use.

```bash
git clone https://github.com/slaveofthecode/langchain-test-models.git
cd langchain-test-models
npm install
cp .env.example .env   # then add your API keys
npm run dev
```

| Setting                                       | Where               |
| --------------------------------------------- | ------------------- |
| API keys                                      | `.env`              |
| Models, as `provider:model` separated by `\|` | `MODELS` in `.env`  |
| Number of batches (default 3)                 | `BATCHES` in `.env` |
| Prompts and expected answers                  | `data/*.json`       |

## Project structure

```
data/
├── system_prompts.json  # Instructions for the models
└── user_prompts.json    # Cases and expected answers
src/
├── index.ts             # Combinations and batches
├── ai.ts                # Call to one model
├── providers_models.ts  # Reads MODELS
├── system_prompts.ts    # Loads system_prompts.json
├── user_prompts.ts      # Loads user_prompts.json
├── utils.ts             # JSON reading, answer format and tables
└── types.ts             # Types
```

## Screenshots

### 1. Progress

![1. Progress](screenshot/1__running_batches.png)

Each line shows which batch is running. A batch starts when the previous one has finished.

### 2. Results per model

![2. Results per model](screenshot/2__table_results.png)

One table per model, with one row per system prompt and case:

- `expected` is the right answer, and `batch 1` to `batch 3` are the model's answers.
- `hits` is how many batches matched: `3/3` is always right. A failed call counts as a miss.
- `tokens/call` and `avg ms/call` are averages of the successful calls.
- `error (*1)` or `error 429 (*2)` is a failed call. The full message is below its table.

In this run both errors are free tier limits on requests per minute.

### 3. Totals

![3. Totals](screenshot/3__footer_total.png)

A summary of the whole run: here, 48 calls of which 37 answered and 11 failed, with 23 hits. The hits are counted over all 48 calls, so the failed ones lower the score.
