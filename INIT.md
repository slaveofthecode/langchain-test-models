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
npm dotenv
```

## 6. AI Providers libraries

```bash
npm install langchain @langchain/core @langchain/google-genai @langchain/google @langchain/anthropic @langchain/groq
```
