from __future__ import annotations

from typing import Protocol

from app.models.chat import ChatMessage


class ConversationMemory(Protocol):
    async def load_messages(self, conversation_id: str, limit: int = 30) -> list[ChatMessage]: ...

    async def append_message(self, conversation_id: str, message: ChatMessage) -> None: ...

    async def save_business_context(
        self, user_id: str, tenant_id: str, key: str, value: str
    ) -> None: ...


class InMemoryConversationStore:
    def __init__(self) -> None:
        self._messages: dict[str, list[ChatMessage]] = {}
        self._context: dict[tuple[str, str, str], str] = {}

    async def load_messages(self, conversation_id: str, limit: int = 30) -> list[ChatMessage]:
        return self._messages.get(conversation_id, [])[-limit:]

    async def append_message(self, conversation_id: str, message: ChatMessage) -> None:
        self._messages.setdefault(conversation_id, []).append(message)

    async def save_business_context(
        self, user_id: str, tenant_id: str, key: str, value: str
    ) -> None:
        self._context[(user_id, tenant_id, key)] = value
