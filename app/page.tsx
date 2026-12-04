import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import Chat from "./chat/page";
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

            <div className="mb-[100px]">
                <UploadPdf />
            </div>

            <a href="/documents">
                <div className="mb-20 underline font-bold">
                    check out how chunks are created
                </div>
            </a>

            <Suspense fallback={<TableSkeleton />}>
                <InvoiceTable />
            </Suspense>
            <footer className="mt-auto pt-16">
                <div className="flex flex-col items-center justify-between gap-2 border-t pt-6 text-sm text-gray-500 sm:flex-row">
                    <p>
                        Built by{" "}
                        <a href="https://www.glevoidd.in" target="_blank">
                            <span className="font-bold text-gray-900 underline">
                                Ayush Yadav
                            </span>{" "}
                        </a>
                        as part of the DDL Labs assignment
                    </p>
                    <p className="text-xs text-gray-400">
                        Next.js · Drizzle · pgvector · Tesseract
                    </p>
                </div>
            </footer>
        </AppShell>
    );
}
