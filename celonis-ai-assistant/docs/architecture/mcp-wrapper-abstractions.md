# MCP Wrapper Abstractions

## `CelonisMCPClient`

Responsibilities:

- Open a Streamable HTTP MCP session.
- Send Celonis application keys with `Authorization: Bearer <key>`.
- Initialize the MCP session.
- List available tools dynamically.
- Execute a tool by name and arguments.
- Normalize MCP results for downstream chains.

## `build_langchain_tools`

Responsibilities:

- Read MCP tool metadata.
- Convert JSON input schemas into Pydantic models.
- Wrap every MCP tool as a LangChain `StructuredTool`.
- Allow Claude to choose tools through LangChain tool calling.

## Why This Matters

Celonis MCP tools can evolve. The assistant should not require a frontend or backend code change every time a new tool appears. Dynamic discovery lets the assistant learn available capabilities at runtime, while RBAC and tool allowlists keep production control.
