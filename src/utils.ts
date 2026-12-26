import type { AI_Response } from "./types.js";

export function formatToAI_Response(response: any, start: DOMHighResTimeStamp): AI_Response {
    const latencySec = Number(((performance.now() - start) / 1000).toFixed(2));
    const usage = response.usage_metadata;

    return {
        provider: response.response_metadata.model_provider,
        model: response.response_metadata.model,
        content: response.text,
        time_elapsed: `${latencySec} seconds`,
        tokens: usage
            ? `${usage.input_tokens + usage.output_tokens} = in(${usage.input_tokens}) + out(${usage.output_tokens})`
            : "N/A",
        finish_reason: response.response_metadata.finish_reason ?? response.response_metadata.stop_reason,
    };
}
