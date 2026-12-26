import type { AIMessage } from "langchain";
import type { AI_Response } from "./types.js";

export function formatToAI_Response(response: AIMessage, start: DOMHighResTimeStamp): AI_Response {
    const latencySec = Number(((performance.now() - start) / 1000).toFixed(2));
    const usage = response.usage_metadata;

    return {
        ai_response: response.text,
        latency_s: latencySec,
        input_tokens: usage?.input_tokens ?? 0,
        output_tokens: usage?.output_tokens ?? 0,
        finish_reason: String(response.response_metadata.finish_reason ?? response.response_metadata.stop_reason ?? ""),
    };
}
