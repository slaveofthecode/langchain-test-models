export type UserCase = {
    prompt: string;
    expected: string;
};

export type Result = {
    provider: string;
    model: string;
    system_version: string;
    system_prompt: string;
    user_prompt: string;
    expected: string;
    ai_response: string;
    latency_ms: number;
    input_tokens: number;
    output_tokens: number;
    finish_reason: string;
    error: string | null;
};

export type AI_Response = Pick<
    Result,
    "ai_response" | "latency_ms" | "input_tokens" | "output_tokens" | "finish_reason"
>;
