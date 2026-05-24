# Celoskills Apollo Integration

## Installed Components

Celoskills CLI was installed with:

```bash
curl -fsSL https://celoskills.celonislabs.io/cli/install.sh | bash
```

Installed binary:

```text
/Users/h.jain/.local/bin/celoskills
```

Apollo was installed locally in this project with:

```bash
celoskills add apollo -y
```

Project-level plugin setting:

```text
.claude/settings.json
```

Plugin cache:

```text
/Users/h.jain/.claude/plugins/cache/celoskills/apollo/0.1.1
```

## Apollo Surface Area

Apollo adds:

- Slash commands: `/autonomy`, `/connect-mcp-celonis`, `/connect-mcp-kl`, `/hello-apollo`, `/install`, `/personality`, `/telemetry-analyze`, `/telemetry-config`.
- MCP servers: `celonis`, `knowledge-lake`, `pql-rag`, `validation`.
- Hooks: `PermissionRequest`, `PreToolUse`, `PostToolUse`, `SessionStart`, `SessionEnd`, `UserPromptSubmit`.
- Private Celonis skills for data discovery, data extraction, OCDM, Studio, migrations, validation, Knowledge Lake, telemetry, project status, wireframes, and MCP server creation.

## Application Bridge

The assistant exposes Apollo as business-friendly workflows:

- Celonis connectivity and MCP setup.
- Use-case and insight discovery.
- Data extraction and data discovery.
- OCDM implementation lifecycle.
- Studio app build and deployment.
- Migration factory.
- Guided delivery and demo generation.
- Governance, validation, guardrails, and telemetry.

Backend:

- `backend/app/apollo/capabilities.py` defines the capability catalog.
- `GET /api/v1/apollo/capabilities` returns the catalog.
- The LangChain orchestrator routes user prompts to relevant Apollo workflows and adds that context to the assistant response.

Frontend:

- `frontend/lib/apollo.ts` mirrors the business capability catalog.
- The right panel shows Apollo workflow cards.
- Suggested prompts include Apollo implementation, discovery, migration, and validation workflows.

## Business-User Translation

| User asks | Assistant maps to |
| --- | --- |
| "Build a P2P dashboard" | Studio planning, KM requirements, view requirements, Studio YAML |
| "Create an object-centric process model" | Data discovery, OCDM modeling, SQL, package, deploy |
| "Migrate this old app" | Landscape scan, migration scope, migration plan, OCDM/KM/Studio migration |
| "Find best opportunities for procurement" | Knowledge Lake, use-case discovery, insights discovery |
| "Validate before go-live" | Validation MCP, Studio KPI validation, OCDM perspective validation |

## Credentials

Do not commit real `celonis.config.json`, `.env`, API keys, or Knowledge Lake keys.

Use:

```text
celonis.config.example.json
backend/.env.example
frontend/.env.example
```

Production credentials should come from a secret manager.
