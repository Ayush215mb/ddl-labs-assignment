import { embed, embedMany } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";

const google = createGoogleGenerativeAI({
    apiKey: process.env.GEMINI_API_KEY,
});
const model = google.embedding("gemini-embedding-001");
const clean = (text: string) => text.replace(/\s+/g, " ").trim();

export async function generateEmbedding(text: string) {
    const { embedding } = await embed({
        model,
        value: clean(text),
        providerOptions: {
            google: { outputDimensionality: 1536, taskType: "RETRIEVAL_QUERY" },
        },
    });

    return embedding;
}

export async function generateEmbeddings(texts: string[]) {
    const { embeddings } = await embedMany({
        model,
        values: texts.map(clean),
        providerOptions: {
            google: {
                outputDimensionality: 1536,
                taskType: "RETRIEVAL_DOCUMENT",
            },
        },
    });

    return embeddings;
}
