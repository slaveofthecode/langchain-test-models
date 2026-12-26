import dotenv from "dotenv";
import { ai } from "./ai.js";
import { getListProvidersModels } from "./providers_models.js";
import { getListSystemPrompts } from "./system_prompts.js";
import type { Result } from "./types.js";
import { getListUserPrompts } from "./user_prompts.js";

dotenv.config();

async function main_ai() {
    try {
        const listProvidersModels = getListProvidersModels();
        const listSystemPrompts = getListSystemPrompts();
        const listUserPrompts = getListUserPrompts();

        const ai_result: Result[] = [];

        for (const itemProviderModel of listProvidersModels) {
            const { provider, model } = itemProviderModel;

            for (const itemSystemPrompt of listSystemPrompts) {
                const { version, prompt: systemPrompt } = itemSystemPrompt;

                for (const userPrompt of listUserPrompts) {
                    const request = {
                        provider,
                        model,
                        system_version: version,
                        system_prompt: systemPrompt,
                        user_prompt: userPrompt,
                    };

                    try {
                        const langchain = await ai(provider, model);
                        const ai_response = await langchain.execute(systemPrompt, userPrompt);
                        ai_result.push({ ...request, ...ai_response, error: null });
                    } catch (err) {
                        const error = err instanceof Error ? err.message : String(err);
                        ai_result.push({
                            ...request,
                            ai_response: "",
                            latency_s: 0,
                            input_tokens: 0,
                            output_tokens: 0,
                            finish_reason: "",
                            error,
                        });
                    }
                }
            }
        }

        // The full system prompt stays in ai_result; it is left out here to keep the output readable.
        console.log(ai_result.map(({ system_prompt, ...row }) => row));
    } catch (err) {
        const error = err instanceof Error ? err.message : String(err);
        // console.log("RESPONSE_AI-ERR", error);
    }
}

// Go!
main_ai();
