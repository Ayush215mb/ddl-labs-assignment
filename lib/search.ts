import { cosineDistance, gt, sql } from "drizzle-orm";
import { generateEmbedding } from "./embedding";
import { documents } from "./db-schema";
import { db } from "./db-config";

export async function searchDocument(
    query: string,
    limit = 6,
    threshold = 0.3,
) {
    const embedding = await generateEmbedding(query);

    const distance = cosineDistance(documents.embedding, embedding);
    const similarity = sql<number>`1 - (${distance})`;

    return db
        .select({
            id: documents.id,
            content: documents.content,
            metadata: documents.metadata, // so the chat can cite the source file
            similarity,
        })
        .from(documents)
        .where(gt(similarity, threshold))
        .orderBy(distance) // ascending distance lets the HNSW index be used
        .limit(limit);
}
