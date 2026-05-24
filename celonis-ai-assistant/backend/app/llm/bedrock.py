from __future__ import annotations

from typing import Any

from anthropic import AsyncAnthropicBedrock

from app.core.config import Settings
from app.models.chat import ChatMessage, ChatRole
from app.prompts.system import ANSWER_SCHEMA_INSTRUCTIONS, BUSINESS_ASSISTANT_SYSTEM_PROMPT


class BedrockClaudeClient:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self.model = settings.active_claude_model
        self.client = AsyncAnthropicBedrock(
            aws_region=settings.aws_region,
            api_key=settings.aws_bearer_token_bedrock,
            max_retries=2,
        )

    async def plan_tool_call(
        self,
        question: str,
        mcp_tools: list[dict[str, Any]],
    ) -> tuple[str | None, dict[str, Any], str]:
        tools = [
            {
                "name": tool["name"],
                "description": tool.get("description") or "Celonis MCP tool",
                "input_schema": tool.get("input_schema")
                or {"type": "object", "properties": {}},
            }
            for tool in mcp_tools
        ]

        response = await self.client.messages.create(
            model=self.model,
            max_tokens=900,
            temperature=0,
            system=(
                "Choose the best Celonis tool for the user's business question. "
                "If required arguments are missing, do not invent them."
            ),
            tools=tools,
            tool_choice={"type": "auto"},
            messages=[
                {
                    "role": "user",
                    "content": (
                        "Choose and call the best Celonis tool for this business question. "
                        f"Question: {question}"
                    ),
                }
            ],
        )

        for block in response.content:
            if self._block_type(block) == "tool_use":
                return (
                    str(getattr(block, "name")),
                    dict(getattr(block, "input", {}) or {}),
                    self._response_text(response),
                )

        return None, {}, self._response_text(response)

    async def business_answer(
        self,
        question: str,
        evidence: str,
        history: list[ChatMessage],
        specialist_guidance: str,
        domain_guidance: str,
    ) -> str:
        history_text = "\n".join(
            f"{message.role.value}: {message.content}"
            for message in history[-10:]
            if message.role in {ChatRole.user, ChatRole.assistant}
        )

        response = await self.client.messages.create(
            model=self.model,
            max_tokens=1800,
            temperature=0.2,
            system=(
                BUSINESS_ASSISTANT_SYSTEM_PROMPT
                + "\n\nSpecialist guidance:\n"
                + specialist_guidance
                + "\n\nDomain guidance:\n"
                + domain_guidance
            ),
            messages=[
                {
                    "role": "user",
                    "content": (
                        f"Conversation history:\n{history_text or 'No previous history.'}\n\n"
                        f"Question: {question}\n\n"
                        f"Celonis evidence:\n{evidence}\n\n"
                        + ANSWER_SCHEMA_INSTRUCTIONS
                    ),
                }
            ],
        )
        return self._response_text(response)

    def _response_text(self, response: Any) -> str:
        parts: list[str] = []
        for block in getattr(response, "content", []):
            if self._block_type(block) == "text":
                parts.append(str(getattr(block, "text", "")))
        return "\n".join(part for part in parts if part).strip()

    def _block_type(self, block: Any) -> str:
        return str(getattr(block, "type", ""))
