import { readList, readText } from "./data.js";
import type { UserCase } from "./types.js";

const FILE = "user_prompts.json";

export function getListUserPrompts(): UserCase[] {
    return readList(FILE).map(({ prompt, expected }) => ({
        prompt: readText(prompt, "prompt", FILE),
        expected: readText(expected, "expected", FILE),
    }));
}
