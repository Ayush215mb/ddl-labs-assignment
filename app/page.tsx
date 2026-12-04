import { Suspense } from "react";
import UploadPdf from "./upload/page";
import ChunkList from "./documents/chunk-list";

export default function Home() {
    return (
        <div>
            hello
            {/*<UploadPdf />
            <Suspense fallback={<p>Loading documents…</p>}>
                <ChunkList />
            </Suspense>*/}
        </div>
    );
}
