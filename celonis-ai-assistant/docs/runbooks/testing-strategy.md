# Testing Strategy

## Unit Tests

- Prompt routing and specialist selection.
- Celonis MCP auth header generation.
- JSON schema to Pydantic tool schema conversion.
- Empty result formatting.
- Tenant authorization checks.

## Integration Tests

- FastAPI `/api/v1/chat/stream` emits valid SSE events.
- MCP tool discovery against a mocked Celonis MCP server.
- Claude tool-call response with mocked model.
- Redis conversation memory behavior.
- PostgreSQL persistence and row-level tenant checks.

## End-to-End Tests

- User sends a procurement question and sees streamed answer.
- User toggles reasoning trace.
- User sees tool and confidence metadata.
- User uploads a file and receives a contextual answer.
- User exports a report.

## Production Readiness Gates

- No credentials in logs.
- All external calls have timeout and retry policy.
- Security tests pass for tenant isolation.
- Load test covers concurrent streams.
- Disaster recovery test covers Redis/PostgreSQL restart.
