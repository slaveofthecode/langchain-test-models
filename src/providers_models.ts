// const model = "gemini-3.5-flash-lite";
// const model = "claude-haiku-5-5";
// const model = "openai/gpt-oss-120b";

// const provider = "google";
// const provider = "anthropic";
// const provider = "groq";
export function getListProvidersModels(): { provider: string; model: string }[] {
    const models = process.env.MODELS;
    const listModels: { provider: string; model: string }[] = [];

    if (!models?.length) return listModels;

    const modelsSplitted = models.split("|");
    for (const modelSplit of modelsSplitted) {
        let [provider, model] = modelSplit.split(":");

        if (!model) {
            model = provider;
            provider = "";
        }

        if (!provider.trim().length) provider = "anthropic";
        if (provider.trim() === "google_genai") provider = "google";

        listModels.push({ provider, model });
    }

    return listModels;
}
