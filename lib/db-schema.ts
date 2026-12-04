import {
    index,
    jsonb,
    pgTable,
    serial,
    text,
    timestamp,
    vector,
} from "drizzle-orm/pg-core";

export const documents = pgTable(
    "documents",
    {
        id: serial("id").primaryKey(),
        content: text("content").notNull(),
        metadata: jsonb("metadata").$type<Record<string, unknown>>(),
        embedding: vector("embedding", { dimensions: 1536 }).notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
    },
    (t) => [
        index("documents_embedding_idx").using(
            "hnsw",
            t.embedding.op("vector_cosine_ops"),
        ),
    ],
);

export type InsertDocument = typeof documents.$inferInsert;
export type SelectDocument = typeof documents.$inferSelect;
