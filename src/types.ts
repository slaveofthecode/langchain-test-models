export type Result = {
    provider: string;
    model: string;
    system_version: string;
    system_prompt: string;
    user_prompt: string;
    ai_response: string;
    latency_s: number;
    input_tokens: number;
    output_tokens: number;
    finish_reason: string;
    error: string | null;
};

export type AI_Response = Pick<
    Result,
    "ai_response" | "latency_s" | "input_tokens" | "output_tokens" | "finish_reason"
>;
