import type { UserCase } from "./types.js";
import { readList, readText } from "./utils.js";

const FILE = "user_prompts.json";

export function getListUserPrompts(): UserCase[] {
    return readList(FILE).map(({ prompt, expected }) => ({
        prompt: readText(prompt, "prompt", FILE),
        expected: readText(expected, "expected", FILE),
    }));
}
