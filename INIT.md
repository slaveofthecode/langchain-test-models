## 1. Install TypeScript

```bash
npm install -D typescript tsx @types/node
```

- `typescript`: checks types and compiles
- `tsx`: runs `.ts` files without compiling first
- `@types/node`: Node.js types

## 2. Configure TypeScript

`touch tsconfig.json`:

```json
{
    "compilerOptions": {
        "target": "es2022",
        "module": "nodenext",
        "types": ["node"],
        "strict": true,
        "rootDir": "src",
        "outDir": "dist",
        "skipLibCheck": true
    },
    "include": ["src"]
}
```

## 3. Add script in `package.json`

```json
"scripts": {
    "dev": "tsx src/index.ts",
    "typecheck":"tsc --noEmit",
    "build":"tsc",
    "start":"node dist/index.js",
    "check":"biome check .",
    "fix":"biome check --write ."
  },
```

## 4. Install and configure Biome

```bash
npm install -D -E @biomejs/biome@latest
```
`-E` pins the exact version, so everyone gets the same formatting.

`touch biome.json` in the project root (if it already exists, replace its content):

```json
{
    "$schema": "./node_modules/@biomejs/biome/configuration_schema.json",
    "files": {
        "includes": ["**", "!**/dist", "!**/node_modules"]
    },
    "formatter": {
        "enabled": true,
        "indentStyle": "space",
        "indentWidth": 4,
        "lineWidth": 120
    },
    "linter": {
        "enabled": true
    }
}
```

## 5. Install libraries

```bash
npm install dotenv
```

## 6. AI Providers libraries

```bash
npm install langchain @langchain/core @langchain/google-genai @langchain/google @langchain/anthropic @langchain/groq
```

## 7. Environment variables

`touch .env` in the project root (it is listed in `.gitignore`):

```bash
GOOGLE_API_KEY=your_key
ANTHROPIC_API_KEY=your_key
GROQ_API_KEY=your_key

# provider:model, separated by |
MODELS=google:gemini-3.5-flash-lite|groq:openai/gpt-oss-120b

# Optional: how many times the whole batch runs (default 3)
BATCHES=3
```

## 8. Run

```bash
npm run dev
```

## 9. Prompts as data

`data/system_prompts.json` and `data/user_prompts.json` hold the prompts. `src/data.ts` reads and checks them at run time, so editing them does not require compiling.

## 10. Output

`src/utils.ts` prints the results with `console.table`, one table per model, followed by the errors and the totals with `console.log`.
