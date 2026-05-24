from __future__ import annotations

from typing import Any

from langchain_core.tools import StructuredTool
from pydantic import BaseModel, Field, create_model

from app.mcp.celonis_client import CelonisMCPClient


def _json_schema_to_pydantic_model(tool_name: str, schema: dict[str, Any]) -> type[BaseModel]:
    properties = schema.get("properties", {}) if schema else {}
    required = set(schema.get("required", [])) if schema else set()
    fields: dict[str, tuple[type[Any], Any]] = {}

    for name, prop in properties.items():
        description = prop.get("description", "")
        field_type: type[Any] = str
        json_type = prop.get("type")
        if json_type == "integer":
            field_type = int
        elif json_type == "number":
            field_type = float
        elif json_type == "boolean":
            field_type = bool
        elif json_type == "array":
            field_type = list
        elif json_type == "object":
            field_type = dict

        default = ... if name in required else None
        fields[name] = (field_type, Field(default=default, description=description))

    if not fields:
        fields["query"] = (str, Field(description="Natural-language business query"))

    return create_model(f"{tool_name.title().replace('_', '')}Args", **fields)


async def build_langchain_tools(mcp_client: CelonisMCPClient) -> list[StructuredTool]:
    mcp_tools = await mcp_client.list_tools()
    tools: list[StructuredTool] = []

    for mcp_tool in mcp_tools:
        args_schema = _json_schema_to_pydantic_model(
            mcp_tool["name"],
            mcp_tool.get("input_schema") or {},
        )

        async def _call_tool(_tool_name: str = mcp_tool["name"], **kwargs: Any) -> Any:
            return await mcp_client.call_tool(_tool_name, kwargs)

        tools.append(
            StructuredTool.from_function(
                coroutine=_call_tool,
                name=mcp_tool["name"],
                description=mcp_tool.get("description") or "Celonis MCP tool",
                args_schema=args_schema,
            )
        )

    return tools
