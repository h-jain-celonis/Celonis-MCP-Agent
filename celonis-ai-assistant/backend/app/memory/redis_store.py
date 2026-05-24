from __future__ import annotations

import json

from redis.asyncio import Redis

from app.memory.store import ConversationMemory
from app.models.chat import ChatMessage


class RedisConversationStore(ConversationMemory):
    def __init__(self, redis_url: str, ttl_seconds: int = 60 * 60 * 24 * 30) -> None:
        self.redis = Redis.from_url(redis_url, decode_responses=True)
        self.ttl_seconds = ttl_seconds

    def _key(self, conversation_id: str) -> str:
        return f"conversation:{conversation_id}:messages"

    async def append_message(self, conversation_id: str, message: ChatMessage) -> None:
        key = self._key(conversation_id)
        await self.redis.rpush(key, message.model_dump_json())
        await self.redis.expire(key, self.ttl_seconds)

    async def load_messages(self, conversation_id: str, limit: int = 20) -> list[ChatMessage]:
        key = self._key(conversation_id)
        raw_messages = await self.redis.lrange(key, -limit, -1)
        return [ChatMessage.model_validate(json.loads(raw)) for raw in raw_messages]

    async def clear(self, conversation_id: str) -> None:
        await self.redis.delete(self._key(conversation_id))
