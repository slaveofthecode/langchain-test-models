# langchain-test-models

Banco de pruebas para comparar modelos de IA de distintos proveedores con los mismos datos, usando [LangChain](https://docs.langchain.com/) y TypeScript.

## Objetivo

Responder, con datos, a estas preguntas:

- ¿Qué **modelo** acierta más en mi caso de uso?
- ¿Cuánto influye el **system prompt**?
- ¿Cuánto tarda y cuántos tokens consume cada uno?

Para ello, la app ejecuta todas las combinaciones de **modelo × system prompt × user prompt**, compara cada respuesta con un resultado esperado y muestra una tabla. El lote completo se repite 3 veces, para ver si cada modelo responde siempre igual.

El ejemplo actual es la **preselección de candidatos** para un puesto de desarrollador backend: cada CV se clasifica como `fit` (apto), `reject` (descartar) o `review` (revisar). Los prompts, los datos y la salida de la app están en inglés. La idea es que sirva para cualquier otro caso cambiando los prompts.

> Los candidatos son ficticios. Es un banco de pruebas de modelos, no una herramienta para decidir sobre personas reales.

## Cómo funciona

```mermaid
flowchart LR
    M["Modelos<br/>(.env)"] --> C
    S["System prompts<br/>BASIC, SPECIFIC"] --> C
    U["User prompts<br/>+ resultado esperado"] --> C
    C["Todas las<br/>combinaciones"] --> P["3 lotes, cada uno<br/>en paralelo (LangChain)"]
    P --> R["Resultados"]
    R --> T["Tabla comparativa"]
```

Con 3 modelos, 2 system prompts y 4 candidatos, cada lote tiene 3 × 2 × 4 = **24 llamadas**, y con 3 lotes son **72**. Los lotes se ejecutan uno detrás de otro.

Cada llamada es independiente: si una falla, su fila muestra el error y las demás continúan.

La excepción es un modelo que no responde en 30 segundos: la ejecución se detiene, sin tablas, y un mensaje indica qué modelo fue. El tiempo se cambia en `TIMEOUT_MS` (`src/ai.ts`).

## Por qué LangChain

Cada proveedor de IA tiene su propio SDK, con su forma de crear el cliente, enviar los mensajes y devolver la respuesta. Comparar tres proveedores sin una capa común supone escribir y mantener tres integraciones.

[LangChain](https://docs.langchain.com/oss/javascript/langchain/models) ofrece **una sola interfaz para todos**. En este proyecto se usa para eso:

```mermaid
flowchart TB
    A["runOne (src/ai.ts)<br/>el mismo código para todos"]
    A -->|"initChatModel(modelo, proveedor)"| L["LangChain<br/>interfaz común"]
    L --> G["@langchain/google"]
    L --> Q["@langchain/groq"]
    L --> C["@langchain/anthropic"]
    G --> GA["API de Gemini"]
    Q --> QA["API de Groq"]
    C --> CA["API de Claude"]
    GA & QA & CA --> R["Respuesta con la misma forma<br/>text y usage_metadata"]
```

El núcleo de la llamada es este:

```ts
// 1. Crear el modelo: solo cambian dos textos según el proveedor
const chatModel = await initChatModel(model, { modelProvider: provider });

// 2. Enviar los mensajes: igual para todos
const response = await chatModel.invoke([
    { role: "system", content: systemPrompt },
    { role: "human", content: userPrompt },
]);

// 3. Leer el resultado: los mismos campos para todos
response.text; // la respuesta
response.usage_metadata; // tokens de entrada y salida
```

Gracias a esto, **añadir un modelo es editar `MODELS`**, sin tocar el código.

LangChain resuelve la conexión con los modelos. Los lotes, la comparación con el resultado esperado y las tablas son código de este proyecto. Algunos datos siguen cambiando según el proveedor, como el formato de los errores.

## Requisitos

- Node.js (probado con la versión 26)
- Una API key de cada proveedor que quieras usar

## Instalación

```bash
npm install
```

Crea un archivo `.env` en la raíz del proyecto:

```bash
# Solo las keys de los proveedores que uses
GOOGLE_API_KEY=tu_key
ANTHROPIC_API_KEY=tu_key
GROQ_API_KEY=tu_key

# Opcional: veces que se repite el lote (por defecto, 3)
BATCHES=3

# Modelos a comparar, con formato proveedor:modelo y separados por |
MODELS=google:gemini-3.5-flash-lite|groq:openai/gpt-oss-120b|anthropic:claude-haiku-5-5
```

El archivo `.env` está en `.gitignore`. No lo subas al repositorio.

## Uso

```bash
npm run dev
```

Se muestra una tabla por modelo, con su nombre encima. Ejemplo ilustrativo (recortado):

```
▶ groq/openai/gpt-oss-120b
system_prompt  user_prompt                        expected  batch 1   batch 2   batch 3         hits  tokens/call (in+out)  avg ms/call
BASIC          Marcos Rey. 3 years as a backe...  FIT       FIT       REVIEW    FIT             2/3   196 (108+88)          490
SPECIFIC       Leo Vidal.                         REVIEW    REVIEW    REVIEW    error 429 (*1)  2/3   298 (245+53)          400
(*1) 429: Rate limit reached for model ...
```

Al final, el bloque **Total** resume todos los modelos y lotes.

### Cómo leer las tablas

- **batch 1, 2, 3:** la respuesta del modelo en cada lote.
- **hits:** cuántos lotes coinciden con lo esperado, sin contar mayúsculas, espacios ni puntos.
- **tokens/call (in+out):** promedio **por llamada**, no la suma de los lotes. Total, y entre paréntesis entrada y salida.
- **avg ms/call:** latencia promedio **por llamada**, en milisegundos.
- Los promedios solo cuentan las llamadas sin error.
- **error 429 (\*1):** la llamada falló. El mensaje completo aparece debajo de la tabla. Si el proveedor no da un código, se muestra solo `error`.
- En **Total**, los tokens sí son la suma de todas las llamadas.

## Los ejemplos

### System prompts

| Versión    | Qué hace                                                                            |
| ---------- | ----------------------------------------------------------------------------------- |
| `BASIC`    | Pide clasificar el CV en una palabra, **sin explicar los criterios**                |
| `SPECIFIC` | Define cuándo es `fit`, `reject` o `review`, y añade reglas para casos dudosos |

### User prompts

| Candidato                                | Esperado    | Qué prueba                               |
| ---------------------------------------- | ----------- | ---------------------------------------- |
| Ana Gil, 8 años backend con Python y AWS | `fit`      | Caso claro                               |
| Marcos Rey, 3 años backend con Python    | `fit`      | Justo en el límite                       |
| Luis Vega, recién graduado               | `reject` | Sin experiencia                          |
| Leo Vidal                                | `review`   | Sin datos: el modelo no debe inventarlos |

Los resultados esperados siguen las reglas de `SPECIFIC`. Un ❌ con `BASIC` puede significar que el modelo aplicó otro criterio, ya que ese prompt no define ninguno.

## Personalizar

| Quiero...                                       | Dónde                      |
| ----------------------------------------------- | -------------------------- |
| Cambiar los modelos                             | `MODELS` en `.env`         |
| Cambiar el número de lotes                      | `BATCHES` en `.env`        |
| Añadir o editar un system prompt                | `data/system_prompts.json` |
| Añadir o editar un caso y su resultado esperado | `data/user_prompts.json`   |
| Cambiar las columnas de la tabla                | `src/utils.ts`             |

Los archivos de `data/` se leen al ejecutar, así que se pueden editar sin compilar:

```json
[{ "prompt": "Ana Gil. 8 years as a backend developer with Python and AWS.", "expected": "fit" }]
```

En `system_prompts.json`, cada elemento tiene `version` y `prompt`. Un `prompt` largo se puede escribir como una lista de líneas.

Para usar otro proveedor de LangChain, instala su paquete (por ejemplo, `@langchain/openai`), añade su API key y agrégalo a `MODELS`.

Si escribes un modelo sin proveedor, se asume `anthropic`. `google_genai` se convierte en `google`.

## Estructura

```
data/
├── system_prompts.json  # System prompts
└── user_prompts.json    # Casos y resultados esperados
src/
├── index.ts             # Arma las combinaciones y ejecuta los lotes
├── ai.ts                # Llamada a un modelo (runOne)
├── providers_models.ts  # Lee MODELS
├── system_prompts.ts    # Carga system_prompts.json
├── user_prompts.ts      # Carga user_prompts.json
├── data.ts              # Lectura y validación de los JSON
├── types.ts             # Tipos
└── utils.ts             # Formato de la respuesta y tablas de salida
```

## Límites de los proveedores

Las llamadas de cada lote salen a la vez. Con muchos modelos o casos, o en capas gratuitas, el proveedor puede responder `429` (límite de peticiones).
