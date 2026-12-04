import {
    index,
    jsonb,
    pgTable,
    serial,
    text,
    timestamp,
    vector,
    boolean,
    date,
    numeric,
    varchar,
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

export type InvoiceStatus = "processing" | "completed" | "failed";

export const invoices = pgTable("invoices", {
    id: serial("id").primaryKey(),
    fileName: text("file_name").notNull(),
    rawText: text("raw_text"),
    vendorName: text("vendor_name"),
    invoiceNumber: text("invoice_number"),
    invoiceDate: date("invoice_date"),
    totalAmount: numeric("total_amount", {
        precision: 14,
        scale: 2,
        mode: "number",
    }),
    currency: varchar("currency", { length: 3 }),
    status: text("status")
        .$type<InvoiceStatus>()
        .notNull()
        .default("processing"),
    needsApproval: boolean("needs_approval").notNull().default(false),
    errorMessage: text("error_message"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type InsertDocument = typeof documents.$inferInsert;
export type SelectDocument = typeof documents.$inferSelect;
