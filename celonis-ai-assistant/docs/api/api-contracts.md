# API Contracts

## Health

`GET /api/v1/health`

Response:

```json
{
  "status": "ok",
  "service": "celonis-ai-assistant"
}
```

## Stream Chat

`POST /api/v1/chat/stream`

Request:

```json
{
  "conversation_id": "optional-existing-id",
  "user_id": "user-123",
  "tenant_id": "tenant-a",
  "message": "Why are delivery delays increasing?",
  "domain": "o2c",
  "enable_reasoning_trace": true,
  "connection": {
    "base_url": "https://celonis-9ikthi.eu-1.celonis.cloud",
    "mcp_url": "https://celonis-9ikthi.eu-1.celonis.cloud/studio-copilot/api/v1/mcp-servers/mcp/1140cfa8-eb51-4243-81ce-c7bff71460d7",
    "auth_token": "redacted",
    "auth_scheme": "Bearer"
  }
}
```

SSE events:

```text
event: message_start
data: {"conversation_id":"..."}

event: reasoning
data: {"label":"Routing","summary":"Using root cause analyst for this question."}

event: tool_start
data: {"name":"search_data","arguments":{"keywords":"delivery delay"}}

event: tool_result
data: {"name":"search_data","summary":"Celonis evidence retrieved."}

event: token
data: {"text":"Delivery "}

event: message_end
data: {"conversation_id":"...","confidence":"medium","tools_used":[...]}
```

## Conversation History

`GET /api/v1/conversations/{conversation_id}/messages`

Response:

```json
[
  {
    "role": "user",
    "content": "Show vendors with highest invoice blocking.",
    "metadata": {}
  }
]
```

## Apollo Capabilities

`GET /api/v1/apollo/capabilities`

Response:

```json
{
  "provider": "Celonis",
  "plugin": "apollo",
  "celoskills_cli": "celoskills",
  "slash_commands": ["/connect-mcp-celonis", "/connect-mcp-kl"],
  "hooks": ["PermissionRequest", "PreToolUse", "PostToolUse", "SessionStart"],
  "mcp_servers": ["celonis", "knowledge-lake", "pql-rag", "validation"],
  "capabilities": [
    {
      "id": "ocdm-implementation",
      "title": "OCDM implementation lifecycle",
      "business_description": "Builds object-centric process mining models end-to-end.",
      "apollo_skills": ["ocdm-modeling", "ocdm-sql", "ocdm-package"]
    }
  ]
}
```

## Error Shape

```json
{
  "detail": "Tenant denied"
}
```

## Frontend Proxy

`POST /api/chat/stream` is implemented in Next.js and forwards to FastAPI. This keeps browser CORS simple and gives production deployments a place to attach browser session auth.
