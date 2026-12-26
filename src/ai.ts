import { initChatModel } from "langchain";
import { formatToAI_Response } from "./utils.js";

let chatModel: any;

const execute = async (systemPrompt: string, userPrompt: string, version: string) => {
    const start = performance.now();
    const response = await chatModel.invoke([
        { role: "system", content: systemPrompt },
        { role: "human", content: userPrompt },
    ]);

    const ai_response = formatToAI_Response(response, start);

    return {
        system_prompt: `[${version}]`,
        userPrompt,
        ...ai_response,
        error: null,
    };
};

export const ai = async (model: string, provider: string) => {
    // Supported model providers are: openai, anthropic, azure_openai, langsmith, cohere, google, google-vertexai, google-vertexai-web, google-genai, ollama, mistralai, mistral, groq, bedrock, aws, deepseek, xai, cerebras, fireworks, together, perplexity
    chatModel = await initChatModel(model, { modelProvider: provider });

    return { execute };
};
