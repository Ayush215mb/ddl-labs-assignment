"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { processFile } from "./action";

export default function UploadPdf() {
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<{
        type: "error" | "success";
        text: string;
    } | null>(null);
    const [file, setFile] = useState<File | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFile(e.target.files?.[0] ?? null);
        setMessage(null);
    };

    const handleSubmit = async () => {
        if (!file) {
            setMessage({ type: "error", text: "Choose a PDF first" });
            return;
        }

        setIsLoading(true);
        setMessage(null);

        try {
            const formData = new FormData();
            formData.append("file", file);

            const result = await processFile(formData);

            setMessage(
                result.success
                    ? { type: "success", text: result.message }
                    : { type: "error", text: result.error },
            );
        } catch (error) {
            console.error(error);
            setMessage({
                type: "error",
                text: "An error occurred while processing the PDF",
            });
        } finally {
            setIsLoading(false);
        }
    };
    return (
        <Card>
            <CardContent className="flex flex-col items-center gap-4">
                <div className="text-center">
                    <Label htmlFor="pdf-upload" className="text-base">
                        Upload an invoice
                    </Label>
                    <p className="mt-1 text-sm text-gray-500">
                        PDF, PNG or JPG
                    </p>
                </div>

                <Input
                    id="pdf-upload"
                    type="file"
                    accept="application/pdf,image/*"
                    onChange={handleFileChange}
                    className="max-w-sm"
                />

                <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isLoading || !file}
                    className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Submit
                </button>

                {isLoading && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Processing invoice…</span>
                    </div>
                )}

                {message && (
                    <Alert
                        variant={
                            message.type === "error" ? "destructive" : "default"
                        }
                    >
                        <AlertTitle>
                            {message.type === "error" ? "Error!" : "Success"}
                        </AlertTitle>
                        <AlertDescription>{message.text}</AlertDescription>
                    </Alert>
                )}
            </CardContent>
        </Card>
    );
}
