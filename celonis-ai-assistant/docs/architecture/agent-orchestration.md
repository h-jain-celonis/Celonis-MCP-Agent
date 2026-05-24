# Agent Orchestration Flow

```mermaid
sequenceDiagram
  participant U as Business User
  participant UI as Next.js UI
  participant API as FastAPI
  participant LC as LangChain Orchestrator
  participant C as Claude
  participant M as Celonis MCP
  participant DB as Memory and Audit

  U->>UI: Natural-language question
  UI->>API: POST /api/v1/chat/stream
  API->>LC: ChatRequest
  LC->>DB: Append user message
  LC->>C: Classify intent and choose specialist
  LC->>M: List available tools
  LC->>C: Bind MCP tools and ask for best tool call
  C-->>LC: Tool name and arguments
  LC->>M: Execute tool
  M-->>LC: Celonis evidence
  LC->>C: Generate business answer
  C-->>UI: Stream tokens
  LC->>DB: Store assistant message and tool trace
```

## Planning Rules

1. Clarify before calling tools when the question lacks process, timeframe, KPI, or object.
2. Prefer metadata/search tools before generating PQL.
3. Use KPI and Knowledge Model objects when available.
4. Use raw PQL only after validating table, column, filter, and aggregation context.
5. Explain empty results in business language and suggest better search terms.

## Reflection Step

Before finalizing an answer, the assistant checks:

- Did the tool evidence answer the question?
- Are assumptions visible?
- Is confidence appropriate?
- Is there a recommended next business action?
- Are sensitive details masked?
