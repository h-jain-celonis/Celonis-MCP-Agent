from __future__ import annotations

import json
from typing import Any, AsyncIterator
from uuid import uuid4

from langchain_anthropic import ChatAnthropic
from langchain_core.messages import AIMessage, HumanMessage

from app.agents.specialists import SPECIALIST_PROMPTS, route_specialist
from app.apollo.capabilities import format_apollo_context, route_apollo_capabilities
from app.chains.business_chains import build_business_answer_chain
from app.core.config import Settings
from app.llm.bedrock import BedrockClaudeClient
from app.mcp.celonis_client import CelonisMCPClient
from app.memory.store import ConversationMemory
from app.models.chat import ChatMessage, ChatRequest, ChatRole, StreamEvent
from app.prompts.system import DOMAIN_PROMPTS
from app.tools.celonis_tools import build_langchain_tools


class BusinessAssistantOrchestrator:
    def __init__(self, settings: Settings, memory: ConversationMemory) -> None:
        self.settings = settings
        self.memory = memory
        self.bedrock = BedrockClaudeClient(settings) if settings.use_bedrock else None
        self.model = None
        if self.bedrock is None:
            self.model = ChatAnthropic(
                model=settings.claude_primary_model,
                anthropic_api_key=settings.anthropic_api_key,
                temperature=0.2,
                max_retries=2,
            )

    async def stream(self, request: ChatRequest) -> AsyncIterator[StreamEvent]:
        conversation_id = request.conversation_id or str(uuid4())
        await self.memory.append_message(
            conversation_id,
            ChatMessage(role=ChatRole.user, content=request.message),
        )

        yield StreamEvent(type="message_start", data={"conversation_id": conversation_id})

        specialist = route_specialist(request.message)
        yield StreamEvent(
            type="reasoning",
            data={
                "label": "Routing",
                "summary": f"Using {specialist.value.replace('_', ' ')} for this question.",
            },
        )

        apollo_capabilities = route_apollo_capabilities(request.message)
        if apollo_capabilities:
            yield StreamEvent(
                type="reasoning",
                data={
                    "label": "Apollo",
                    "summary": "Matched Apollo workflow: "
                    + ", ".join(capability.title for capability in apollo_capabilities),
                },
            )

        evidence = "No Celonis connection was provided."
        tools_used: list[dict[str, Any]] = []

        if request.connection:
            mcp_client = CelonisMCPClient(request.connection)
            yield StreamEvent(type="tool_start", data={"name": "celonis_tool_planning"})

            if self.bedrock:
                mcp_tools = await mcp_client.list_tools()
                tool_name, tool_args, planner_text = await self.bedrock.plan_tool_call(
                    request.message,
                    mcp_tools,
                )
                if tool_name:
                    yield StreamEvent(
                        type="tool_start",
                        data={"name": tool_name, "arguments": tool_args},
                    )
                    result = await mcp_client.call_tool(tool_name, tool_args)
                    evidence = json.dumps(result, default=str, indent=2)
                    tools_used.append({"name": tool_name, "arguments": tool_args})
                    yield StreamEvent(
                        type="tool_result",
                        data={"name": tool_name, "summary": "Celonis evidence retrieved."},
                    )
                else:
                    evidence = planner_text
            else:
                assert self.model is not None
                tools = await build_langchain_tools(mcp_client)
                tool_model = self.model.bind_tools(tools)

                plan = await tool_model.ainvoke(
                    [
                        HumanMessage(
                            content=(
                                "Choose and call the best Celonis tool for this business question. "
                                f"Question: {request.message}"
                            )
                        )
                    ]
                )

                if isinstance(plan, AIMessage) and plan.tool_calls:
                    call = plan.tool_calls[0]
                    tool_name = call["name"]
                    tool_args = call.get("args", {})
                    yield StreamEvent(
                        type="tool_start",
                        data={"name": tool_name, "arguments": tool_args},
                    )
                    result = await mcp_client.call_tool(tool_name, tool_args)
                    evidence = json.dumps(result, default=str, indent=2)
                    tools_used.append({"name": tool_name, "arguments": tool_args})
                    yield StreamEvent(
                        type="tool_result",
                        data={"name": tool_name, "summary": "Celonis evidence retrieved."},
                    )
                else:
                    evidence = plan.content if isinstance(plan.content, str) else str(plan.content)

        history = await self.memory.load_messages(conversation_id)
        history_messages = [
            HumanMessage(content=item.content)
            if item.role == ChatRole.user
            else AIMessage(content=item.content)
            for item in history[-10:]
        ]

        specialist_guidance = (
            SPECIALIST_PROMPTS[specialist]
            + "\n\n"
            + format_apollo_context(apollo_capabilities)
        )

        if self.bedrock:
            content = await self.bedrock.business_answer(
                question=request.message,
                evidence=evidence,
                history=history,
                specialist_guidance=specialist_guidance,
                domain_guidance=DOMAIN_PROMPTS.get(request.domain.value, ""),
            )
        else:
            assert self.model is not None
            answer_chain = build_business_answer_chain(self.model)
            response = await answer_chain.ainvoke(
                {
                    "question": request.message,
                    "evidence": evidence,
                    "history": history_messages,
                    "specialist_guidance": specialist_guidance,
                    "domain_guidance": DOMAIN_PROMPTS.get(request.domain.value, ""),
                }
            )
            content = response.content if isinstance(response.content, str) else str(response.content)
        for token in content.split(" "):
            yield StreamEvent(type="token", data={"text": token + " "})

        await self.memory.append_message(
            conversation_id,
            ChatMessage(
                role=ChatRole.assistant,
                content=content,
                metadata={
                    "tools_used": tools_used,
                    "specialist": specialist.value,
                    "apollo_capabilities": [
                        capability.model_dump() for capability in apollo_capabilities
                    ],
                },
            ),
        )
        yield StreamEvent(
            type="message_end",
            data={
                "conversation_id": conversation_id,
                "tools_used": tools_used,
                "apollo_capabilities": [
                    capability.model_dump() for capability in apollo_capabilities
                ],
                "confidence": "medium",
            },
        )
