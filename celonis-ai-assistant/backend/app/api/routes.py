from __future__ import annotations

import json
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sse_starlette.sse import EventSourceResponse

from app.agents.orchestrator import BusinessAssistantOrchestrator
from app.apollo.capabilities import (
    APOLLO_HOOKS,
    APOLLO_MCP_SERVERS,
    APOLLO_SLASH_COMMANDS,
    list_apollo_capabilities,
)
from app.core.config import Settings, get_settings
from app.memory.store import InMemoryConversationStore
from app.models.chat import ChatRequest
from app.security.auth import Principal, get_principal

router = APIRouter()
memory = InMemoryConversationStore()


def _sse_response(event: str, data: dict[str, object]) -> EventSourceResponse:
    async def generator():
        yield {
            "event": event,
            "data": json.dumps(data, default=str),
        }

    return EventSourceResponse(generator())


def _build_error_data(
    settings: Settings,
    message: str,
    exc: Exception | None = None,
) -> dict[str, object]:
    data: dict[str, object] = {"message": message}
    if settings.environment == "local" and exc is not None:
        data["detail"] = str(exc)
    return data


@router.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "service": "celonis-ai-assistant"}


@router.get("/apollo/capabilities")
async def apollo_capabilities() -> dict[str, object]:
    return {
        "provider": "Celonis",
        "plugin": "apollo",
        "celoskills_cli": "celoskills",
        "slash_commands": APOLLO_SLASH_COMMANDS,
        "hooks": APOLLO_HOOKS,
        "mcp_servers": APOLLO_MCP_SERVERS,
        "capabilities": [capability.model_dump() for capability in list_apollo_capabilities()],
    }


@router.post("/chat/stream")
async def stream_chat(
    request: ChatRequest,
    principal: Annotated[Principal, Depends(get_principal)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> EventSourceResponse:
    if not principal.can_access_tenant(request.tenant_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Tenant denied")

    if not settings.has_llm_credentials:
        message = (
            "Claude via Amazon Bedrock is not connected yet. Add AWS_BEARER_TOKEN_BEDROCK "
            "and AWS_REGION to backend/.env, restart the backend, and try again."
            if settings.use_bedrock
            else (
                "Claude is not connected yet. Add ANTHROPIC_API_KEY to backend/.env, "
                "restart the backend, and try again."
            )
        )

        return _sse_response("error", {"message": message})

    try:
        orchestrator = BusinessAssistantOrchestrator(settings=settings, memory=memory)
    except Exception as exc:  # pragma: no cover - defensive path
        return _sse_response(
            "error",
            _build_error_data(
                settings,
                (
                    "The assistant could not start the analysis workflow. "
                    "Please retry, and if it keeps happening, check the model and Celonis configuration."
                ),
                exc,
            ),
        )

    async def event_generator():
        try:
            async for event in orchestrator.stream(request):
                yield {
                    "event": event.type,
                    "data": json.dumps(event.data, default=str),
                }
        except Exception as exc:  # pragma: no cover - exercised in integration tests
            yield {
                "event": "error",
                "data": json.dumps(
                    _build_error_data(
                        settings,
                        (
                            "I could not complete the Celonis analysis. "
                            "Please check the connection, permissions, and selected process context."
                        ),
                        exc,
                    )
                ),
            }

    return EventSourceResponse(event_generator())


@router.get("/conversations/{conversation_id}/messages")
async def get_messages(conversation_id: str) -> list[dict]:
    return [message.model_dump() for message in await memory.load_messages(conversation_id, 100)]
