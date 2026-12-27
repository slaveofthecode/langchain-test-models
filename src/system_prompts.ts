import { readList, readText } from "./utils.js";

const FILE = "system_prompts.json";

export function getListSystemPrompts(): { version: string; prompt: string }[] {
    return readList(FILE).map(({ version, prompt }) => ({
        version: readText(version, "version", FILE),
        // A long prompt can be written as a list of lines.
        prompt: readText(Array.isArray(prompt) ? prompt.join("\n") : prompt, "prompt", FILE),
    }));
}
