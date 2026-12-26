import dotenv from "dotenv";
import { runOne } from "./ai.js";
import { getListProvidersModels } from "./providers_models.js";
import { getListSystemPrompts } from "./system_prompts.js";
import type { Result } from "./types.js";
import { getListUserPrompts } from "./user_prompts.js";
import { printResults } from "./utils.js";

dotenv.config();

async function main_ai() {
    try {
        const listProvidersModels = getListProvidersModels();
        const listSystemPrompts = getListSystemPrompts();
        const listUserPrompts = getListUserPrompts();

        // How many times the whole batch runs. Override it with BATCHES in .env.
        const totalBatches = Number(process.env.BATCHES) || 3;

        // Calls inside a batch run in parallel.
        const runBatch = () => {
            const tasks: Promise<Result>[] = [];

            for (const { provider, model } of listProvidersModels) {
                for (const { version, prompt: systemPrompt } of listSystemPrompts) {
                    for (const userCase of listUserPrompts) {
                        tasks.push(runOne(provider, model, version, systemPrompt, userCase));
                    }
                }
            }

            return Promise.all(tasks);
        };

        const start = performance.now();
        const batches: Result[][] = [];

        // Batches run one after another, to stay further from the providers' rate limits.
        for (let batch = 0; batch < totalBatches; batch++) {
            console.log(`Running batch ${batch + 1} of ${totalBatches}...`);
            batches.push(await runBatch());
        }

        // Every Result keeps all its fields; the table shows only what is needed to compare them.
        printResults(batches, performance.now() - start);
    } catch (err) {
        const error = err instanceof Error ? err.message : String(err);
        console.error(`\nExecution stopped: ${error}`);
        // Ends the process without waiting for the calls that are still open.
        process.exit(1);
    }
}

// Go!
main_ai();
