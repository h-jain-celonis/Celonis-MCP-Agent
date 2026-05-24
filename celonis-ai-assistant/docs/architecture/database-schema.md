# Database Schema

The SQL source of truth is `backend/app/db/schema.sql`.

## Tables

- `tenants`: one row per enterprise tenant or Celonis environment.
- `users`: identity, email, role, and tenant membership.
- `conversations`: business chat sessions with title, domain, and metadata.
- `messages`: user, assistant, system, and tool messages.
- `tool_executions`: every MCP tool call, arguments hash, status, latency, and redacted result summary.
- `semantic_memories`: pgvector-backed long-term memory for business context and preferences.
- `audit_logs`: security-relevant events such as login, tool call, export, and admin changes.

## Retention

- Chat history: keep according to customer policy, commonly 90 to 365 days.
- Audit logs: keep according to compliance policy, commonly 1 to 7 years.
- Semantic memory: require explicit tenant opt-in and allow user deletion.
- Tool raw payloads: store summaries by default. Store raw data only when approved.

## Data Protection

- Never store application keys in `messages`.
- Mask tokens in logs.
- Keep tenant ID on every row that can contain business data.
- Use row-level security in PostgreSQL for strict tenant isolation.
