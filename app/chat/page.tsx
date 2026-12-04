"use client";

import {
    PromptInput,
    PromptInputBody,
    PromptInputButton,
    type PromptInputMessage,
    PromptInputSubmit,
    PromptInputTextarea,
    PromptInputFooter,
    PromptInputTools,
} from "@/components/ai-elements/prompt-input";
import {
    Conversation,
    ConversationContent,
    ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
    Message,
    MessageContent,
    MessageResponse,
} from "@/components/ai-elements/message";
import { GlobeIcon } from "lucide-react";
import { useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";

const InputDemo = () => {
    const [text, setText] = useState("");

    const { messages, sendMessage, status, stop } = useChat({
        transport: new DefaultChatTransport({ api: "/api/chat" }),
    });

    const handleSubmit = (message: PromptInputMessage) => {
        if (!message.text?.trim()) return;

        sendMessage({ text: message.text });
        setText("");
    };

    return (
        <div className="max-w-4xl p-6 mt-20 mx-auto relative size-full rounded-lg border h-150">
            <div className="flex flex-col h-full">
                <Conversation>
                    <ConversationContent>
                        {messages.map((message) => (
                            <Message from={message.role} key={message.id}>
                                <MessageContent>
                                    {message.parts.map((part, i) =>
                                        part.type === "text" ? (
                                            <MessageResponse
                                                key={`${message.id}-${i}`}
                                            >
                                                {part.text}
                                            </MessageResponse>
                                        ) : null,
                                    )}
                                </MessageContent>
                            </Message>
                        ))}
                    </ConversationContent>
                    <ConversationScrollButton />
                </Conversation>

                <PromptInput onSubmit={handleSubmit} className="mt-4">
                    <PromptInputBody>
                        <PromptInputTextarea
                            onChange={(e) => setText(e.target.value)}
                            value={text}
                        />
                    </PromptInputBody>
                    <PromptInputFooter>
                        <PromptInputSubmit
                            disabled={status === "ready" && !text.trim()}
                            status={status}
                            onStop={stop}
                        />
                    </PromptInputFooter>
                </PromptInput>
            </div>
        </div>
    );
};

export default InputDemo;
