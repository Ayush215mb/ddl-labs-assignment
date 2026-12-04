import { PDFParse } from "pdf-parse";
import { createWorker, PSM } from "tesseract.js";
import sharp from "sharp";

const isPdf = (f: File) => f.type === "application/pdf";
const isImage = (f: File) => f.type.startsWith("image/");
export const isSupported = (f: File) => isPdf(f) || isImage(f);

async function prepareImage(buffer: Buffer): Promise<Buffer> {
    const { width = 800 } = await sharp(buffer).metadata();
    return sharp(buffer)
        .resize({ width: Math.min(width * 3, 4000) }) // upscale small UI text
        .grayscale()
        .normalize() // stretch contrast so light-grey text darkens
        .png()
        .toBuffer();
}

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
        await worker.setParameters({ tessedit_pageseg_mode: PSM.AUTO });
        const { data } = await worker.recognize(await prepareImage(buffer));
        return data.text;
    } finally {
        await worker.terminate();
    }
}

export async function extractText(file: File): Promise<string> {
    const buffer = Buffer.from(await file.arrayBuffer());
    return isPdf(file) ? fromPdf(buffer) : fromImage(buffer);
}
