"use server";

import { chunkContent } from "@/lib/chunking";
import { db } from "@/lib/db-config";
import { documents } from "@/lib/db-schema";
import { generateEmbeddings } from "@/lib/embedding";
import { extractText, isSupported } from "@/lib/extract-text";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { invoices } from "@/lib/db-schema";
import { extractInvoiceFields } from "@/lib/invoice-extraction";
import { APPROVAL_THRESHOLD } from "@/lib/invoice-config";

type ActionResult =
    { success: true; message: string } | { success: false; error: string };

export async function processFile(formData: FormData): Promise<ActionResult> {
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
        return { success: false, error: "No file provided" };
    }
    if (!isSupported(file)) {
        return { success: false, error: "Upload a PDF or an image" };
    }

    const [invoice] = await db
        .insert(invoices)
        .values({ fileName: file.name })
        .returning({ id: invoices.id });

    const where = eq(invoices.id, invoice.id);

    let step = "OCR";
    try {
        // 1. OCR
        const text = await extractText(file);
        if (!text.trim()) throw new Error("No text found in file");
        await db.update(invoices).set({ rawText: text }).where(where);

        // 2. Extract and store
        step = "Extract and store";
        const fields = await extractInvoiceFields(text);

        await db
            .update(invoices)
            .set({
                ...fields,
                needsApproval: fields.totalAmount > APPROVAL_THRESHOLD,
            })
            .where(where);

        // 3. Index
        step = "Indexing";
        const header = [
            `Invoice from ${fields.vendorName}`,
            `No. ${fields.invoiceNumber}`,
            `Date ${fields.invoiceDate ?? "not shown"}`,
            `Total ${fields.currency} ${fields.totalAmount.toLocaleString("en-US")}`,
            `File: ${file.name}`,
        ].join(" | ");

        const chunks = await chunkContent(text, header);
        const embeddings = await generateEmbeddings(chunks);
        await db.insert(documents).values(
            chunks.map((content, i) => ({
                content,
                embedding: embeddings[i],
                metadata: { source: file.name, invoiceId: invoice.id },
            })),
        );

        await db.update(invoices).set({ status: "completed" }).where(where);
        revalidatePath("/");
        return { success: true, message: `Processed ${file.name}` };
    } catch (error) {
        const reason = error instanceof Error ? error.message : "Unknown error";
        console.error(`${step} failed`, error);
        await db
            .update(invoices)
            .set({ status: "failed", errorMessage: `${step}: ${reason}` })
            .where(where);
        revalidatePath("/upload");
        return { success: false, error: `${step} failed: ${reason}` };
    }
}
