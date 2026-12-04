import { desc } from "drizzle-orm";
import { connection } from "next/server";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { db } from "@/lib/db-config";
import { invoices } from "@/lib/db-schema";

function formatAmount(amount: number | null, currency: string | null) {
    if (amount == null) return "—";
    if (!currency) return amount.toLocaleString("en-US");
    try {
        return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
            style: "currency",
            currency,
        }).format(amount);
    } catch {
        return `${amount.toLocaleString("en-US")} ${currency}`;
    }
}

const formatDate = (d: string | null) =>
    d
        ? new Intl.DateTimeFormat("en-GB", {
              dateStyle: "medium",
              timeZone: "UTC",
          }).format(new Date(d))
        : "—";

type Row = Awaited<ReturnType<typeof getRows>>[number];

function getRows() {
    return db
        .select({
            id: invoices.id,
            fileName: invoices.fileName,
            vendorName: invoices.vendorName,
            invoiceNumber: invoices.invoiceNumber,
            invoiceDate: invoices.invoiceDate,
            totalAmount: invoices.totalAmount,
            currency: invoices.currency,
            status: invoices.status,
            needsApproval: invoices.needsApproval,
            errorMessage: invoices.errorMessage,
        }) // rawText is left out on purpose: it's large
        .from(invoices)
        .orderBy(desc(invoices.createdAt));
}

function StatusBadge({ row }: { row: Row }) {
    if (row.status === "failed") {
        return (
            <div>
                <Badge variant="destructive">Failed</Badge>
                {row.errorMessage && (
                    <p
                        className="mt-1 max-w-[220px] truncate text-xs text-red-600"
                        title={row.errorMessage}
                    >
                        {row.errorMessage}
                    </p>
                )}
            </div>
        );
    }
    if (row.status === "processing")
        return <Badge variant="secondary">Processing</Badge>;
    if (row.needsApproval) {
        return (
            <Badge className="border-amber-200 bg-amber-100 text-amber-800 hover:bg-amber-100">
                Needs Approval
            </Badge>
        );
    }
    return (
        <Badge className="border-emerald-200 bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
            Completed
        </Badge>
    );
}

export default async function InvoiceTable() {
    await connection();
    const rows = await getRows();
    const ok = rows.filter((r) => r.status !== "failed");
    const failed = rows.filter((r) => r.status === "failed");
    const pending = ok.filter((r) => r.needsApproval).length;
    return (
        <section className="space-y-3">
            <div className="flex items-end justify-between">
                <div>
                    <h2 className="text-lg font-semibold">
                        Processed invoices
                    </h2>
                    <p className="text-sm text-gray-500">
                        {rows.length} total · {pending} awaiting approval
                    </p>
                </div>
            </div>

            {failed.length > 0 && (
                <details className="rounded-xl border bg-white shadow-sm">
                    <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-red-700">
                        {failed.length} failed upload
                        {failed.length > 1 ? "s" : ""}
                    </summary>
                    <ul className="divide-y border-t">
                        {failed.map((r) => (
                            <li
                                key={r.id}
                                className="flex items-start justify-between gap-4 px-4 py-3 text-sm"
                            >
                                <span className="truncate font-medium">
                                    {r.fileName}
                                </span>
                                <span className="max-w-[60%] text-right text-red-600">
                                    {r.errorMessage}
                                </span>
                            </li>
                        ))}
                    </ul>
                </details>
            )}
            <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
                <Table>
                    <TableHeader className="bg-gray-50">
                        <TableRow>
                            <TableHead>Vendor</TableHead>
                            <TableHead>Invoice #</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>File</TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {rows.length === 0 && (
                            <TableRow>
                                <TableCell
                                    colSpan={6}
                                    className="py-10 text-center text-gray-500"
                                >
                                    No invoices yet. Upload one above.
                                </TableCell>
                            </TableRow>
                        )}

                        {rows.map((row) => (
                            <TableRow
                                key={row.id}
                                className={
                                    row.needsApproval
                                        ? "bg-amber-50/60"
                                        : undefined
                                }
                            >
                                <TableCell className="font-medium">
                                    {row.vendorName ?? "—"}
                                </TableCell>
                                <TableCell className="font-mono text-xs">
                                    {row.invoiceNumber ?? "—"}
                                </TableCell>
                                <TableCell className="whitespace-nowrap">
                                    {formatDate(row.invoiceDate)}
                                </TableCell>
                                <TableCell className="text-right font-medium tabular-nums">
                                    {formatAmount(
                                        row.totalAmount,
                                        row.currency,
                                    )}
                                </TableCell>
                                <TableCell>
                                    <StatusBadge row={row} />
                                </TableCell>
                                <TableCell
                                    className="max-w-[160px] truncate text-gray-500"
                                    title={row.fileName}
                                >
                                    {row.fileName}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </section>
    );
}
