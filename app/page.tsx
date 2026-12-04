import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import Chat from "./chat/page"; // your existing chat component
import InvoiceTable from "./upload/invoice-table";
import UploadPdf from "./upload/upload-pdf";

function TableSkeleton() {
    return (
        <div className="space-y-3">
            <div className="h-6 w-48 animate-pulse rounded bg-gray-200" />
            <div className="space-y-2 rounded-xl border bg-white p-4">
                {[0, 1, 2, 3].map((i) => (
                    <div
                        key={i}
                        className="h-8 animate-pulse rounded bg-gray-100"
                    />
                ))}
            </div>
        </div>
    );
}

export default function Home() {
    return (
        <AppShell chat={<Chat />}>
            <header className="mb-6">
                <h1 className="text-2xl font-semibold tracking-tight">
                    Invoice Intelligence
                </h1>
                <p className="text-sm text-gray-500">
                    Upload an invoice, review the extracted fields, and ask
                    questions about it.
                </p>
            </header>

            <div className="mb-[150px]">
                <UploadPdf />
            </div>

            <Suspense fallback={<TableSkeleton />}>
                <InvoiceTable />
            </Suspense>
        </AppShell>
    );
}
