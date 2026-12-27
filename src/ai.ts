import { initChatModel } from "langchain";
import type { Result, UserCase } from "./types.js";
import { formatToAI_Response } from "./utils.js";

// Longest wait for one call. After it, the whole execution stops.
const TIMEOUT_MS = 30_000;

// Runs a single combination. A failed call returns a Result with `error`; only a timeout throws.
export async function runOne(
    provider: string,
    model: string,
    version: string,
    systemPrompt: string,
    userCase: UserCase,
): Promise<Result> {
    const request = {
        provider,
        model,
        system_version: version,
        system_prompt: systemPrompt,
        user_prompt: userCase.prompt,
        expected: userCase.expected,
    };

    try {
        // Supported providers: anthropic, google, groq, openai, ollama, mistralai, bedrock, among others.
        const chatModel = await initChatModel(model, { modelProvider: provider, maxRetries: 1 });

        const start = performance.now();
        const response = await chatModel.invoke(
            [
                { role: "system", content: systemPrompt },
                { role: "human", content: userCase.prompt },
            ],
            {
                signal: AbortSignal.timeout(TIMEOUT_MS),
            },
        );

        return {
            ...request,
            ...formatToAI_Response(response, start),
            error: null,
        };
    } catch (err) {
        if (err instanceof Error && err.name === "TimeoutError") {
            throw new Error(`${provider}/${model} did not respond within ${TIMEOUT_MS / 1000} s.`);
        }

        const error = err instanceof Error ? err.message : String(err);
        return {
            ...request,
            ai_response: "",
            latency_ms: 0,
            input_tokens: 0,
            output_tokens: 0,
            finish_reason: "",
            error,
        };
    }
}
