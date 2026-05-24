# Streaming Implementation

## Backend

FastAPI uses `EventSourceResponse` from `sse-starlette`.

```python
@router.post("/chat/stream")
async def stream_chat(request: ChatRequest) -> EventSourceResponse:
    async def event_generator():
        async for event in orchestrator.stream(request):
            yield {
                "event": event.type,
                "data": json.dumps(event.data),
            }

    return EventSourceResponse(event_generator())
```

## Frontend

The browser reads the stream with `ReadableStream.getReader()` and updates the assistant message incrementally.

```ts
await streamAssistantResponse(payload, (event) => {
  if (event.type === "token") {
    appendToAssistantMessage(String(event.data.text));
  }
});
```

## Event Types

- `message_start`: creates or resumes a conversation.
- `reasoning`: optional visible reasoning trace summary.
- `tool_start`: shows which capability is running.
- `tool_result`: confirms Celonis evidence retrieval.
- `token`: streams assistant text.
- `chart`: sends chart data.
- `table`: sends tabular data.
- `message_end`: closes the stream with confidence and tool metadata.
- `error`: user-safe error.
