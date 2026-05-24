# Celonis Intelligence Assistant

An enterprise AI business assistant for process intelligence. It combines a Claude-like conversational experience with Celonis MCP tools, LangChain orchestration, memory, and production delivery scaffolding.

## What This Builds

- A Next.js chat application for business users across P2P, O2C, SCM, finance, procurement, and operations.
- A FastAPI backend that streams assistant responses through Server-Sent Events.
- A LangChain orchestration layer that routes questions to specialist agents, discovers Celonis MCP tools, calls the best tool, and turns raw evidence into business recommendations.
- Memory, audit, observability, security, Docker, Kubernetes, and database scaffolding for enterprise deployment.

## Local Development

Backend:

```bash
cd backend
cp .env.example .env
python3 -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Frontend:

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.

## Celonis Connection

Use the Celonis tenant base URL, not the full MCP URL, for the base URL field:

```text
https://celonis-9ikthi.eu-1.celonis.cloud
```

Use the full MCP server URL for the MCP URL field:

```text
https://celonis-9ikthi.eu-1.celonis.cloud/studio-copilot/api/v1/mcp-servers/mcp/1140cfa8-eb51-4243-81ce-c7bff71460d7
```

For Celonis MCP, the backend sends the application key as `Authorization: Bearer <key>`.

## Claude Model Configuration

The local backend can use either direct Anthropic API credentials or Claude through Amazon Bedrock.

For Bedrock, set these in `backend/.env`:

```text
CLAUDE_CODE_USE_BEDROCK=1
AWS_REGION=us-east-1
AWS_BEARER_TOKEN_BEDROCK=...
ANTHROPIC_MODEL=...
```

The local `.env` file is ignored by git.

## Key Files

- `backend/app/agents/orchestrator.py`: LangChain and Celonis MCP orchestration.
- `backend/app/mcp/celonis_client.py`: MCP Streamable HTTP client wrapper.
- `backend/app/chains/business_chains.py`: Reusable chains for answers, KPIs, query planning, summaries, and recommendations.
- `backend/app/apollo/capabilities.py`: Celoskills Apollo capability catalog and prompt router.
- `backend/app/prompts/system.py`: Business-user-first assistant instructions.
- `frontend/components/chat/ChatShell.tsx`: Claude-style chat interface.
- `frontend/lib/apollo.ts`: Business-facing Apollo workflow cards and suggested prompts.
- `backend/app/db/schema.sql`: PostgreSQL and pgvector schema.
- `docs/architecture/system-architecture.md`: Full production architecture.
- `docs/architecture/celoskills-apollo.md`: Celoskills and Apollo integration notes.
- `docs/api/api-contracts.md`: API and streaming contracts.
- `infra/`: Docker and Kubernetes deployment assets.

## Celoskills Apollo

Celoskills was installed and Apollo was added locally:

```bash
/Users/h.jain/.local/bin/celoskills add apollo -y
```

Apollo adds Celonis delivery workflows for connectivity, Knowledge Lake, data discovery, OCDM, Studio apps, migrations, validation, telemetry, and guardrails. The app exposes those as business-friendly workflow cards and routes matching chat prompts to the right Apollo context.

## Reference Docs

- Celonis MCP server getting started: https://developer.celonis.com/mcp-server-asset/getting-started/
- Celonis Process Copilot tools reference: https://docs.celonis.com/en/process-copilot-tools-reference.html
- Anthropic streaming messages: https://docs.anthropic.com/en/api/messages-streaming
- Anthropic tool use: https://docs.anthropic.com/en/docs/build-with-claude/tool-use
- LangChain Anthropic chat integration: https://python.langchain.com/docs/integrations/chat/anthropic/
