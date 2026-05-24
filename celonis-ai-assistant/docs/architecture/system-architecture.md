# System Architecture

## North Star

The assistant behaves like a senior process consultant for non-technical business users. The user asks in natural language. The system turns that into Celonis tool calls, analyzes the evidence, explains what matters, and recommends next steps.

## Logical Architecture

```mermaid
flowchart LR
  User["Business user"] --> UI["Next.js chat UI"]
  UI --> Proxy["Next.js API proxy"]
  Proxy --> API["FastAPI SSE API"]
  API --> Auth["SSO/RBAC middleware"]
  API --> Orchestrator["LangChain orchestrator"]
  Orchestrator --> Router["Specialist router"]
  Router --> Agents["Specialist agents"]
  Agents --> Claude["Claude Sonnet/Opus"]
  Agents --> MCP["Celonis MCP client"]
  MCP --> Celonis["Celonis tools and data"]
  Orchestrator --> Memory["Redis + pgvector memory"]
  API --> Postgres["PostgreSQL chat/audit metadata"]
  API --> Observability["Logs, traces, metrics"]
```

## Runtime Flow

1. User sends a business question in the Next.js chat UI.
2. The frontend POSTs to `/api/chat/stream`, which proxies to FastAPI.
3. FastAPI authenticates the user, checks tenant access, and starts SSE streaming.
4. LangChain routes the request to a specialist perspective such as KPI Analyst, Process Mining Agent, or Root Cause Analyst.
5. The Celonis MCP client discovers available tools for the configured MCP server.
6. Claude selects a tool and arguments, using business language and schema metadata.
7. MCP returns Celonis evidence such as KPIs, metadata, cases, variants, process objects, or search results.
8. The Apollo capability router adds relevant Celoskills workflows when the user asks about implementation, migration, Studio, OCDM, discovery, validation, or Knowledge Lake work.
9. Claude turns the evidence into a business answer with assumptions, confidence, and next actions.
10. Messages, tool usage, Apollo workflow matches, and audit events are persisted.

## Backend Modules

- API layer: request validation, SSE streaming, auth dependency, tenant guard.
- Orchestration layer: LangChain model, tool binding, specialist routing, tool execution.
- MCP layer: Celonis Streamable HTTP client, tool discovery, tool result normalization.
- Memory layer: short-term Redis conversation state and long-term semantic memory in pgvector.
- Persistence layer: PostgreSQL metadata, message history, tool executions, audit logs.
- Observability layer: structured request logs, audit logs, trace IDs, metrics hooks.

## Agent Roles

- KPI Analyst Agent: explains KPI definitions, trends, baselines, and business impact.
- Process Mining Agent: explores cases, variants, throughput, conformance, and bottlenecks.
- SAP Translator Agent: maps SAP terms such as PO, GR, IR, delivery block, and invoice block into business meaning.
- Root Cause Analyst: compares segments and identifies likely drivers.
- Action Flow Assistant: recommends automations and operational interventions.
- Dashboard Builder Agent: proposes dashboard widgets and monitoring views.
- SQL/PQL Generator Agent: creates safe query plans and PQL only when required.

## Production Principles

- Business-first language. Hide MCP, PQL, JSON, and schema details unless diagnostics are enabled.
- Tool-grounded answers. Do not invent Celonis facts.
- Secure by default. No credentials in logs, tenant-scoped access, RBAC checks before tool execution.
- Observable by default. Every request has a request ID, tenant ID, user ID, tool trace, latency, and status.
- Extensible by design. New MCP tools become LangChain tools automatically from tool schemas.
- Apollo-aware delivery. Celoskills Apollo capabilities are exposed as business workflows rather than developer-only slash commands.
