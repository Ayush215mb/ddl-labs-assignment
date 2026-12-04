import { Suspense } from "react";
import InvoiceTable from "./invoice-table";
import UploadPdf from "./upload-pdf";

export default function Page() {
    return (
        <>
            <UploadPdf />
            <div className="mx-auto max-w-4xl px-4 pb-10">
                <Suspense fallback={<p>Loading invoices…</p>}>
                    <InvoiceTable />
                </Suspense>
            </div>
        </>
    );
}
