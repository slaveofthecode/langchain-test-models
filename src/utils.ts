import { readFileSync } from "node:fs";
import type { AIMessage } from "langchain";
import type { AI_Response, Result } from "./types.js";

export function formatToAI_Response(response: AIMessage, start: DOMHighResTimeStamp): AI_Response {
    const latencyMs = Math.round(performance.now() - start);
    const usage = response.usage_metadata;

    return {
        ai_response: response.text,
        latency_ms: latencyMs,
        input_tokens: usage?.input_tokens ?? 0,
        output_tokens: usage?.output_tokens ?? 0,
        finish_reason: String(response.response_metadata.finish_reason ?? response.response_metadata.stop_reason ?? ""),
    };
}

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

const truncate = (text: string, max: number) => (text.length > max ? `${text.slice(0, max)}...` : text);

// Ignores case, spaces and dots, so "Review." counts as "review".
const normalize = (text: string) => text.toLowerCase().replace(/[.\s]/g, "");

const isHit = (result: Result) => !result.error && normalize(result.ai_response) === normalize(result.expected);

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

const average = (values: number[]) => (values.length ? Math.round(sum(values) / values.length) : 0);

// The HTTP status at the start of the error, such as 404 or 429. Not every provider sends it.
const errorCode = (error: string) => error.match(/^\D{0,60}?\b([45]\d{2})\b/)?.[1] ?? "";

// Provider errors may look like '404 {"error":{"message":"..."}}'. Keeps the code and the whole message.
function errorMessage(error: string): string {
    const code = errorCode(error);
    const message = error.match(/"message"\s*:\s*"((?:[^"\\]|\\.)*)"/)?.[1] ?? error;

    return code && !message.startsWith(code) ? `${code}: ${message}` : message;
}

// Prints one table per model. batches[b][i] is the result of combination i in batch b.
export function printResults(batches: Result[][], totalMs: number): void {
    const all = batches.flat();
    const models = new Set(all.map((r) => `${r.provider}/${r.model}`));

    // Each different error gets a number. Numbers inside a message (waits, counters) are ignored to compare them.
    const notes = new Map<string, { number: number; message: string }>();
    const note = (error: string) => {
        const message = errorMessage(error);
        const key = message.replace(/\d+/g, "#");
        const found = notes.get(key) ?? { number: notes.size + 1, message };
        notes.set(key, found);
        return found;
    };

    for (const model of models) {
        const errors = new Set<{ number: number; message: string }>();
        const rows = [];

        for (const [i, first] of (batches[0] ?? []).entries()) {
            if (`${first.provider}/${first.model}` !== model) continue;

            const runs = batches.map((batch) => batch[i] as Result);
            const successful = runs.filter((r) => !r.error);
            const input = average(successful.map((r) => r.input_tokens));
            const output = average(successful.map((r) => r.output_tokens));

            const answers = runs.map((r, b) => {
                if (!r.error) return [`batch ${b + 1}`, truncate(r.ai_response.trim().toUpperCase(), 10)];

                const found = note(r.error);
                errors.add(found);
                return [`batch ${b + 1}`, `error ${errorCode(r.error)} (*${found.number})`];
            });

            rows.push({
                system_prompt: first.system_version,
                user_prompt: truncate(first.user_prompt, 30),
                expected: first.expected.toUpperCase(),
                ...Object.fromEntries(answers),
                hits: `${runs.filter(isHit).length}/${runs.length}`,
                "tokens/call (in+out)": successful.length ? `${input + output} (${input}+${output})` : "-",
                "avg ms/call": successful.length ? average(successful.map((r) => r.latency_ms)) : "-",
            });
        }

        console.log(`\n▶ ${model}`);
        console.table(rows);
        for (const { number, message } of errors) console.log(`(*${number}) ${message}`);
    }

    const failed = all.filter((r) => r.error).length;

    console.log(`
Total
- batches: ${batches.length}
- calls: ${all.length} (ok: ${all.length - failed}, errors: ${failed})
- hits: ${all.filter(isHit).length}/${all.length}
- tokens (all calls): ${sum(all.map((r) => r.input_tokens + r.output_tokens))}
- time: ${(totalMs / 1000).toFixed(2)} s`);
}
