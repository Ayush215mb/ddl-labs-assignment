import { Suspense } from "react";
import Table from "./components/ui/form";
import UploadPdf from "./upload/page";
import ChunkList from "./documents/chunk-list";

export default function Home() {
    return (
        <>
            <UploadPdf />
            <Suspense fallback={<p>Loading documents…</p>}>
                <ChunkList />
            </Suspense>
        </>
    );
}
