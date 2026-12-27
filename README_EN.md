# langchain-test-models

[Español](README.md) · **English**

**Test several AI models on your own cases and see which one gets them right.** Built with TypeScript and LangChain.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![LangChain](https://img.shields.io/badge/LangChain-1C3C3C?logo=langchain&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20%2B-5FA04E?logo=nodedotjs&logoColor=white)

## What is it?

A command-line app to **compare AI models before choosing one**. It sends the same questions to several models, from different providers, and checks each answer against the one you expected.

It helps answer questions such as:

- Which **model** is right most often for my use case?
- How much does the **system prompt** (the instructions) matter?
- Does it **answer the same way** every time?
- How **long** does it take and how many **tokens** does it use?

```mermaid
flowchart LR
    M["Models<br/>(.env)"] --> C
    S["System prompts<br/>(JSON)"] --> C
    U["Cases and expected answer<br/>(JSON)"] --> C
    C["All<br/>combinations"] --> P["3 batches<br/>parallel calls"]
    P --> T["Comparison<br/>tables"]
```

Every combination of **model × system prompt × case** is run. With 2 models, 2 system prompts and 4 cases, one batch is 16 calls, and 3 batches are 48.

## What you get

One table per model. This output comes from a real run with a single batch (`BATCHES=1`):

```
▶ google/gemini-3.5-flash-lite
system_prompt  user_prompt                        expected  batch 1  hits  tokens/call (in+out)  avg ms/call
BASIC          Ana Gil. 8 years as a backend ...  FIT       REVIEW   0/1   33 (32+1)             895
BASIC          Marcos Rey. 3 years as a backe...  FIT       REVIEW   0/1   32 (31+1)             896
BASIC          Luis Vega. Recent Computer Sci...  REJECT    REVIEW   0/1   33 (32+1)             1919
BASIC          Leo Vidal.                         REVIEW    REJECT   0/1   21 (20+1)             1883
SPECIFIC       Ana Gil. 8 years as a backend ...  FIT       FIT      1/1   177 (176+1)           1558
SPECIFIC       Marcos Rey. 3 years as a backe...  FIT       FIT      1/1   176 (175+1)           1912
SPECIFIC       Luis Vega. Recent Computer Sci...  REJECT    REJECT   1/1   177 (176+1)           1836
SPECIFIC       Leo Vidal.                         REVIEW    REVIEW   1/1   165 (164+1)           1991
```

In that run, the same model went from **0 out of 4** hits with vague instructions (`BASIC`) to **4 out of 4** with precise ones (`SPECIFIC`). It is a single sample of four cases: it illustrates the tool and is not a conclusion about the model.

## What is LangChain and why use it here?

[LangChain](https://docs.langchain.com/oss/javascript/langchain/overview) is an open-source framework for building applications with language models. This project uses one specific part: its **common interface for [models](https://docs.langchain.com/oss/javascript/langchain/models)**.

Each provider has its own SDK, with its own way of sending messages and returning answers. LangChain unifies them:

|                   | Without LangChain             | With LangChain              |
| ----------------- | ----------------------------- | --------------------------- |
| Integrations      | One per provider              | The same code for all       |
| Switching models  | Rewrite the call              | Edit `MODELS` in `.env`     |
| Answer and tokens | A different shape in each SDK | `text` and `usage_metadata` |

```mermaid
flowchart TB
    A["Your code (src/ai.ts)"] -->|"initChatModel"| L["LangChain<br/>common interface"]
    L --> G["@langchain/google"] --> GA["Gemini API"]
    L --> Q["@langchain/groq"] --> QA["Groq API"]
    L --> C["@langchain/anthropic"] --> CA["Claude API"]
```

The whole call, in essence:

```ts
// 1. Create the model: only two strings change per provider
const chatModel = await initChatModel(model, { modelProvider: provider });

// 2. Send the messages: the same for all
const response = await chatModel.invoke([
    { role: "system", content: systemPrompt },
    { role: "human", content: userPrompt },
]);

// 3. Read the answer and the tokens: same fields
response.text;
response.usage_metadata;
```

The combinations, batches, comparison and tables are this project's own code, not LangChain's.

## Getting started

You need **Node.js 20 or later** and an API key for each provider you use.

```bash
git clone https://github.com/slaveofthecode/langchain-test-models.git
cd langchain-test-models
npm install
cp .env.example .env   # then add your API keys
npm run dev
```

In `.env`:

| Variable                                              | What it is                                    |
| ----------------------------------------------------- | --------------------------------------------- |
| `GOOGLE_API_KEY`, `GROQ_API_KEY`, `ANTHROPIC_API_KEY` | Keys for the providers you use                |
| `MODELS`                                              | Required. `provider:model`, separated by `\|` |
| `BATCHES`                                             | How many times the batch runs (default 3)     |

> Never commit `.env` or write real keys in `.env.example`.

## Reading the tables

| Column                  | Meaning                                                                    |
| ----------------------- | -------------------------------------------------------------------------- |
| `batch 1`, `batch 2`... | The answer in each repetition                                              |
| `hits`                  | Repetitions that match the expected answer, ignoring case, spaces and dots |
| `tokens/call (in+out)`  | Average per call: total (input + output)                                   |
| `avg ms/call`           | Average latency per call, in milliseconds                                  |
| `error 429 (*1)`        | The call failed. The full message is shown below the table                 |

The final **Total** block sums up calls, errors, hits, tokens and time.

If a call fails, the others carry on. The exception: if a model **does not respond within 30 seconds**, the execution stops and tells you which one.

## The included example

Candidate screening for a backend developer position. Each resume is classified as `fit`, `reject` or `review`.

| Candidate                            | Expected | What it tests                                 |
| ------------------------------------ | -------- | --------------------------------------------- |
| Ana Gil, 8 years with Python and AWS | `fit`    | Clear case                                    |
| Marcos Rey, 3 years with Python      | `fit`    | Right on the limit                            |
| Luis Vega, recent graduate           | `reject` | No experience                                 |
| Leo Vidal                            | `review` | No information: the model must not make it up |

| System prompt | What it does                                           |
| ------------- | ------------------------------------------------------ |
| `BASIC`       | Asks for one word, **without explaining the criteria** |
| `SPECIFIC`    | Defines each label and the doubtful cases              |

The expected answers follow the `SPECIFIC` rules, so `BASIC` may miss simply because it applies other criteria.

> The candidates are fictional. This is a test bench for models, not a tool for making decisions about real people.

## Use it for your own case

| I want to...                              | Where                       |
| ----------------------------------------- | --------------------------- |
| Change the instructions                   | `data/system_prompts.json`  |
| Change the questions and expected answers | `data/user_prompts.json`    |
| Change the models                         | `MODELS` in `.env`          |
| Change the maximum wait                   | `TIMEOUT_MS` in `src/ai.ts` |

```json
[{ "prompt": "Ana Gil. 8 years as a backend developer with Python and AWS.", "expected": "fit" }]
```

The JSON files are read at run time, with no compiling. The comparison is exact, so it works best with short answers such as labels. For another provider, install its LangChain package (for example, `@langchain/openai`) and add its API key.

## Project structure

```
data/
├── system_prompts.json  # Instructions for the models
└── user_prompts.json    # Cases and expected answers
src/
├── index.ts             # Combinations and batches
├── ai.ts                # Call to one model
├── utils.ts             # Answer format and tables
├── providers_models.ts  # Reads MODELS
├── system_prompts.ts    # Loads system_prompts.json
├── user_prompts.ts      # Loads user_prompts.json
├── data.ts              # Reads and checks the JSON files
└── types.ts             # Types
```

## Good to know

- Every call uses quota or money from your account.
- Calls in a batch are sent at once. On free tiers it is easy to get a `429` (rate limit).
- A model without a provider is assumed to be `anthropic`.
- Model names containing `:` (like some Ollama ones) are not supported in `MODELS` yet.
