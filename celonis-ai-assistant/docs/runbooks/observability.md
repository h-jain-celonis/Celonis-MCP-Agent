# Observability Runbook

## Logs

Log in structured JSON:

- `request_id`
- `tenant_id`
- `user_id`
- `conversation_id`
- `tool_name`
- `tool_status`
- `latency_ms`
- `model`
- `token_count`

## Metrics

- Request latency by route.
- SSE stream duration.
- Tool discovery latency.
- Tool execution success and failure rate.
- Claude latency and token usage.
- Empty-result rate by tool.
- Clarification-question rate.

## Tracing

Recommended trace spans:

1. API request.
2. Authentication and RBAC.
3. Conversation memory load.
4. Specialist routing.
5. MCP tool discovery.
6. Claude tool planning.
7. MCP tool execution.
8. Claude answer generation.
9. Persistence and audit.

## Alerts

- MCP 401 or 403 spike.
- Model timeout spike.
- Celonis empty-result spike.
- Audit logging failure.
- Redis or PostgreSQL unavailable.
