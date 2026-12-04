import {
    streamText,
    convertToModelMessages,
    UIMessage,
    createUIMessageStreamResponse,
    toUIMessageStream,
    tool,
    InferUITools,
    UIDataTypes,
    stepCountIs,
} from "ai";
import z from "zod";
import "dotenv/config";
import { searchDocument } from "@/lib/search";
import { createGoogleGenerativeAI } from "@ai-sdk/google";

const google = createGoogleGenerativeAI({
    apiKey: process.env.GEMINI_API_KEY,
});

export const maxDuration = 30;

const tools = {
    searchKnowledgeBase: tool({
        description: "Search the knowledge for relevant information",
        inputSchema: z.object({
            query: z
                .string()
                .describe("The search query to find relevant documents"),
        }),
        execute: async ({ query }) => {
            try {
                const result = await searchDocument(query, 3, 0.3);

                if (result.length === 0)
                    return "No relevent information found in knowledge base";

                const formattedResult = result
                    .map(
                        (r, i) => `
                    [${i + 1}] ${r.content} `,
                    )
                    .join("\n\n");

                return formattedResult;
            } catch (error) {
                console.error("erro while searching", error);
                return "Error while searching the document";
            }
        },
    }),
};

export type ChatTools = InferUITools<typeof tools>;
export type ChatMessage = UIMessage<never, UIDataTypes, ChatTools>;

export async function POST(req: Request) {
    const { messages }: { messages: ChatMessage[] } = await req.json();

    const result = streamText({
        model: google("gemini-3.5-flash-lite"),
        instructions:
            "You are a helpful assistant with access to a knowledge base. When users ask question, search the knowledge base before answering to find relevant information. If not found then say it clearly, never assume anything and provide incorrect information",
        messages: await convertToModelMessages(messages),
        tools,
        stopWhen: stepCountIs(5),
        onError: ({ error }) => console.error("[chat] stream error", error),
    });

    return createUIMessageStreamResponse({
        stream: toUIMessageStream({ stream: result.stream }),
    });
}
