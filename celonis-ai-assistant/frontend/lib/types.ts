export type StreamEventType =
  | "message_start"
  | "token"
  | "tool_start"
  | "tool_result"
  | "chart"
  | "table"
  | "reasoning"
  | "message_end"
  | "error";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  metadata?: Record<string, unknown>;
};

export type CelonisConnection = {
  base_url: string;
  mcp_url: string;
  auth_token: string;
  auth_scheme: "Bearer" | "AppKey";
  tenant_id?: string;
};

export type ChatRequest = {
  conversation_id?: string;
  user_id: string;
  tenant_id: string;
  message: string;
  domain: "p2p" | "o2c" | "scm" | "finance" | "procurement" | "operations" | "unknown";
  connection?: CelonisConnection;
  enable_reasoning_trace?: boolean;
};

export type Conversation = {
  id: string;
  title: string;
  domain: ChatRequest["domain"];
  updatedAt: string;
};

export type StreamEnvelope = {
  type: StreamEventType;
  data: Record<string, unknown>;
};
