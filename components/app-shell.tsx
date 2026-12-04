"use client";

import { MessageSquare, X } from "lucide-react";
import { useState, type ReactNode } from "react";

export function AppShell({
    children,
    chat,
}: {
    children: ReactNode;
    chat: ReactNode;
}) {
    // null = nobody clicked yet, so CSS decides: open on desktop, closed on mobile
    const [chatOpen, setChatOpen] = useState<boolean | null>(null);

    const panelVisibility =
        chatOpen === null ? "hidden lg:flex" : chatOpen ? "flex" : "hidden";
    const buttonVisibility =
        chatOpen === null ? "flex lg:hidden" : chatOpen ? "hidden" : "flex";

    return (
        <div className="flex min-h-screen bg-gray-50">
            <main className="min-w-0 flex-1 px-4 py-8 sm:px-8">
                <div className="mx-auto max-w-5xl">{children}</div>
            </main>

            <aside
                className={`${panelVisibility} fixed inset-y-0 right-0 z-40 w-full max-w-[420px] flex-col border-l bg-white shadow-xl lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-[400px] lg:shrink-0 lg:shadow-none`}
            >
                <div className="flex h-14 shrink-0 items-center justify-between border-b px-4">
                    <div className="flex items-center gap-2 font-semibold">
                        <MessageSquare className="h-4 w-4" />
                        Ask your invoices
                    </div>
                    <button
                        type="button"
                        onClick={() => setChatOpen(false)}
                        aria-label="Close chat"
                        className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
                <div className="min-h-0 flex-1">{chat}</div>
            </aside>

            <button
                type="button"
                onClick={() => setChatOpen(true)}
                className={`${buttonVisibility} fixed bottom-6 right-6 z-40 items-center gap-2 rounded-full bg-gray-900 px-4 py-3 text-sm font-medium text-white shadow-lg hover:bg-gray-800`}
            >
                <MessageSquare className="h-4 w-4" />
                Ask AI
            </button>
        </div>
    );
}
