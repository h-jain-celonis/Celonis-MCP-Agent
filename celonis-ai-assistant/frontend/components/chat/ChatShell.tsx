"use client";

import { useMemo, useState } from "react";
import { Activity, Database, FileBarChart, PanelRight, Rocket, ShieldCheck, Sparkles } from "lucide-react";
import { streamAssistantResponse } from "@/lib/api";
import { apolloCapabilities, apolloPrompts } from "@/lib/apollo";
import type { ChatMessage, ChatRequest, Conversation } from "@/lib/types";
import { Composer } from "@/components/chat/Composer";
import { MessageList } from "@/components/chat/MessageList";
import { ConversationSidebar } from "@/components/layout/ConversationSidebar";
import { KpiCard } from "@/components/charts/KpiCard";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const suggestedPrompts = [
  "Why are delivery delays increasing this month?",
  "Show vendors with the highest invoice blocking.",
  "Which plants have the most order rework?",
  "Summarize the procurement process and top risks.",
  ...apolloPrompts
];

const initialConversations: Conversation[] = [
  { id: "demo-procurement", title: "Procurement risk review", domain: "procurement", updatedAt: "Today" },
  { id: "demo-o2c", title: "O2C delivery delays", domain: "o2c", updatedAt: "Yesterday" },
  { id: "demo-finance", title: "Finance KPI briefing", domain: "finance", updatedAt: "Last week" }
];

export function ChatShell() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi, I can help analyze Celonis processes, KPIs, bottlenecks, variants, case behavior, and improvement opportunities in business language.",
      createdAt: new Date().toISOString()
    }
  ]);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [isStreaming, setIsStreaming] = useState(false);
  const [showRightPanel, setShowRightPanel] = useState(true);
  const [domain, setDomain] = useState<ChatRequest["domain"]>("procurement");
  const [connection, setConnection] = useState({
    base_url: "https://celonis-9ikthi.eu-1.celonis.cloud",
    mcp_url: "https://celonis-9ikthi.eu-1.celonis.cloud/studio-copilot/api/v1/mcp-servers/mcp/1140cfa8-eb51-4243-81ce-c7bff71460d7",
    auth_token: "",
    auth_scheme: "Bearer" as const
  });

  const hasStarted = messages.length > 1;
  const lastTool = useMemo(() => {
    const assistantMessages = messages.filter((message) => message.role === "assistant");
    return assistantMessages[assistantMessages.length - 1]?.metadata?.tool as string | undefined;
  }, [messages]);

  async function sendMessage(content: string) {
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content,
      createdAt: new Date().toISOString()
    };
    const assistantId = crypto.randomUUID();
    const assistantMessage: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      createdAt: new Date().toISOString()
    };

    setMessages((current) => [...current, userMessage, assistantMessage]);
    setIsStreaming(true);

    try {
      await streamAssistantResponse(
        {
          conversation_id: conversationId,
          user_id: "business-user",
          tenant_id: "default",
          message: content,
          domain,
          enable_reasoning_trace: true,
          connection: connection.auth_token ? connection : undefined
        },
        (event) => {
          if (event.type === "message_start" && typeof event.data.conversation_id === "string") {
            setConversationId(event.data.conversation_id);
          }
          if (event.type === "reasoning") {
            setMessages((current) =>
              current.map((message) =>
                message.id === assistantId
                  ? {
                      ...message,
                      metadata: {
                        ...message.metadata,
                        reasoning: String(event.data.summary ?? "")
                      }
                    }
                  : message
              )
            );
          }
          if (event.type === "tool_start" && typeof event.data.name === "string") {
            setMessages((current) =>
              current.map((message) =>
                message.id === assistantId
                  ? {
                      ...message,
                      metadata: {
                        ...message.metadata,
                        tool: event.data.name
                      }
                    }
                  : message
              )
            );
          }
          if (event.type === "token") {
            setMessages((current) =>
              current.map((message) =>
                message.id === assistantId
                  ? { ...message, content: message.content + String(event.data.text ?? "") }
                  : message
              )
            );
          }
          if (event.type === "error") {
            setMessages((current) =>
              current.map((message) =>
                message.id === assistantId
                  ? { ...message, content: String(event.data.message ?? "The assistant failed to respond.") }
                  : message
              )
            );
          }
        }
      );
    } catch (error) {
      setMessages((current) =>
        current.map((message) =>
          message.id === assistantId
            ? { ...message, content: error instanceof Error ? error.message : "The assistant failed to respond." }
            : message
        )
      );
    } finally {
      setIsStreaming(false);
    }
  }

  function newChat() {
    setConversationId(undefined);
    setMessages([
      {
        id: crypto.randomUUID(),
        role: "assistant",
        content:
          "New conversation started. Tell me which process, KPI, region, or business problem you want to investigate.",
        createdAt: new Date().toISOString()
      }
    ]);
  }

  return (
    <main className="app-shell">
      <ConversationSidebar conversations={initialConversations} onNewChat={newChat} />
      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">Process Intelligence Workspace</p>
            <h1>Celonis Intelligence Assistant</h1>
          </div>
          <div className="topbar-actions">
            <ThemeToggle />
            <button className="icon-button" type="button" onClick={() => setShowRightPanel((value) => !value)}>
              <PanelRight size={18} />
            </button>
          </div>
        </header>

        <div className="chat-layout">
          <section className="chat-canvas">
            {!hasStarted && (
              <div className="intro-panel">
                <div className="assistant-mark">
                  <Sparkles size={22} />
                </div>
                <h2>What should we improve first?</h2>
                <p>
                  Ask in plain business language. The assistant decides which Celonis tools, KPIs, and process context to use.
                </p>
                <div className="suggested-grid">
                  {suggestedPrompts.map((prompt) => (
                    <button key={prompt} type="button" onClick={() => sendMessage(prompt)}>
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <MessageList messages={messages} isStreaming={isStreaming} />
          </section>

          {showRightPanel && (
            <aside className="insight-panel">
              <section>
                <h2>Business Context</h2>
                <label>
                  Domain
                  <select value={domain} onChange={(event) => setDomain(event.target.value as ChatRequest["domain"])}>
                    <option value="procurement">Procurement</option>
                    <option value="p2p">P2P</option>
                    <option value="o2c">O2C</option>
                    <option value="scm">SCM</option>
                    <option value="finance">Finance</option>
                    <option value="operations">Operations</option>
                    <option value="unknown">Auto detect</option>
                  </select>
                </label>
              </section>
              <section>
                <h2>Celonis Connection</h2>
                <label>
                  Base URL
                  <input
                    value={connection.base_url}
                    onChange={(event) => setConnection((current) => ({ ...current, base_url: event.target.value }))}
                  />
                </label>
                <label>
                  MCP URL
                  <input
                    value={connection.mcp_url}
                    onChange={(event) => setConnection((current) => ({ ...current, mcp_url: event.target.value }))}
                  />
                </label>
                <label>
                  Application key
                  <input
                    type="password"
                    value={connection.auth_token}
                    onChange={(event) => setConnection((current) => ({ ...current, auth_token: event.target.value }))}
                    placeholder="Paste Celonis application key"
                  />
                </label>
              </section>
              <section className="kpi-grid">
                <KpiCard icon={<Activity size={16} />} label="Assistant mode" value="Consultant" tone="dark" />
                <KpiCard icon={<Database size={16} />} label="Last tool" value={lastTool ?? "Waiting"} />
                <KpiCard icon={<ShieldCheck size={16} />} label="Security" value="Tenant scoped" />
                <KpiCard icon={<FileBarChart size={16} />} label="Reports" value="Ready" />
              </section>
              <section>
                <h2>Apollo Workflows</h2>
                <div className="apollo-list">
                  {apolloCapabilities.map((capability) => (
                    <details key={capability.id}>
                      <summary>
                        <Rocket size={15} />
                        {capability.title}
                      </summary>
                      <p>{capability.businessDescription}</p>
                      <small>Skills: {capability.apolloSkills.slice(0, 5).join(", ")}</small>
                    </details>
                  ))}
                </div>
              </section>
            </aside>
          )}
        </div>

        <Composer disabled={isStreaming} onSend={sendMessage} />
      </section>
    </main>
  );
}
