# langchain-test-models

[English](README.md) · **Español**

**Prueba varios modelos de IA con tus propios casos y mira cuál acierta más.**

App de consola, hecha con TypeScript y [LangChain](https://docs.langchain.com/oss/javascript/langchain/overview), para comparar modelos de distintos proveedores antes de elegir uno. Envía los mismos casos a cada modelo, compara cada respuesta con la esperada y muestra aciertos, tokens y latencia.

LangChain aporta una interfaz única para todos los proveedores, así que cambiar de modelo es editar una línea en `.env`.

## Cómo funciona

```mermaid
flowchart LR
    M["Modelos<br/>(.env)"] --> C["Todas las combinaciones"]
    S["System prompts<br/>(JSON)"] --> C
    U["Casos y respuestas esperadas<br/>(JSON)"] --> C
    C --> L["LangChain<br/>una sola interfaz"]
    L --> G["Gemini"]
    L --> Q["Groq"]
    L --> A["Claude"]
    G & Q & A --> T["Tablas comparativas"]
```

- Se ejecuta cada combinación de **modelo × system prompt × caso**.
- Las llamadas de un lote salen en paralelo, y el lote se repite 3 veces para ver si las respuestas se mantienen.
- Si una llamada falla, muestra su error y las demás continúan. Si un modelo tarda más de 30 segundos, la ejecución se detiene.

El ejemplo incluido clasifica currículos para un puesto backend (`fit`, `reject` o `review`). Los candidatos son ficticios.

## Cómo usarlo

Necesitas **Node.js 20+** y una API key de cada proveedor que uses.

```bash
git clone https://github.com/slaveofthecode/langchain-test-models.git
cd langchain-test-models
npm install
cp .env.example .env   # y pon tus API keys
npm run dev
```

| Ajuste                                              | Dónde               |
| --------------------------------------------------- | ------------------- |
| API keys                                            | `.env`              |
| Modelos, como `proveedor:modelo` separados por `\|` | `MODELS` en `.env`  |
| Número de lotes (por defecto, 3)                    | `BATCHES` en `.env` |
| Prompts y respuestas esperadas                      | `data/*.json`       |

## Estructura

```
data/
├── system_prompts.json  # Instrucciones para los modelos
└── user_prompts.json    # Casos y respuestas esperadas
src/
├── index.ts             # Combinaciones y lotes
├── ai.ts                # Llamada a un modelo
├── providers_models.ts  # Lee MODELS
├── system_prompts.ts    # Carga system_prompts.json
├── user_prompts.ts      # Carga user_prompts.json
├── utils.ts             # Lectura de JSON, formato y tablas
└── types.ts             # Tipos
```
