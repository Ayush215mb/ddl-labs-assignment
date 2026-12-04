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
        <div className="min-h-screen bg-gray-50 py-5 px-4">
            <div className="max-w-4xl mx-auto ">
                <h1>PDF upload</h1>

                <Card className="mt-3">
                    <CardContent className="min-h-1/2 flex flex-col items-center gap-5">
                        <Label htmlFor="pdf-upload">Upload PDF file</Label>
                        <Input
                            id="pdf-upload"
                            type="file"
                            accept=".pdf, image/*"
                            onChange={handleFileChange}
                        />
                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={isLoading || !file}
                            className="items-center border px-3 py-2 rounded-2xl cursor-pointer disabled:opacity-50"
                        >
                            Submit
                        </button>
                        {isLoading && (
                            <div className="flex justify-center items-center gap-2">
                                <Loader2 className="h-5 w-5 animate-spin" />
                                <span>Processing pdf....</span>
                            </div>
                        )}

                        {message && (
                            <Alert
                                variant={
                                    message.type === "error"
                                        ? "destructive"
                                        : "default"
                                }
                            >
                                <AlertTitle>
                                    {message.type === "error"
                                        ? "Error!"
                                        : "Success"}
                                </AlertTitle>
                                <AlertDescription>
                                    {message.text}
                                </AlertDescription>
                            </Alert>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
