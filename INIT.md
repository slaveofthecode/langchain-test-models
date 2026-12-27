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
    "dev": "tsx src/index.ts"
}
```

Also set `"type": "module"`. Checks are run with `npx`:

```bash
npx tsc --noEmit     # types
npx biome check .    # lint and format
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
npm install langchain @langchain/core @langchain/google @langchain/anthropic @langchain/groq
```

## 7. Environment variables

```bash
cp .env.example .env
```

`.env` is listed in `.gitignore`. `.env.example` is committed, so it must only hold placeholders.

## 8. Run

```bash
npm run dev
```

## 9. Prompts as data

`data/system_prompts.json` and `data/user_prompts.json` hold the prompts. `readList` and `readText` in `src/utils.ts` read and check them at run time, so editing them does not require compiling.

## 10. Output

`src/utils.ts` prints the results with `console.table`, one table per model, followed by the errors and the totals with `console.log`.

## 11. Timeout

Each call waits at most 30 seconds (`TIMEOUT_MS` in `src/ai.ts`). After that the execution stops with a message naming the model.
