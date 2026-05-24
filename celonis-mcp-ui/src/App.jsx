import { useEffect, useMemo, useRef, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { auth, googleProvider } from "./firebase";
import {
  Bot,
  ChevronRight,
  Trash2,
  FolderKanban,
  KeyRound,
  LogOut,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import "./style.css";

const STORAGE_KEY = "celonis-mcp-studio-data";
const CELONIS_LOGO_URL =
  "https://upload.wikimedia.org/wikipedia/commons/5/55/Celonis_Logo_2025.jpg";
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";
const COPILOT_TOOLS_DOC_URL =
  "https://docs.celonis.com/en/process-copilot-tools-reference.html";

const PROCESS_COPILOT_TOOL_REFERENCE = [
  {
    name: "load_data",
    description:
      "Loads process intelligence data for analysis. Add python as well when Python should analyze the loaded DataFrame.",
    availability: "INTERNAL, CHAT",
    source: "copilot-reference",
    copilotConfig: "- id: load_data",
  },
  {
    name: "display_chart",
    description:
      "Displays chart output from KPIs and record attributes in the Copilot knowledge input.",
    availability: "INTERNAL by default",
    source: "copilot-reference",
    copilotConfig: "- id: display_chart",
  },
  {
    name: "display_kpi",
    description:
      "Displays KPI output from the Copilot knowledge input.",
    availability: "INTERNAL by default",
    source: "copilot-reference",
    copilotConfig: "- id: display_kpi",
  },
  {
    name: "display_table",
    description:
      "Displays tabular output from KPIs and record attributes in the Copilot knowledge input.",
    availability: "INTERNAL by default",
    source: "copilot-reference",
    copilotConfig: "- id: display_table",
  },
  {
    name: "display_process",
    description:
      "Displays process output. Use this or get_process_data for event-log questions.",
    availability: "INTERNAL by default",
    source: "copilot-reference",
    copilotConfig: "- id: display_process",
  },
  {
    name: "trigger_action_flow",
    description:
      "Triggers a configured Celonis Action Flow and lets the LLM fill declared flow inputs.",
    availability: "INTERNAL, CHAT",
    source: "copilot-reference",
    copilotConfig:
      "- id: trigger_action_flow\n  unique_id: send_email\n  flow_key: my-package.email-scenario\n  flow_display_name: Send Email",
  },
  {
    name: "search_data",
    description:
      "Searches KPIs, record attributes, filters, and event logs from the Copilot knowledge input.",
    availability: "INTERNAL, CHAT",
    source: "copilot-reference",
    inputSchema: {
      type: "object",
      properties: {
        keywords: {
          type: "string",
          description: "Key words to search in the Copilot knowledge input.",
        },
      },
      required: ["keywords"],
    },
    copilotConfig: "- id: search_data",
  },
  {
    name: "get_insights",
    description: "Gets process insights independently from load_data.",
    availability: "INTERNAL, CHAT",
    source: "copilot-reference",
    copilotConfig: "- id: get_insights",
  },
  {
    name: "python",
    description:
      "Runs Python. Dynamic mode needs load_data earlier in the conversation to provide a DataFrame.",
    availability: "INTERNAL, CHAT",
    source: "copilot-reference",
    copilotConfig: "- id: python",
  },
  {
    name: "call_copilot_tool",
    description: "Delegates part of the question to another Process Copilot.",
    availability: "INTERNAL, CHAT",
    source: "copilot-reference",
    copilotConfig:
      "- id: call_copilot_tool\n  unique_id: vendor_copilot\n  description: Delegates vendor questions to the vendor management copilot.\n  root_with_key: rootNodeKey.assetKey",
  },
  {
    name: "document_search",
    description: "Searches a configured document vector store.",
    availability: "INTERNAL, CHAT",
    source: "copilot-reference",
    copilotConfig:
      "- id: document_search\n  topics:\n    - public_docs\n  vector_store_id: my-docs-store",
  },
  {
    name: "get_process_model",
    description: "Gets the process model for process-structure questions.",
    availability: "INTERNAL, CHAT",
    source: "copilot-reference",
    copilotConfig: "- id: get_process_model",
  },
  {
    name: "get_process_data",
    description:
      "Gets event-log process data. According to the docs, this is not available for CHAT copilots.",
    availability: "INTERNAL only",
    source: "copilot-reference",
    copilotConfig: "- id: get_process_data",
  },
  {
    name: "execute_orchestration_engine",
    description: "Executes an Orchestration Engine process.",
    availability: "INTERNAL, CHAT",
    source: "copilot-reference",
    copilotConfig: "- id: execute_orchestration_engine",
  },
  {
    name: "resume_orchestration_engine_execution",
    description: "Resumes an Orchestration Engine execution.",
    availability: "INTERNAL, CHAT",
    source: "copilot-reference",
    copilotConfig: "- id: resume_orchestration_engine_execution",
  },
  {
    name: "get_orchestration_engine_process_contexts",
    description: "Gets available Orchestration Engine process contexts.",
    availability: "INTERNAL, CHAT",
    source: "copilot-reference",
    copilotConfig: "- id: get_orchestration_engine_process_contexts",
  },
];

const defaultData = {
  projects: [
    {
      id: crypto.randomUUID(),
      name: "Demo Celonis Workspace",
      regionUrl: "https://your-team.eu-1.celonis.cloud",
      keys: [
        {
          id: crypto.randomUUID(),
          name: "Dev Application Key",
          maskedKey: "•••• •••• •••• DEV1",
          bots: [
            {
              id: crypto.randomUUID(),
              name: "Process Mining Assistant",
              mcpUrl: "https://your-mcp-server-url/mcp",
              description:
                "Ask questions, discover tools, and run Celonis MCP actions.",
            },
          ],
        },
      ],
    },
  ],
};

function loadData() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultData;
  } catch {
    return defaultData;
  }
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

async function requestJson(path, options) {
  const response = await fetch(`${API_BASE_URL}${path}`, options);
  const text = await response.text();
  const contentType = response.headers.get("content-type") || "";

  if (!text) {
    return {};
  }

  if (!contentType.includes("application/json")) {
    const snippet = text.replace(/\s+/g, " ").trim().slice(0, 180);
    throw new Error(
      `Expected JSON from ${path}, but received ${contentType || "unknown"} ` +
        `with status ${response.status}. ${snippet}`
    );
  }

  let data;

  try {
    data = JSON.parse(text);
  } catch (error) {
    throw new Error(`Invalid JSON from ${path}: ${error.message}`);
  }

  if (!response.ok) {
    const details =
      typeof data.details === "string"
        ? data.details
        : data.details
          ? JSON.stringify(data.details)
          : "";
    const status = data.status || response.status;
    const url = data.url ? ` URL: ${data.url}` : "";
    const raw =
      data.raw && !details
        ? ` Raw: ${JSON.stringify(data.raw).slice(0, 500)}`
        : "";

    throw new Error(
      `${data.error || `Request failed with status ${status}`} ` +
        `(status ${status}).${details ? ` Details: ${details}` : ""}${url}${raw}`
    );
  }

  return data;
}

const STOP_WORDS = new Set([
  "about",
  "again",
  "also",
  "and",
  "are",
  "can",
  "case",
  "cases",
  "compared",
  "for",
  "from",
  "how",
  "into",
  "last",
  "like",
  "list",
  "longer",
  "most",
  "our",
  "show",
  "taking",
  "than",
  "the",
  "this",
  "tool",
  "tools",
  "what",
  "where",
  "why",
  "with",
  "would",
]);

const PROMPT_FIELD_HINTS = [
  "prompt",
  "query",
  "question",
  "message",
  "input",
  "keyword",
  "keywords",
  "text",
  "request",
  "instruction",
  "search",
  "term",
  "terms",
  "ask",
  "natural",
  "description",
];

function normalizeTokens(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter((token) => token.length > 2 && !STOP_WORDS.has(token));
}

function isPromptLikeField(name) {
  const lowerName = String(name || "").toLowerCase();
  return PROMPT_FIELD_HINTS.some((hint) => lowerName.includes(hint));
}

function chooseSchema(schema) {
  if (!schema) return {};
  if (Array.isArray(schema.anyOf)) {
    return schema.anyOf.find((item) => item.type !== "null") || schema.anyOf[0];
  }
  if (Array.isArray(schema.oneOf)) {
    return schema.oneOf.find((item) => item.type !== "null") || schema.oneOf[0];
  }
  return schema;
}

function getSchemaType(schema) {
  const chosen = chooseSchema(schema);

  if (Array.isArray(chosen.type)) {
    return chosen.type.find((type) => type !== "null") || chosen.type[0];
  }

  if (chosen.type) return chosen.type;
  if (chosen.properties) return "object";
  if (chosen.items) return "array";
  if (chosen.enum?.length) return typeof chosen.enum[0];
  return undefined;
}

function buildArgumentValue(fieldName, schema, userMessage, depth = 0) {
  const chosen = chooseSchema(schema);
  const type = getSchemaType(chosen);
  const lowerName = String(fieldName || "").toLowerCase();

  if (Object.prototype.hasOwnProperty.call(chosen, "default")) {
    return chosen.default;
  }

  if (Object.prototype.hasOwnProperty.call(chosen, "const")) {
    return chosen.const;
  }

  if (Array.isArray(chosen.enum) && chosen.enum.length) {
    return chosen.enum[0];
  }

  if (type === "object") {
    if (depth > 3) return {};

    const properties = chosen.properties || {};
    const required = new Set(chosen.required || []);

    return Object.fromEntries(
      Object.entries(properties)
        .filter(([name, propertySchema]) => {
          return (
            required.has(name) ||
            isPromptLikeField(name) ||
            Object.prototype.hasOwnProperty.call(
              chooseSchema(propertySchema),
              "default"
            )
          );
        })
        .map(([name, propertySchema]) => [
          name,
          buildArgumentValue(name, propertySchema, userMessage, depth + 1),
        ])
    );
  }

  if (type === "array") return [];

  if (type === "number" || type === "integer") {
    if (
      lowerName.includes("limit") ||
      lowerName.includes("count") ||
      lowerName.includes("max") ||
      lowerName.includes("size")
    ) {
      return 10;
    }

    return 0;
  }

  if (type === "boolean") return false;

  if (type === "string" || !type) {
    if (isPromptLikeField(fieldName)) return userMessage;
    return "";
  }

  return null;
}

function buildToolArguments(tool, userMessage) {
  const args = buildArgumentValue("", tool?.inputSchema || {}, userMessage);
  if (!args || Array.isArray(args) || typeof args !== "object") return {};
  return args;
}

function inferToolFromMessage(userMessage, availableTools) {
  if (!availableTools.length) return null;

  const messageTokens = normalizeTokens(userMessage);
  const normalizedMessage = messageTokens.join(" ");

  const rankedTools = availableTools
    .map((tool, index) => {
      const toolTokens = normalizeTokens(
        `${tool.name} ${tool.description || ""}`
      );
      const toolTokenSet = new Set(toolTokens);
      let score = 0;

      messageTokens.forEach((token) => {
        if (toolTokenSet.has(token)) score += 3;
        if (tool.name?.toLowerCase().includes(token)) score += 2;
        if (tool.description?.toLowerCase().includes(token)) score += 1;
      });

      if (normalizedMessage && tool.name) {
        const readableToolName = normalizeTokens(tool.name).join(" ");
        if (normalizedMessage.includes(readableToolName)) score += 6;
      }

      if (tool.inputSchema?.properties) {
        Object.keys(tool.inputSchema.properties).forEach((fieldName) => {
          if (isPromptLikeField(fieldName)) score += 1;
        });
      }

      return { tool, score, index };
    })
    .sort((a, b) => b.score - a.score || a.index - b.index);

  if (rankedTools[0].score > 0 || availableTools.length === 1) {
    return rankedTools[0].tool;
  }

  return null;
}

function truncateText(text, maxLength = 80) {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 3)}...`;
}

function findToolByName(toolName, availableTools) {
  const normalizedToolName = String(toolName || "").trim().toLowerCase();
  return availableTools.find(
    (tool) => tool.name?.toLowerCase() === normalizedToolName
  );
}

function getDiagnosticTools(mcpTools) {
  const toolsByName = new Map();

  PROCESS_COPILOT_TOOL_REFERENCE.forEach((tool) => {
    toolsByName.set(tool.name, tool);
  });

  mcpTools.forEach((tool) => {
    toolsByName.set(tool.name, {
      ...tool,
      source: "mcp",
    });
  });

  return Array.from(toolsByName.values()).sort((a, b) =>
    a.name.localeCompare(b.name)
  );
}

function getToolReference(toolName) {
  return findToolByName(toolName, PROCESS_COPILOT_TOOL_REFERENCE);
}

function looksLikeToolName(value) {
  return /^[a-z][a-z0-9]*(?:[_-][a-z0-9]+)+$/i.test(String(value).trim());
}

function createPendingTool(toolName) {
  return {
    name: toolName.trim(),
    inputSchema: {
      type: "object",
      properties: {
        keywords: {
          type: "string",
        },
      },
      required: ["keywords"],
    },
  };
}

function buildKeywordArguments(tool, keywords) {
  const draftedArguments = buildToolArguments(tool, keywords);

  if (Object.keys(draftedArguments).length) {
    return draftedArguments;
  }

  return {
    keywords,
  };
}

function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [data, setData] = useState(loadData);
  const [step, setStep] = useState("projects");

  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [selectedKeyId, setSelectedKeyId] = useState(null);
  const [selectedBotId, setSelectedBotId] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    saveData(data);
  }, [data]);

  const selectedProject = useMemo(() => {
    return data.projects.find((project) => project.id === selectedProjectId);
  }, [data.projects, selectedProjectId]);

  const selectedKey = useMemo(() => {
    return selectedProject?.keys.find((key) => key.id === selectedKeyId);
  }, [selectedProject, selectedKeyId]);

  const selectedBot = useMemo(() => {
    return selectedKey?.bots.find((bot) => bot.id === selectedBotId);
  }, [selectedKey, selectedBotId]);

  function updateData(updater) {
    setData((prev) => {
      const cloned = JSON.parse(JSON.stringify(prev));
      return updater(cloned);
    });
  }

  if (authLoading) {
    return <FullPageLoader />;
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <div className="app-shell">
      <Sidebar
        user={user}
        step={step}
        setStep={setStep}
        selectedProject={selectedProject}
        selectedKey={selectedKey}
        selectedBot={selectedBot}
      />

      <main className="main-panel">
        <TopBar />

        {step === "projects" && (
          <ProjectPage
            projects={data.projects}
            onSelect={(id) => {
              setSelectedProjectId(id);
              setSelectedKeyId(null);
              setSelectedBotId(null);
              setStep("keys");
            }}
            onAdd={(project) => {
              updateData((draft) => {
                draft.projects.push({
                  id: crypto.randomUUID(),
                  keys: [],
                  ...project,
                });
                return draft;
              });
            }}
            onDelete={(id) => {
              updateData((draft) => {
                draft.projects = draft.projects.filter(
                  (project) => project.id !== id
                );
                return draft;
              });

              if (selectedProjectId === id) {
                setSelectedProjectId(null);
                setSelectedKeyId(null);
                setSelectedBotId(null);
                setStep("projects");
              }
            }}
          />
        )}

        {step === "keys" && selectedProject && (
          <ApplicationKeyPage
            project={selectedProject}
            onBack={() => setStep("projects")}
            onSelect={(id) => {
              setSelectedKeyId(id);
              setSelectedBotId(null);
              setStep("bots");
            }}
            onAdd={(key) => {
              updateData((draft) => {
                const project = draft.projects.find(
                  (p) => p.id === selectedProject.id
                );

                project.keys.push({
                  id: crypto.randomUUID(),
                  bots: [],
                  ...key,
                });

                return draft;
              });
            }}
            onDelete={(id) => {
              updateData((draft) => {
                const project = draft.projects.find(
                  (p) => p.id === selectedProject.id
                );

                project.keys = project.keys.filter((key) => key.id !== id);

                return draft;
              });

              if (selectedKeyId === id) {
                setSelectedKeyId(null);
                setSelectedBotId(null);
                setStep("keys");
              }
            }}
          />
        )}

        {step === "bots" && selectedProject && selectedKey && (
          <McpBotPage
            project={selectedProject}
            appKey={selectedKey}
            onBack={() => setStep("keys")}
            onSelect={(id) => {
              setSelectedBotId(id);
              setStep("mcp");
            }}
            onAdd={(bot) => {
              updateData((draft) => {
                const project = draft.projects.find(
                  (p) => p.id === selectedProject.id
                );

                const key = project.keys.find((k) => k.id === selectedKey.id);

                key.bots.push({
                  id: crypto.randomUUID(),
                  ...bot,
                });

                return draft;
              });
            }}
            onDelete={(id) => {
              updateData((draft) => {
                const project = draft.projects.find(
                  (p) => p.id === selectedProject.id
                );

                const key = project.keys.find((k) => k.id === selectedKey.id);
                key.bots = key.bots.filter((bot) => bot.id !== id);

                return draft;
              });

              if (selectedBotId === id) {
                setSelectedBotId(null);
                setStep("bots");
              }
            }}
          />
        )}

        {step === "mcp" && selectedProject && selectedKey && selectedBot && (
          <MainMcpPage
            project={selectedProject}
            appKey={selectedKey}
            bot={selectedBot}
            onBack={() => setStep("bots")}
            onUpdateBot={(updates) => {
              updateData((draft) => {
                const project = draft.projects.find(
                  (p) => p.id === selectedProject.id
                );
                const key = project.keys.find((k) => k.id === selectedKey.id);
                const bot = key.bots.find((b) => b.id === selectedBot.id);

                Object.assign(bot, updates);

                return draft;
              });
            }}
          />
        )}
      </main>
    </div>
  );
}

function FullPageLoader() {
  return <div className="loading">Loading Celonis MCP Studio...</div>;
}

function LoginPage() {
  async function handleLogin() {
    await signInWithPopup(auth, googleProvider);
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <CelonisLogo />

        <p className="eyebrow">Celonis MCP Studio</p>

        <h1>Make MCP work with Celonis.</h1>

        <p className="muted">
          Sign in, create projects, connect application keys, add MCP bots, and
          open a focused MCP console.
        </p>

        <button className="primary-btn" onClick={handleLogin}>
          Continue with Google <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}

function Sidebar({
  user,
  step,
  setStep,
  selectedProject,
  selectedKey,
  selectedBot,
}) {
  const items = [
    {
      id: "projects",
      label: "Projects",
      icon: FolderKanban,
      enabled: true,
    },
    {
      id: "keys",
      label: "Application Keys",
      icon: KeyRound,
      enabled: Boolean(selectedProject),
    },
    {
      id: "bots",
      label: "MCP Bots",
      icon: Bot,
      enabled: Boolean(selectedKey),
    },
    {
      id: "mcp",
      label: "Main MCP Page",
      icon: Sparkles,
      enabled: Boolean(selectedBot),
    },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <CelonisLogo compact />
      </div>

      <nav>
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              disabled={!item.enabled}
              className={cx("nav-item", step === item.id && "active")}
              onClick={() => setStep(item.id)}
            >
              <Icon size={18} />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="user-card">
        {user.photoURL ? (
          <img src={user.photoURL} alt={user.displayName || "User"} />
        ) : (
          <div className="avatar-fallback">
            {user.email?.charAt(0).toUpperCase()}
          </div>
        )}

        <div>
          <strong>{user.displayName || "User"}</strong>
          <span>{user.email}</span>
        </div>
      </div>
    </aside>
  );
}

function CelonisLogo({ compact = false }) {
  return (
    <div className={cx("celonis-logo", compact && "compact")}>
      <img src={CELONIS_LOGO_URL} alt="Celonis" />
    </div>
  );
}

function TopBar() {
  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">Process Intelligence Workspace</p>
        <h2>Celonis MCP Control Center</h2>
      </div>

      <button className="ghost-btn" onClick={() => signOut(auth)}>
        <LogOut size={16} />
        Sign out
      </button>
    </header>
  );
}

function ProjectPage({ projects, onSelect, onAdd, onDelete }) {
  const [name, setName] = useState("");
  const [regionUrl, setRegionUrl] = useState("");

  function handleSubmit() {
    if (!name.trim() || !regionUrl.trim()) return;

    onAdd({
      name: name.trim(),
      regionUrl: regionUrl.trim(),
    });

    setName("");
    setRegionUrl("");
  }

  return (
    <Page
      title="Choose or add project"
      subtitle="Create a project for each Celonis team, client, or environment."
    >
      <GridList
        items={projects}
        icon={FolderKanban}
        onSelect={onSelect}
        onDelete={onDelete}
        getSubtitle={(project) => project.regionUrl}
      />

      <FormCard title="Add project" onSubmit={handleSubmit}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Project name"
          required
        />

        <input
          value={regionUrl}
          onChange={(e) => setRegionUrl(e.target.value)}
          placeholder="Celonis base URL"
          required
        />
      </FormCard>
    </Page>
  );
}

function ApplicationKeyPage({ project, onBack, onSelect, onAdd, onDelete }) {
  const [name, setName] = useState("");
  const [realKey, setRealKey] = useState("");
  const [authScheme, setAuthScheme] = useState("AppKey");

  function maskKey(key) {
    if (!key) return "Missing";
    if (key.length <= 8) return "••••";
    return `•••• •••• ${key.slice(-4)}`;
  }

  function handleSubmit() {
    if (!name.trim() || !realKey.trim()) return;

    onAdd({
      name: name.trim(),
      realKey: realKey.trim(),
      maskedKey: maskKey(realKey.trim()),
      authScheme,
    });

    setName("");
    setRealKey("");
  }

  return (
    <Page
      title="Choose or add application key"
      subtitle={`Project: ${project.name}`}
      onBack={onBack}
    >
      <SecurityNote />

      <GridList
        items={project.keys}
        icon={KeyRound}
        onSelect={onSelect}
        onDelete={onDelete}
        getSubtitle={(key) => key.maskedKey}
      />

      <FormCard title="Add application key" onSubmit={handleSubmit}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Key name, for example Dev Application Key"
          required
        />

        <input
          type="password"
          value={realKey}
          onChange={(e) => setRealKey(e.target.value)}
          placeholder="Paste Celonis application key"
          required
        />

        <select
          value={authScheme}
          onChange={(e) => setAuthScheme(e.target.value)}
        >
          <option value="AppKey">Application key</option>
          <option value="Bearer">User API key / Bearer token</option>
        </select>

        <p className="small-warning">
          For local testing, this key is used by the backend request. For team
          production use, move this to Secret Manager.
        </p>
      </FormCard>
    </Page>
  );
}

function McpBotPage({ project, appKey, onBack, onSelect, onAdd, onDelete }) {
  const [name, setName] = useState("");
  const [mcpUrl, setMcpUrl] = useState("");
  const [copilotApiUrl, setCopilotApiUrl] = useState("");
  const [description, setDescription] = useState("");

  function handleSubmit() {
    if (!name.trim() || !mcpUrl.trim()) return;

    onAdd({
      name: name.trim(),
      mcpUrl: mcpUrl.trim(),
      copilotApiUrl: copilotApiUrl.trim(),
      description: description.trim() || "Celonis MCP assistant",
    });

    setName("");
    setMcpUrl("");
    setCopilotApiUrl("");
    setDescription("");
  }

  return (
    <Page
      title="Choose or add MCP bot"
      subtitle={`${project.name} / ${appKey.name}`}
      onBack={onBack}
    >
      <GridList
        items={appKey.bots}
        icon={Bot}
        onSelect={onSelect}
        onDelete={onDelete}
        getSubtitle={(bot) =>
          bot.copilotApiUrl ? "MCP + Process Copilot API" : bot.mcpUrl
        }
      />

      <FormCard title="Add MCP bot" onSubmit={handleSubmit}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Bot name"
          required
        />

        <input
          value={mcpUrl}
          onChange={(e) => setMcpUrl(e.target.value)}
          placeholder="MCP server URL"
          required
        />

        <input
          value={copilotApiUrl}
          onChange={(e) => setCopilotApiUrl(e.target.value)}
          placeholder="Process Copilot external API URL, optional"
        />

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Bot purpose"
        />
      </FormCard>
    </Page>
  );
}

function MainMcpPage({ project, appKey, bot, onBack, onUpdateBot }) {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: `Hi, I am ready to help you analyze ${project.name}. Ask a business question about delays, bottlenecks, rework, trends, or improvement opportunities.`,
    },
  ]);
  const [isSending, setIsSending] = useState(false);

  const [tools, setTools] = useState([]);
  const [selectedTool, setSelectedTool] = useState("");
  const [toolArguments, setToolArguments] = useState("{}");
  const [lastUserQuestion, setLastUserQuestion] = useState("");
  const [pendingKeywordTool, setPendingKeywordTool] = useState(null);
  const [copilotConversationId, setCopilotConversationId] = useState(null);
  const [copilotApiDraft, setCopilotApiDraft] = useState(
    bot.copilotApiUrl || ""
  );
  const [diagnosticHint, setDiagnosticHint] = useState(
    "Ask a question and this panel will draft the likely MCP tool call."
  );
  const messagesEndRef = useRef(null);

  const suggestedQuestions = [
    "Where are our biggest process bottlenecks?",
    "Why are cases taking longer than expected?",
    "What changed this month compared to last month?",
    "Summarize the top improvement opportunities for leadership.",
  ];
  const hasStartedChat = messages.some((item) => item.role === "user");
  const diagnosticTools = useMemo(() => getDiagnosticTools(tools), [tools]);
  const selectedDiagnosticTool = findToolByName(selectedTool, diagnosticTools);
  const selectedToolReference = getToolReference(selectedTool);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: "end" });
  }, [messages, isSending]);

  useEffect(() => {
    setCopilotApiDraft(bot.copilotApiUrl || "");
    setCopilotConversationId(null);
  }, [bot.id, bot.copilotApiUrl]);

  function autofillDiagnostics(userMessage, availableTools) {
    const inferredTool = inferToolFromMessage(userMessage, availableTools);

    if (!inferredTool) {
      setDiagnosticHint(
        "No clear MCP tool match yet. Try loading tools or refine the question."
      );
      return;
    }

    const draftedArguments = buildToolArguments(inferredTool, userMessage);

    setSelectedTool(inferredTool.name);
    setToolArguments(JSON.stringify(draftedArguments, null, 2));
    setDiagnosticHint(
      `Auto-filled from latest question: ${truncateText(userMessage)}`
    );
  }

  function handleToolSelect(toolName) {
    setSelectedTool(toolName);

    const tool = findToolByName(toolName, diagnosticTools);
    if (!tool) return;

    const draftedArguments = buildToolArguments(tool, lastUserQuestion);
    setToolArguments(JSON.stringify(draftedArguments, null, 2));
    setDiagnosticHint(
      lastUserQuestion
        ? `Re-drafted using: ${truncateText(lastUserQuestion)}`
        : "Drafted from the selected tool schema."
    );
  }

  function maybeGetTypedTool(userMessage) {
    const exactTool = findToolByName(userMessage, diagnosticTools);

    if (exactTool) {
      return exactTool;
    }

    if (looksLikeToolName(userMessage)) {
      return createPendingTool(userMessage);
    }

    return null;
  }

  function saveCopilotApiUrl() {
    const trimmedUrl = copilotApiDraft.trim();
    onUpdateBot({ copilotApiUrl: trimmedUrl });
    setCopilotConversationId(null);
    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        text: trimmedUrl
          ? "Process Copilot API link saved. I will use it for business answers once Celonis authorizes this key."
          : "Process Copilot API removed. I will use the MCP tool bridge only.",
      },
    ]);
  }

  async function loadTools() {
    try {
      const data = await requestJson("/api/mcp/tools", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          appKey,
          bot,
        }),
      });

      if (Array.isArray(data.tools)) {
        setTools(data.tools);
        setDiagnosticHint(`Loaded ${data.tools.length} MCP tools.`);

        if (lastUserQuestion) {
          autofillDiagnostics(lastUserQuestion, getDiagnosticTools(data.tools));
        }
      } else {
        setDiagnosticHint(data.error || "No tools were returned.");
      }
    } catch (error) {
      setDiagnosticHint(`Tool loading failed: ${error.message}`);
    }
  }

  async function sendMessage(nextMessage = message) {
    if (!nextMessage.trim() || isSending) return;

    const userMessage = nextMessage.trim();

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        text: userMessage,
      },
    ]);

    setMessage("");
    setLastUserQuestion(userMessage);

    if (pendingKeywordTool) {
      const draftedArguments = buildKeywordArguments(
        pendingKeywordTool,
        userMessage
      );

      setSelectedTool(pendingKeywordTool.name);
      setToolArguments(JSON.stringify(draftedArguments, null, 2));
      setDiagnosticHint(
        `Auto-filled ${pendingKeywordTool.name} with key words: ${truncateText(
          userMessage
        )}`
      );
      setPendingKeywordTool(null);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Thanks. I filled the technical diagnostics with those key words.",
        },
      ]);
      return;
    }

    const typedTool = maybeGetTypedTool(userMessage);

    if (typedTool) {
      setSelectedTool(typedTool.name);
      setToolArguments(
        JSON.stringify(buildKeywordArguments(typedTool, ""), null, 2)
      );
      setPendingKeywordTool(typedTool);
      setDiagnosticHint(
        `Selected ${typedTool.name}. Waiting for key words from the chat.`
      );

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "please enter the key words",
        },
      ]);
      return;
    }

    setIsSending(true);

    try {
      const usesProcessCopilot = Boolean(bot.copilotApiUrl);
      const data = await requestJson(
        usesProcessCopilot
          ? "/api/copilot/chat"
          : "/api/mcp/chat",
        {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
          conversationId: usesProcessCopilot ? copilotConversationId : null,
          project,
          appKey,
          bot,
        }),
        }
      );

      const availableTools = Array.isArray(data.tools)
        ? getDiagnosticTools(data.tools)
        : diagnosticTools;

      if (data.conversationId) {
        setCopilotConversationId(data.conversationId);
      }

      if (data.calledTool) {
        setSelectedTool(data.calledTool);
        setToolArguments(JSON.stringify(data.toolArguments || {}, null, 2));
        setDiagnosticHint(`Backend called MCP tool: ${data.calledTool}`);
      }

      if (Array.isArray(data.tools)) {
        setTools(data.tools);
      }

      if (availableTools.length && !data.calledTool) {
        autofillDiagnostics(userMessage, availableTools);
      }

      const assistantReply =
        data.reply || data.error || "No response from backend.";
      const structuredOutput =
        data.structuredOutput && typeof data.structuredOutput === "object"
          ? `\n\nStructured output:\n${JSON.stringify(
              data.structuredOutput,
              null,
              2
            )}`
          : "";

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `${assistantReply}${structuredOutput}`,
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `Backend connection failed: ${error.message}`,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  async function callSelectedTool() {
    if (!selectedTool) {
      alert("Select a tool first.");
      return;
    }

    const selectedMcpTool = findToolByName(selectedTool, tools);

    if (!selectedMcpTool) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text:
            `${selectedTool} is a Process Copilot tool reference from the Celonis documentation. ` +
            "It is activated in the Copilot YAML configuration and then used by Process Copilot during chat; it is not directly callable through the MCP tool endpoint.",
        },
      ]);
      return;
    }

    let parsedArguments = {};

    try {
      parsedArguments = JSON.parse(toolArguments || "{}");
    } catch {
      alert("Tool arguments must be valid JSON.");
      return;
    }

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        text: `Calling tool: ${selectedTool}\nArguments:\n${JSON.stringify(
          parsedArguments,
          null,
          2
        )}`,
      },
    ]);

    try {
      const data = await requestJson("/api/mcp/call-tool", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          appKey,
          bot,
          toolName: selectedTool,
          toolArguments: parsedArguments,
        }),
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.reply || data.error || "No response from tool.",
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `Tool call failed: ${error.message}`,
        },
      ]);
    }
  }

  return (
    <Page
      title="Process Intelligence Assistant"
      subtitle={`${project.name} / ${bot.name}`}
      onBack={onBack}
      className="assistant-page"
    >
      <div className="mcp-layout">
        <section className={cx("chatgpt-panel", hasStartedChat && "chat-started")}>
          {!hasStartedChat && (
            <div className="chatgpt-header">
              <div className="celonis-sticker" aria-label="Celonis assistant">
                <img src={CELONIS_LOGO_URL} alt="" />
                <span />
              </div>
              <h3>What would you like to understand?</h3>
              <div className="prompt-grid">
                {suggestedQuestions.map((question) => (
                  <button
                    className="prompt-card"
                    key={question}
                    onClick={() => sendMessage(question)}
                    disabled={isSending}
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="chatgpt-messages">
            {messages.map((item, index) => (
              <div key={index} className={cx("message-row", item.role)}>
                <div className="message-avatar">
                  {item.role === "assistant" ? "C" : "You"}
                </div>

                <div className="message-content">
                  {item.text}
                </div>
              </div>
            ))}
            {isSending && (
              <div className="message-row assistant">
                <div className="message-avatar">C</div>
                <div className="message-content thinking">Analyzing...</div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chatgpt-composer">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder={
                pendingKeywordTool
                  ? `Enter key words for ${pendingKeywordTool.name}`
                  : "Ask about bottlenecks, root causes, trends, or improvement ideas"
              }
              rows={1}
            />

            <button
              className="primary-icon"
              onClick={() => sendMessage()}
              disabled={isSending || !message.trim()}
              aria-label="Send message"
            >
              <Send size={18} />
            </button>
          </div>
        </section>

        <aside className="details-panel assistant-context">
          <h3>Workspace</h3>

          <p>
            <strong>Celonis workspace</strong>
            <br />
            {project.regionUrl}
          </p>

          <p>
            <strong>Assistant</strong>
            <br />
            {bot.name}
          </p>

          <p>
            <strong>Connection</strong>
            <br />
            {bot.copilotApiUrl
              ? "Process Copilot API + MCP bridge"
              : "Secure Celonis MCP bridge"}
          </p>

          <div className="connection-form">
            <label>
              <span>Process Copilot API</span>
              <input
                value={copilotApiDraft}
                onChange={(e) => setCopilotApiDraft(e.target.value)}
                placeholder="Paste external API URL"
              />
            </label>

            <button className="primary-btn" onClick={saveCopilotApiUrl}>
              Save API Link
            </button>
          </div>

          <hr />

          <details className="diagnostics-panel">
            <summary>Technical diagnostics and Copilot tools</summary>

            <p className="diagnostic-hint">{diagnosticHint}</p>

            <p>
              <strong>Copilot tool model</strong>
              <br />
              Process Copilot tools are activated in{" "}
              <code>agentConfigurationPrompt.tools</code>.{" "}
              <a href={COPILOT_TOOLS_DOC_URL} target="_blank" rel="noreferrer">
                Open reference
              </a>
            </p>

            <p>
              <strong>MCP URL</strong>
              <br />
              {bot.mcpUrl}
            </p>

            <p>
              <strong>App key</strong>
              <br />
              {appKey.maskedKey}
              <br />
              MCP uses Bearer authentication. Process Copilot API uses{" "}
              {appKey.authScheme || "AppKey"}.
            </p>

            <button className="primary-btn" onClick={loadTools}>
              Load Tools
            </button>

            <select
              value={selectedTool}
              onChange={(e) => handleToolSelect(e.target.value)}
            >
              <option value="">Select diagnostic tool</option>
              {diagnosticTools.map((tool) => (
                <option key={tool.name} value={tool.name}>
                  {tool.name}{" "}
                  {tool.source === "mcp" ? "(MCP)" : "(Copilot reference)"}
                </option>
              ))}
            </select>
            {selectedTool && (
              <div className="tool-schema-box">
                <strong>
                  {selectedDiagnosticTool?.source === "mcp"
                    ? "MCP input schema"
                    : "Process Copilot tool reference"}
                </strong>
                {selectedDiagnosticTool?.description && (
                  <p>{selectedDiagnosticTool.description}</p>
                )}
                {selectedDiagnosticTool?.availability && (
                  <p>
                    <strong>Availability:</strong>{" "}
                    {selectedDiagnosticTool.availability}
                  </p>
                )}
                <pre>
                  {JSON.stringify(
                    selectedDiagnosticTool?.inputSchema || {},
                    null,
                    2
                  )}
                </pre>
              </div>
            )}

            {selectedToolReference && (
              <div className="tool-schema-box">
                <strong>YAML activation snippet</strong>
                <pre>{`tools:\n  ${selectedToolReference.copilotConfig.replace(
                  /\n/g,
                  "\n  "
                )}`}</pre>
              </div>
            )}

            <textarea
              rows={8}
              value={toolArguments}
              onChange={(e) => setToolArguments(e.target.value)}
              placeholder='{"key": "value"}'
            />

            <button className="primary-btn" onClick={callSelectedTool}>
              {selectedDiagnosticTool?.source === "mcp"
                ? "Call Selected MCP Tool"
                : "Explain Copilot Tool"}
            </button>
          </details>
        </aside>
      </div>
    </Page>
  );
}

function Page({ title, subtitle, children, onBack, className }) {
  return (
    <div className={cx("page", className)}>
      {onBack && (
        <button className="back-btn" onClick={onBack}>
          ← Back
        </button>
      )}

      <div className="page-heading">
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>

      {children}
    </div>
  );
}

function GridList({ items, icon: Icon, onSelect, onDelete, getSubtitle }) {
  if (!items.length) {
    return <div className="empty-state">Nothing added yet. Add one below.</div>;
  }

  return (
    <div className="grid-list">
      {items.map((item) => (
        <button
          className="select-card"
          key={item.id}
          onClick={() => onSelect(item.id)}
        >
          <Icon size={24} />

          <div>
            <strong>{item.name}</strong>
            <span>{getSubtitle(item)}</span>
          </div>

          {onDelete && (
            <span
              role="button"
              tabIndex={0}
              className="delete-card-btn"
              aria-label={`Delete ${item.name}`}
              onClick={(event) => {
                event.stopPropagation();
                if (window.confirm(`Delete "${item.name}"?`)) {
                  onDelete(item.id);
                }
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  event.stopPropagation();
                  if (window.confirm(`Delete "${item.name}"?`)) {
                    onDelete(item.id);
                  }
                }
              }}
            >
              <Trash2 size={16} />
            </span>
          )}

          <ChevronRight size={18} />
        </button>
      ))}
    </div>
  );
}

function FormCard({ title, children, onSubmit }) {
  return (
    <form
      className="form-card"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <h3>
        <Plus size={18} />
        {title}
      </h3>

      {children}

      <button className="primary-btn" type="submit">
        Add
      </button>
    </form>
  );
}

function SecurityNote() {
  return (
    <div className="security-note">
      <ShieldCheck size={20} />

      <span>
        For production, store the real application key in a backend vault or
        Secret Manager, not in React or localStorage.
      </span>
    </div>
  );
}

export default App;
