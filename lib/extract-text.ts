import { PDFParse } from "pdf-parse";
import { createWorker } from "tesseract.js";

const isPdf = (f: File) => f.type === "application/pdf";
const isImage = (f: File) => f.type.startsWith("image/");
export const isSupported = (f: File) => isPdf(f) || isImage(f);

async function fromPdf(buffer: Buffer): Promise<string> {
    const parser = new PDFParse({ data: buffer });
    try {
        const { text } = await parser.getText();
        return text;
    } finally {
        await parser.destroy();
    }
}

async function fromImage(buffer: Buffer): Promise<string> {
    const worker = await createWorker("eng");
    try {
        const { data } = await worker.recognize(buffer);
        return data.text;
    } finally {
        await worker.terminate();
    }
}

export async function extractText(file: File): Promise<string> {
    const buffer = Buffer.from(await file.arrayBuffer());
    return isPdf(file) ? fromPdf(buffer) : fromImage(buffer);
}
