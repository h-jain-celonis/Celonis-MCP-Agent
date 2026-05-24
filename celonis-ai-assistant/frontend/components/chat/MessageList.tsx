"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ChatMessage } from "@/lib/types";

type MessageListProps = {
  messages: ChatMessage[];
  isStreaming: boolean;
};

export function MessageList({ messages, isStreaming }: MessageListProps) {
  return (
    <div className="message-list">
      {messages.map((message) => {
        const reasoning = typeof message.metadata?.reasoning === "string" ? message.metadata.reasoning : undefined;
        const tool = typeof message.metadata?.tool === "string" ? message.metadata.tool : undefined;

        return (
          <article className={`message ${message.role}`} key={message.id}>
            <div className="avatar">{message.role === "assistant" ? "C" : "You"}</div>
            <div className="message-body">
              {reasoning && (
                <details className="reasoning-chip">
                  <summary>Reasoning trace</summary>
                  <p>{reasoning}</p>
                </details>
              )}
              {tool && <div className="tool-chip">Using Celonis tool: {tool}</div>}
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content || (isStreaming ? "Thinking..." : "")}</ReactMarkdown>
            </div>
          </article>
        );
      })}
    </div>
  );
}
