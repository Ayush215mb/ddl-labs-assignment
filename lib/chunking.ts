import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

const MAX_CHARS = 3000;

const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: MAX_CHARS,
    chunkOverlap: 200,
    separators: ["\n\n", "\n", " ", ""], // prefer paragraph, then line, then word
});

export async function chunkContent(
    text: string,
    header: string,
): Promise<string[]> {
    const clean = text.replace(/\n{3,}/g, "\n\n").trim();

    // Most invoices fit in one chunk: keep them whole
    const parts =
        clean.length <= MAX_CHARS ? [clean] : await splitter.splitText(clean);

    return parts.map((p) => `${header}\n\n${p}`);
}
