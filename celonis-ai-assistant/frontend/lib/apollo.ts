export type ApolloCapability = {
  id: string;
  title: string;
  businessDescription: string;
  whenToUse: string[];
  apolloSkills: string[];
  mcpServers: string[];
  outputs: string[];
};

export const apolloCapabilities: ApolloCapability[] = [
  {
    id: "celonis-connectivity",
    title: "Celonis connectivity",
    businessDescription: "Connect Celonis MCP, Knowledge Lake, PQL retrieval, and validation services.",
    whenToUse: ["Set up Celonis MCP", "Create Agent Tools assets", "Connect Knowledge Lake"],
    apolloSkills: ["studio-mcp-server", "knowledge-lake"],
    mcpServers: ["celonis", "knowledge-lake", "pql-rag", "validation"],
    outputs: ["MCP connection plan", "Agent Tools configuration"]
  },
  {
    id: "use-case-intelligence",
    title: "Use-case intelligence",
    businessDescription: "Find use cases, KPIs, benchmarks, variants, and value opportunities.",
    whenToUse: ["Discover process opportunities", "Find KPI ideas", "Explore variants"],
    apolloSkills: ["use-case-discovery", "insights-discovery", "knowledge-lake"],
    mcpServers: ["knowledge-lake", "pql-rag", "celonis"],
    outputs: ["Use-case shortlist", "KPI ideas", "Benchmark notes"]
  },
  {
    id: "data-extraction-discovery",
    title: "Data discovery",
    businessDescription: "Plan extraction and detect schemas, primary keys, foreign keys, formats, and metadata.",
    whenToUse: ["Start from a source system", "Analyze a Data Pool", "Prepare OCDM modeling"],
    apolloSkills: ["data-extraction", "data-discovery", "data-discovery-pk", "data-discovery-fk"],
    mcpServers: ["celonis", "validation"],
    outputs: ["Extraction plan", "Discovery metadata"]
  },
  {
    id: "ocdm-implementation",
    title: "OCDM implementation",
    businessDescription: "Build object-centric models, SQL transformations, packages, versions, and deployments.",
    whenToUse: ["Build an OCDM package", "Generate object and event SQL", "Deploy a package"],
    apolloSkills: ["ocdm-modeling", "ocdm-sql", "ocdm-package", "ocdm-push", "ocdm-deploy"],
    mcpServers: ["celonis", "validation", "pql-rag"],
    outputs: ["Modeling plan", "Transformations", "OCDM package"]
  },
  {
    id: "studio-build-deploy",
    title: "Studio apps",
    businessDescription: "Plan, generate, deploy, and debug Studio apps, Knowledge Models, views, and dashboards.",
    whenToUse: ["Design dashboards", "Generate KM and view YAML", "Deploy or debug Studio packages"],
    apolloSkills: ["studio-plan-freebuilder", "studio-km-yaml", "studio-view-yaml", "studio-deploy", "studio-debug"],
    mcpServers: ["celonis", "validation", "pql-rag"],
    outputs: ["Package plan", "KM YAML", "View YAML", "Deployment ZIP"]
  },
  {
    id: "migration-factory",
    title: "Migration factory",
    businessDescription: "Run case-to-OCDM, catalog, Studio, Knowledge Model, and Rubberband migrations.",
    whenToUse: ["Plan a migration", "Migrate catalog or Studio assets", "Transpile Vertica SQL to Spark"],
    apolloSkills: ["migration-scope", "migration-plan", "migration-ocdm", "migration-km", "migration-rubberband"],
    mcpServers: ["celonis", "validation", "pql-rag"],
    outputs: ["Migration scope", "Migration plan", "Validation reports"]
  },
  {
    id: "guided-delivery",
    title: "Guided delivery",
    businessDescription: "Run demos, end-to-end implementations, wireframes, project status, and design reviews.",
    whenToUse: ["Create a demo", "Run an end-to-end implementation", "Visualize a model"],
    apolloSkills: ["e2e-demo", "e2e-implementation", "project-status", "create-wireframe"],
    mcpServers: ["celonis", "validation"],
    outputs: ["Demo dataset", "Project status", "Wireframes"]
  },
  {
    id: "governance-validation",
    title: "Governance and validation",
    businessDescription: "Apply validation gates, guardrails, safer tool use, telemetry, and artifact checks.",
    whenToUse: ["Validate generated artifacts", "Protect production environments", "Analyze telemetry"],
    apolloSkills: ["validation-studio-kpi-plan", "validation-studio-kpi-views"],
    mcpServers: ["validation"],
    outputs: ["Validation reports", "Guardrail decisions", "Telemetry summaries"]
  }
];

export const apolloPrompts = [
  "Use Apollo to design a P2P Studio app from this business goal.",
  "Use Apollo to discover the data model before building an OCDM package.",
  "Use Apollo to plan a case-centric to OCDM migration.",
  "Use Apollo to validate Studio KPIs before deployment."
];
