import dotenv from "dotenv";
import { ai } from "./ai.js";
import { getListProvidersModels } from "./providers_models.js";
import { getListSystemPrompts } from "./system_prompts.js";
import { getListUserPrompts } from "./user_prompts.js";

dotenv.config();

async function main_ai() {
    try {
        const listProvidersModels = getListProvidersModels();
        const listSystemPrompts = getListSystemPrompts();
        const listUserPrompts = getListUserPrompts();

        const ai_result = [];

        for (const itemProviderModel of listProvidersModels) {
            const { provider, model } = itemProviderModel;

            for (const itemSystemPrompt of listSystemPrompts) {
                const { version, prompt: systemPrompt } = itemSystemPrompt;

                for (const userPrompt of listUserPrompts) {
                    try {
                        const langchain = await ai(provider, model);
                        const ai_response = await langchain.execute(systemPrompt, userPrompt, version);
                        ai_result.push(ai_response);
                    } catch (err) {
                        const error = err instanceof Error ? err.message : String(err);
                        ai_result.push({ systemPrompt, userPrompt, provider, model, error });
                    }
                }
            }
        }

        console.log(ai_result);
    } catch (err) {
        const error = err instanceof Error ? err.message : String(err);
        console.log("RESPONSE_AI-ERR", error);
    }
}

// Go!
main_ai();
