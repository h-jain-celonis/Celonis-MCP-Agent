from __future__ import annotations

from pydantic import BaseModel, Field


class ApolloCapability(BaseModel):
    id: str
    title: str
    business_description: str
    when_to_use: list[str] = Field(default_factory=list)
    apollo_skills: list[str] = Field(default_factory=list)
    mcp_servers: list[str] = Field(default_factory=list)
    outputs: list[str] = Field(default_factory=list)


APOLLO_SLASH_COMMANDS = [
    "/autonomy",
    "/connect-mcp-celonis",
    "/connect-mcp-kl",
    "/hello-apollo",
    "/install",
    "/personality",
    "/telemetry-analyze",
    "/telemetry-config",
]

APOLLO_HOOKS = [
    "PermissionRequest",
    "PreToolUse",
    "PostToolUse",
    "SessionStart",
    "SessionEnd",
    "UserPromptSubmit",
]

APOLLO_MCP_SERVERS = ["celonis", "knowledge-lake", "pql-rag", "validation"]

APOLLO_CAPABILITIES: list[ApolloCapability] = [
    ApolloCapability(
        id="celonis-connectivity",
        title="Celonis connectivity and MCP setup",
        business_description=(
            "Connects the assistant to Celonis, Knowledge Lake, PQL retrieval, and validation "
            "services so business questions can use live Celonis context."
        ),
        when_to_use=[
            "Set up Celonis MCP or Agent Tools",
            "Connect a Celonis tenant, team URL, API key, or Knowledge Lake key",
            "Create or publish a Celonis MCP server for downstream assistants",
        ],
        apollo_skills=["studio-mcp-server", "knowledge-lake"],
        mcp_servers=APOLLO_MCP_SERVERS,
        outputs=["MCP connection plan", "Agent Tools server configuration", "Knowledge Lake access path"],
    ),
    ApolloCapability(
        id="use-case-intelligence",
        title="Use-case and insight discovery",
        business_description=(
            "Finds relevant process improvement use cases, KPIs, benchmarks, variants, and "
            "business-value opportunities before or during an implementation."
        ),
        when_to_use=[
            "Discover high-value P2P, O2C, SCM, finance, or operations use cases",
            "Ask for KPI ideas, benchmark context, or process improvement opportunities",
            "Explore variants, improvement engine patterns, and PQL-backed insights",
        ],
        apollo_skills=[
            "use-case-discovery",
            "insights-discovery",
            "insights-discovery-ie",
            "insights-discovery-pql",
            "insights-discovery-variants",
            "knowledge-lake",
        ],
        mcp_servers=["knowledge-lake", "pql-rag", "celonis"],
        outputs=["use_cases.md", "KPI shortlist", "Benchmark notes", "Insight opportunity map"],
    ),
    ApolloCapability(
        id="data-extraction-discovery",
        title="Data extraction and discovery",
        business_description=(
            "Plans extraction from source systems into Celonis and discovers raw schemas, "
            "primary keys, foreign keys, column formats, and business metadata."
        ),
        when_to_use=[
            "Start from a source system that is not yet loaded into Celonis",
            "Analyze a Celonis Data Pool before OCDM modeling",
            "Identify table relationships and business meaning",
        ],
        apollo_skills=[
            "data-extraction",
            "data-discovery",
            "data-discovery-fetch",
            "data-discovery-pk",
            "data-discovery-fk",
            "data-discovery-format",
            "data-discovery-json",
        ],
        mcp_servers=["celonis", "validation"],
        outputs=[
            "extraction_plan.json",
            "discovery/celonis_raw_schema.json",
            "discovery/pk/pk.json",
            "discovery/fk/fk.json",
            "discovery/format/format_analysis.json",
            "discovery/discovery_metadata.json",
        ],
    ),
    ApolloCapability(
        id="ocdm-implementation",
        title="OCDM implementation lifecycle",
        business_description=(
            "Builds object-centric process mining models end-to-end: model design, object "
            "SQL, event SQL, package generation, push, deploy, modify, and versioning."
        ),
        when_to_use=[
            "Build a new object-centric Celonis model",
            "Generate SQL transformations for objects and events",
            "Package, push, deploy, or version an OCDM implementation",
        ],
        apollo_skills=[
            "ocdm-modeling",
            "ocdm-sql",
            "ocdm-object-sql",
            "ocdm-event-sql",
            "ocdm-objects",
            "ocdm-events",
            "ocdm-perspectives",
            "ocdm-package",
            "ocdm-push",
            "ocdm-deploy",
            "ocdm-modify",
            "ocdm-version",
        ],
        mcp_servers=["celonis", "validation", "pql-rag"],
        outputs=[
            "ocdm/plan/modeling_plan.json",
            "ocdm/sql/transformations.json",
            "ocdm/package/final/",
            "OCDM package version",
            "Deployment report",
        ],
    ),
    ApolloCapability(
        id="studio-build-deploy",
        title="Studio app build and deployment",
        business_description=(
            "Plans, generates, validates, deploys, and debugs Celonis Studio apps, Knowledge "
            "Models, views, KPI requirements, and package artifacts."
        ),
        when_to_use=[
            "Design a Celonis Studio dashboard from business goals",
            "Build Knowledge Model requirements and YAML",
            "Generate Studio view requirements and YAML",
            "Deploy or debug a Studio package",
        ],
        apollo_skills=[
            "studio-perspective-fetch",
            "studio-plan-freebuilder",
            "studio-plan-migration",
            "studio-km-requirements",
            "studio-km-yaml",
            "studio-view-requirements",
            "studio-view-yaml",
            "studio-deploy",
            "studio-debug",
            "studio-msft-copilot-studio",
        ],
        mcp_servers=["celonis", "validation", "pql-rag"],
        outputs=[
            "studio/plan/perspective.json",
            "Package Plan",
            "km_requirements.json",
            "Knowledge Model YAML",
            "Studio View YAML",
            "Deployment ZIP",
            "Validation PDF",
        ],
    ),
    ApolloCapability(
        id="migration-factory",
        title="Migration factory",
        business_description=(
            "Supports Celonis case-centric to object-centric migration, catalog v1/v2 to v3 "
            "migration, Studio asset migration, Knowledge Model migration, and Rubberband "
            "Vertica-to-Spark SQL migration."
        ),
        when_to_use=[
            "Scope and plan a Celonis migration",
            "Migrate catalog, OCDM backend, Knowledge Models, or Studio assets",
            "Fix migration failures and validate parity",
            "Transpile Vertica SQL to Spark SQL for Rubberband",
        ],
        apollo_skills=[
            "celonis-scan",
            "celonis-landscape",
            "migration-scope",
            "migration-plan",
            "migration-ocdm",
            "migration-km",
            "migration-studio-assets",
            "migration-catalog",
            "migration-catalog-backend-fix",
            "migration-catalog-frontend-fix",
            "migration-catalog-perspectives",
            "migration-catalog-studio",
            "migration-catalog-validation",
            "migration-rubberband",
            "migration-rubberband-fix-sql",
            "migration-rubberband-fix-validation",
            "e2e-migration",
        ],
        mcp_servers=["celonis", "validation", "pql-rag"],
        outputs=[
            "team/scan/team_scan.json",
            "migration_scope.json",
            "migration_plan.json",
            "OCDM migration package",
            "Studio migration package",
            "Rubberband migration report",
        ],
    ),
    ApolloCapability(
        id="guided-delivery",
        title="Guided delivery, demos, and project status",
        business_description=(
            "Runs guided end-to-end delivery paths, synthetic demos, project status checks, "
            "wireframes, and structured design reviews."
        ),
        when_to_use=[
            "Create a demo in a blank tenant",
            "Run an end-to-end Celonis implementation",
            "Visualize OCDM or Studio designs",
            "Review a plan before execution",
        ],
        apollo_skills=[
            "e2e-demo",
            "e2e-implementation",
            "adhoc",
            "project-status",
            "create-wireframe",
            "grill-me",
            "skill-creator",
        ],
        mcp_servers=["celonis", "validation"],
        outputs=["Demo dataset", "Implementation checklist", "Project status", "Excalidraw wireframes"],
    ),
    ApolloCapability(
        id="governance-validation",
        title="Governance, validation, guardrails, and telemetry",
        business_description=(
            "Adds validation gates, safer tool use, destructive-operation checks, key-scope "
            "guardrails, telemetry configuration, and session lifecycle hooks."
        ),
        when_to_use=[
            "Validate generated artifacts before deployment",
            "Protect Celonis environments from destructive operations",
            "Track project telemetry and analyze delivery behavior",
            "Confirm generated Studio and OCDM artifacts are consistent",
        ],
        apollo_skills=[
            "validation-ocdm-perspective-plan",
            "validation-ocdm-perspective-studio",
            "validation-studio-kpi-plan",
            "validation-studio-kpi-views",
        ],
        mcp_servers=["validation"],
        outputs=["Validation reports", "Guardrail decisions", "Telemetry summaries", "HMAC validation markers"],
    ),
]


def list_apollo_capabilities() -> list[ApolloCapability]:
    return APOLLO_CAPABILITIES


def route_apollo_capabilities(message: str) -> list[ApolloCapability]:
    lowered = message.lower()
    matches: list[ApolloCapability] = []

    keyword_map = {
        "celonis-connectivity": [
            "mcp",
            "agent tools",
            "connect",
            "api key",
            "knowledge lake",
            "copilot studio",
        ],
        "use-case-intelligence": [
            "use case",
            "benchmark",
            "opportunity",
            "insight",
            "variant",
            "kpi idea",
        ],
        "data-extraction-discovery": [
            "extract",
            "data pool",
            "schema",
            "primary key",
            "foreign key",
            "discovery",
            "source system",
        ],
        "ocdm-implementation": [
            "ocdm",
            "object centric",
            "object-centric",
            "object type",
            "event type",
            "perspective",
            "package",
            "deploy",
            "version",
        ],
        "studio-build-deploy": [
            "studio",
            "dashboard",
            "view",
            "knowledge model",
            "km",
            "yaml",
            "debug",
            "zip",
        ],
        "migration-factory": [
            "migration",
            "migrate",
            "catalog",
            "rubberband",
            "spark",
            "vertica",
            "case-centric",
        ],
        "guided-delivery": [
            "demo",
            "end to end",
            "e2e",
            "wireframe",
            "project status",
            "review my plan",
        ],
        "governance-validation": [
            "validate",
            "validation",
            "guardrail",
            "telemetry",
            "audit",
            "safe",
            "destructive",
        ],
    }

    for capability in APOLLO_CAPABILITIES:
        if any(keyword in lowered for keyword in keyword_map[capability.id]):
            matches.append(capability)

    return matches[:3]


def format_apollo_context(capabilities: list[ApolloCapability]) -> str:
    if not capabilities:
        return "No specific Apollo workflow matched. Keep the answer focused on conversational analysis."

    lines = [
        "Relevant Celoskills Apollo workflows:",
    ]
    for capability in capabilities:
        lines.append(
            f"- {capability.title}: {capability.business_description} "
            f"Skills: {', '.join(capability.apollo_skills[:8])}."
        )
    return "\n".join(lines)
