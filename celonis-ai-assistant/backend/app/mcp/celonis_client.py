from __future__ import annotations

from contextlib import asynccontextmanager
from datetime import timedelta
from typing import Any, AsyncIterator

from mcp import ClientSession
from tenacity import retry, stop_after_attempt, wait_exponential

from app.models.chat import CelonisConnection

try:
    from mcp.client.streamable_http import streamablehttp_client
except ImportError:  # pragma: no cover - supports older SDK naming
    from mcp.client.streamable_http import streamable_http_client as streamablehttp_client


def mcp_authorization_header(connection: CelonisConnection) -> str:
    # Celonis Agent Tools (MCP) app-key auth is Bearer <application-key>.
    return f"Bearer {connection.auth_token}"


class CelonisMCPClient:
    def __init__(self, connection: CelonisConnection) -> None:
        self.connection = connection

    @asynccontextmanager
    async def session(self) -> AsyncIterator[ClientSession]:
        headers = {"Authorization": mcp_authorization_header(self.connection)}
        async with streamablehttp_client(
            self.connection.mcp_url,
            headers=headers,
            timeout=timedelta(seconds=60),
        ) as (read, write, _):
            async with ClientSession(read, write) as session:
                await session.initialize()
                yield session

    @retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=0.5, max=5))
    async def list_tools(self) -> list[dict[str, Any]]:
        async with self.session() as session:
            response = await session.list_tools()
            return [
                {
                    "name": tool.name,
                    "description": tool.description,
                    "input_schema": tool.inputSchema,
                }
                for tool in response.tools
            ]

    @retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=0.5, max=5))
    async def call_tool(self, name: str, arguments: dict[str, Any]) -> Any:
        async with self.session() as session:
            result = await session.call_tool(name, arguments)
            return self._normalize_tool_result(result)

    def _normalize_tool_result(self, result: Any) -> dict[str, Any]:
        if hasattr(result, "model_dump"):
            return result.model_dump()
        if hasattr(result, "dict"):
            return result.dict()
        return {"result": result}
