import { Suspense } from "react";
import ChunkList from "./chunks-list";

export default function DocumentsPage() {
    return (
        <div className="max-w-4xl mx-auto py-5 px-4 space-y-3">
            <h1>Stored chunks</h1>
            <Suspense fallback={<p>Loading documents…</p>}>
                <ChunkList />
            </Suspense>
        </div>
    );
}
