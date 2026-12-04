"use server";

import { chunkContent } from "@/lib/chunking";
import { db } from "@/lib/db-config";
import { documents } from "@/lib/db-schema";
import { generateEmbeddings } from "@/lib/embedding";
import { extractText, isSupported } from "@/lib/extract-text";

type ActionResult =
    { success: true; message: string } | { success: false; error: string };

export async function processFile(formData: FormData): Promise<ActionResult> {
    try {
        const file = formData.get("file");
        if (!(file instanceof File) || file.size === 0) {
            return { success: false, error: "No file provided" };
        }
        if (!isSupported(file)) {
            return { success: false, error: "Upload a PDF or an image" };
        }

        const text = await extractText(file);
        if (!text.trim()) {
            return { success: false, error: "No text found in file" };
        }

        const chunks = await chunkContent(text);
        const embeddings = await generateEmbeddings(chunks);

        await db.insert(documents).values(
            chunks.map((content, i) => ({
                content,
                embedding: embeddings[i],
                metadata: { source: file.name, type: file.type },
            })),
        );

        return {
            success: true,
            message: `Created ${chunks.length} searchable chunks from ${file.name}`,
        };
    } catch (error) {
        console.error("File processing error", error);
        return { success: false, error: "Failed to process file" };
    }
}
