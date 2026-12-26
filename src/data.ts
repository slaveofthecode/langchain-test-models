import { readFileSync } from "node:fs";

// Reads a list from data/ at run time, so editing it does not require compiling.
export function readList(file: string): Record<string, unknown>[] {
    const path = new URL(`../data/${file}`, import.meta.url);
    const list: unknown = JSON.parse(readFileSync(path, "utf8"));

    if (!Array.isArray(list) || !list.length || list.some((item) => typeof item !== "object" || item === null)) {
        throw new Error(`data/${file} must be a non-empty list of objects`);
    }

    return list;
}

export function readText(value: unknown, field: string, file: string): string {
    if (typeof value !== "string" || !value.trim()) {
        throw new Error(`data/${file}: every item needs a text in "${field}"`);
    }

    return value;
}
