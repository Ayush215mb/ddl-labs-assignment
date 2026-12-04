import { asc } from "drizzle-orm";
import { connection } from "next/server";
import { db } from "@/lib/db-config";
import { documents } from "@/lib/db-schema";

export default async function ChunkList() {
    await connection(); // fine here, because the caller wraps this in Suspense

    const rows = await db
        .select({
            id: documents.id,
            content: documents.content,
            metadata: documents.metadata,
        })
        .from(documents)
        .orderBy(asc(documents.id));

    if (rows.length === 0) return <p>No documents yet.</p>;

    return (
        <div className="space-y-3">
            <p className="text-sm text-gray-500">{rows.length} chunks stored</p>
            {rows.map((row) => (
                <article key={row.id} className="border rounded-lg p-4">
                    <p className="text-xs text-gray-500 mb-2">
                        #{row.id} · {String(row.metadata?.source ?? "unknown")}
                    </p>
                    <p className="whitespace-pre-wrap">{row.content}</p>
                </article>
            ))}
        </div>
    );
}
