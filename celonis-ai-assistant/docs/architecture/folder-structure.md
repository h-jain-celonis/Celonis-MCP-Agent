# Folder Structure

```text
celonis-ai-assistant/
  backend/
    app/
      agents/          LangChain orchestration and specialist routing
      api/             FastAPI routes and SSE contracts
      chains/          Reusable KPI, query, summary, and recommendation chains
      core/            Settings and environment configuration
      db/              SQL schema and persistence foundation
      mcp/             Celonis MCP client wrapper
      memory/          Conversation and semantic memory adapters
      models/          Pydantic request, response, and event models
      observability/   Logging and middleware
      prompts/         Business and domain prompts
      security/        Auth and authorization dependencies
      services/        Audit and enterprise services
      tests/           Backend unit tests
      tools/           MCP-to-LangChain tool adapters
  frontend/
    app/               Next.js routes and API proxy
    components/        Chat, layout, chart, and UI components
    lib/               TypeScript API clients and shared types
    styles/            Global theme and layout CSS
  docs/
    api/               API contracts
    architecture/      System design, prompts, orchestration, schema
    diagrams/          Mermaid diagrams
    runbooks/          Deployment, security, observability, testing
    use-cases/         Celonis business scenarios
  infra/
    k8s/               Kubernetes manifests
  scripts/             Developer commands
```
