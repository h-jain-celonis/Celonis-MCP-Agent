from enum import Enum
from typing import Any, Literal

from pydantic import BaseModel, Field


class ProcessDomain(str, Enum):
    p2p = "p2p"
    o2c = "o2c"
    scm = "scm"
    finance = "finance"
    procurement = "procurement"
    operations = "operations"
    unknown = "unknown"


class ChatRole(str, Enum):
    user = "user"
    assistant = "assistant"
    system = "system"
    tool = "tool"


class CelonisConnection(BaseModel):
    base_url: str
    mcp_url: str
    auth_token: str = Field(repr=False)
    auth_scheme: Literal["Bearer", "AppKey"] = "Bearer"
    tenant_id: str | None = None


class ChatMessage(BaseModel):
    role: ChatRole
    content: str
    metadata: dict[str, Any] = Field(default_factory=dict)


class ChatRequest(BaseModel):
    conversation_id: str | None = None
    user_id: str
    tenant_id: str
    message: str
    domain: ProcessDomain = ProcessDomain.unknown
    connection: CelonisConnection | None = None
    files: list[str] = Field(default_factory=list)
    enable_reasoning_trace: bool = False


class ToolExecution(BaseModel):
    name: str
    arguments: dict[str, Any] = Field(default_factory=dict)
    status: Literal["planned", "running", "succeeded", "failed"] = "planned"
    summary: str | None = None
    raw: Any | None = None


class AssistantAnswer(BaseModel):
    answer: str
    confidence: Literal["low", "medium", "high"]
    assumptions: list[str] = Field(default_factory=list)
    recommendations: list[str] = Field(default_factory=list)
    follow_ups: list[str] = Field(default_factory=list)
    tools_used: list[ToolExecution] = Field(default_factory=list)
    citations: list[dict[str, Any]] = Field(default_factory=list)


class StreamEvent(BaseModel):
    type: Literal[
        "message_start",
        "token",
        "tool_start",
        "tool_result",
        "chart",
        "table",
        "reasoning",
        "message_end",
        "error",
    ]
    data: dict[str, Any] = Field(default_factory=dict)
