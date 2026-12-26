import { initChatModel } from "langchain";
import { formatToAI_Response } from "./utils.js";

export const ai = async (provider: string, model: string) => {
    // Supported model providers are: openai, anthropic, azure_openai, langsmith, cohere, google, google-vertexai, google-vertexai-web, google-genai, ollama, mistralai, mistral, groq, bedrock, aws, deepseek, xai, cerebras, fireworks, together, perplexity
    const chatModel = await initChatModel(model, { modelProvider: provider });

    const execute = async (systemPrompt: string, userPrompt: string) => {
        const start = performance.now();
        const response = await chatModel.invoke([
            { role: "system", content: systemPrompt },
            { role: "human", content: userPrompt },
        ]);

        return formatToAI_Response(response, start);
    };

    return { execute };
};
