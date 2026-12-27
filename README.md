# langchain-test-models

**Español** · [English](README_EN.md)

**Prueba varios modelos de IA con tus propios casos y mira cuál acierta más.** Hecho con TypeScript y LangChain.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![LangChain](https://img.shields.io/badge/LangChain-1C3C3C?logo=langchain&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20%2B-5FA04E?logo=nodedotjs&logoColor=white)

## ¿De qué va?

Es una app de consola para **comparar modelos de IA antes de elegir uno**. Envía las mismas preguntas a varios modelos, de distintos proveedores, y compara cada respuesta con la que esperabas.

Responde a preguntas como:

- ¿Qué **modelo** acierta más en mi caso de uso?
- ¿Cuánto influye el **system prompt** (las instrucciones)?
- ¿Responde **siempre igual** si repito la pregunta?
- ¿Cuánto **tarda** y cuántos **tokens** consume?

```mermaid
flowchart LR
    M["Modelos<br/>(.env)"] --> C
    S["System prompts<br/>(JSON)"] --> C
    U["Casos y respuesta esperada<br/>(JSON)"] --> C
    C["Todas las<br/>combinaciones"] --> P["3 lotes<br/>llamadas en paralelo"]
    P --> T["Tablas<br/>comparativas"]
```

Se ejecuta cada combinación de **modelo × system prompt × caso**. Con 2 modelos, 2 system prompts y 4 casos, un lote son 16 llamadas, y con 3 lotes, 48.

## Qué se obtiene

Una tabla por modelo. Esta salida es de una ejecución real con un solo lote (`BATCHES=1`):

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

En esa ejecución, el mismo modelo pasó de **0 de 4** aciertos con instrucciones vagas (`BASIC`) a **4 de 4** con instrucciones precisas (`SPECIFIC`). Es una sola muestra de cuatro casos: sirve para ilustrar la herramienta, no para sacar conclusiones sobre el modelo.

## ¿Qué es LangChain y por qué se usa aquí?

[LangChain](https://docs.langchain.com/oss/javascript/langchain/overview) es un framework de código abierto para crear aplicaciones con modelos de lenguaje. Aquí se usa una parte concreta: su **interfaz común para [modelos](https://docs.langchain.com/oss/javascript/langchain/models)**.

Cada proveedor tiene su propio SDK, con su forma de enviar mensajes y devolver respuestas. LangChain los unifica:

|                    | Sin LangChain                | Con LangChain              |
| ------------------ | ---------------------------- | -------------------------- |
| Integraciones      | Una por proveedor            | El mismo código para todos |
| Cambiar de modelo  | Reescribir la llamada        | Editar `MODELS` en `.env`  |
| Respuesta y tokens | Formato distinto en cada SDK | `text` y `usage_metadata`  |

```mermaid
flowchart TB
    A["Tu código (src/ai.ts)"] -->|"initChatModel"| L["LangChain<br/>interfaz común"]
    L --> G["@langchain/google"] --> GA["Gemini API"]
    L --> Q["@langchain/groq"] --> QA["Groq API"]
    L --> C["@langchain/anthropic"] --> CA["Claude API"]
```

La llamada completa, en esencia:

```ts
// 1. Crear el modelo: solo cambian dos textos según el proveedor
const chatModel = await initChatModel(model, { modelProvider: provider });

// 2. Enviar los mensajes: igual para todos
const response = await chatModel.invoke([
    { role: "system", content: systemPrompt },
    { role: "human", content: userPrompt },
]);

// 3. Leer la respuesta y los tokens: mismos campos
response.text;
response.usage_metadata;
```

Las combinaciones, los lotes, la comparación y las tablas son código de este proyecto, no de LangChain.

## Cómo usarlo

Necesitas **Node.js 20 o superior** y una API key de cada proveedor que vayas a usar.

```bash
git clone https://github.com/slaveofthecode/langchain-test-models.git
cd langchain-test-models
npm install
cp .env.example .env   # y pon tus API keys
npm run dev
```

En `.env`:

| Variable                                              | Qué es                                              |
| ----------------------------------------------------- | --------------------------------------------------- |
| `GOOGLE_API_KEY`, `GROQ_API_KEY`, `ANTHROPIC_API_KEY` | Las keys de los proveedores que uses                |
| `MODELS`                                              | Obligatoria. `proveedor:modelo`, separados por `\|` |
| `BATCHES`                                             | Veces que se repite el lote (por defecto, 3)        |

> Nunca subas `.env` ni escribas keys reales en `.env.example`.

## Cómo leer las tablas

| Columna                 | Significado                                                                           |
| ----------------------- | ------------------------------------------------------------------------------------- |
| `batch 1`, `batch 2`... | La respuesta en cada repetición                                                       |
| `hits`                  | Repeticiones que coinciden con lo esperado, sin contar mayúsculas, espacios ni puntos |
| `tokens/call (in+out)`  | Promedio por llamada: total (entrada + salida)                                        |
| `avg ms/call`           | Latencia promedio por llamada, en milisegundos                                        |
| `error 429 (*1)`        | La llamada falló. El mensaje completo aparece bajo la tabla                           |

Al final, el bloque **Total** resume llamadas, errores, aciertos, tokens y tiempo.

Si una llamada falla, las demás continúan. La excepción: si un modelo **no responde en 30 segundos**, la ejecución se detiene y se indica cuál fue.

## El ejemplo incluido

Preselección de candidatos para un puesto de desarrollador backend. Cada CV se clasifica como `fit` (apto), `reject` (descartar) o `review` (revisar). Los prompts y la salida están en inglés.

| Candidato                        | Esperado | Qué prueba                               |
| -------------------------------- | -------- | ---------------------------------------- |
| Ana Gil, 8 años con Python y AWS | `fit`    | Caso claro                               |
| Marcos Rey, 3 años con Python    | `fit`    | Justo en el límite                       |
| Luis Vega, recién graduado       | `reject` | Sin experiencia                          |
| Leo Vidal                        | `review` | Sin datos: el modelo no debe inventarlos |

| System prompt | Qué hace                                         |
| ------------- | ------------------------------------------------ |
| `BASIC`       | Pide una palabra, **sin explicar los criterios** |
| `SPECIFIC`    | Define cada etiqueta y los casos dudosos         |

Los resultados esperados siguen las reglas de `SPECIFIC`, así que `BASIC` puede fallar solo por usar otro criterio.

> Los candidatos son ficticios. Es un banco de pruebas de modelos, no una herramienta para decidir sobre personas reales.

## Úsalo para tu propio caso

| Quiero...                             | Dónde                       |
| ------------------------------------- | --------------------------- |
| Cambiar las instrucciones             | `data/system_prompts.json`  |
| Cambiar las preguntas y lo que espero | `data/user_prompts.json`    |
| Cambiar los modelos                   | `MODELS` en `.env`          |
| Cambiar el tiempo máximo              | `TIMEOUT_MS` en `src/ai.ts` |

```json
[{ "prompt": "Ana Gil. 8 years as a backend developer with Python and AWS.", "expected": "fit" }]
```

Los JSON se leen al ejecutar, sin compilar. La comparación es exacta, así que funciona mejor con respuestas cortas, como etiquetas. Para otro proveedor, instala su paquete de LangChain (por ejemplo, `@langchain/openai`) y añade su API key.

## Estructura

```
data/
├── system_prompts.json  # Instrucciones para los modelos
└── user_prompts.json    # Casos y respuestas esperadas
src/
├── index.ts             # Combinaciones y lotes
├── ai.ts                # Llamada a un modelo
├── utils.ts             # Formato de respuesta y tablas
├── providers_models.ts  # Lee MODELS
├── system_prompts.ts    # Carga system_prompts.json
├── user_prompts.ts      # Carga user_prompts.json
├── data.ts              # Lee y valida los JSON
└── types.ts             # Tipos
```

## A tener en cuenta

- Cada llamada consume cuota o dinero de tu cuenta.
- Las llamadas de un lote salen a la vez. En capas gratuitas es fácil recibir un `429` (límite de peticiones).
- Un modelo sin proveedor se asume `anthropic`.
- Los nombres de modelo con `:` (como algunos de Ollama) todavía no se admiten en `MODELS`.
