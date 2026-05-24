import { useMemo, useState } from "react";

const CELONIS_URL =
  "https://celonis-9ikthi.eu-1.celonis.cloud/studio-copilot/api/v1/mcp-servers/mcp/a5b78008-03b5-4b38-af6c-65a7989a6923";

const mockTools = [
  { name: "list_assets", type: "Read-only", status: "Enabled" },
  { name: "get_data_models", type: "Read-only", status: "Enabled" },
  { name: "query_process_context", type: "Read-only", status: "Enabled" },
  { name: "inspect_analysis", type: "Read-only", status: "Enabled" },
];

const mockAssets = [
  { name: "Order Management", type: "Process", updated: "Recently" },
  { name: "Purchase-to-Pay", type: "Data Model", updated: "Recently" },
  { name: "ITSM Service Desk", type: "Analysis", updated: "Recently" },
];

function CelonisLogo() {
  return (
    <div className="logoWrap">
      <div className="logoMark">
        <div className="logoRing" />
      </div>
      <div>
        <div className="logoText">Celonis</div>
        <div className="logoSub">MCP Workspace</div>
      </div>
    </div>
  );
}

function DarkPill({ children }) {
  return <span className="darkPill">{children}</span>;
}

function LightPill({ children, variant = "blue" }) {
  return <span className={`lightPill ${variant}`}>{children}</span>;
}

function Card({ title, icon, children }) {
  return (
    <section className="card">
      <h2>
        <span>{icon}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function App() {
  const [celonisUrl, setCelonisUrl] = useState(CELONIS_URL);
  const [appKey, setAppKey] = useState("");
  const [prompt, setPrompt] = useState(
    "Use Celonis MCP and show me available data models."
  );
  const [isTesting, setIsTesting] = useState(false);
  const [logs, setLogs] = useState([
    {
      title: "Local bridge waiting",
      description:
        "Start the local Node backend bridge to connect this browser UI with Claude CLI.",
    },
    {
      title: "Secrets stay server-side",
      description:
        "Do not store the Celonis Application Key inside frontend code or localStorage.",
    },
  ]);

  const maskedKey = useMemo(() => {
    if (!appKey) return "No key entered";
    if (appKey.length <= 10) return "••••••••";
    return `${appKey.slice(0, 4)}••••••••${appKey.slice(-4)}`;
  }, [appKey]);

  function addLog(title, description) {
    setLogs((current) => [{ title, description }, ...current].slice(0, 6));
  }

  async function testConnection() {
    setIsTesting(true);
    addLog(
      "Testing connection",
      "Checking local backend bridge and Claude MCP configuration."
    );

    try {
      const response = await fetch("http://localhost:8787/api/mcp/status");
      const data = await response.json();

      if (data.ok) {
        addLog(
          "MCP status received",
          data.output || "Claude MCP list returned successfully."
        );
      } else {
        addLog("MCP status failed", data.error || "Backend returned an error.");
      }
    } catch (error) {
      addLog(
        "Backend not running",
        "Start backend/server.mjs first, then test again."
      );
    } finally {
      setIsTesting(false);
    }
  }

  async function sendPrompt() {
    addLog("Prompt sent", prompt || "No prompt provided.");

    try {
      const response = await fetch("http://localhost:8787/api/claude/prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const data = await response.json();

      if (data.ok) {
        addLog("Claude response", data.output || "Claude returned an empty response.");
      } else {
        addLog("Claude call failed", data.error || "Backend returned an error.");
      }
    } catch (error) {
      addLog(
        "Backend not running",
        "Start backend/server.mjs first, then send the prompt again."
      );
    }
  }

  return (
    <main>
      <style>{css}</style>

      <header className="hero">
        <div className="glow glowOne" />
        <div className="glow glowTwo" />

        <div className="container heroInner">
          <nav>
            <CelonisLogo />
            <div className="pillGroup">
              <DarkPill>Local Claude</DarkPill>
              <DarkPill>Celonis MCP</DarkPill>
              <DarkPill>Read-only</DarkPill>
            </div>
          </nav>

          <div className="heroGrid">
            <div>
              <p className="eyebrow">
                Execution management meets local AI tooling
              </p>
              <h1>Claude + Celonis MCP Control Center</h1>
              <p className="heroCopy">
                A secure local workspace for asking Claude Code to inspect
                Celonis process assets, tools, data models, and analyses through
                your configured MCP server.
              </p>
            </div>

            <div className="terminalCard">
              <h3>Backend bridge command</h3>
              <pre>node server.mjs</pre>
              <p>
                The browser calls a local backend. The backend calls Claude CLI
                and keeps Celonis credentials out of the frontend.
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="container content">
        <section className="grid topGrid">
          <Card title="Ask Claude with Celonis MCP" icon="🤖">
            <textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
            />

            <div className="actions">
              <button className="primary" onClick={sendPrompt}>
                Send to Claude
              </button>

              <button className="secondary" onClick={testConnection}>
                {isTesting ? "Testing..." : "Test MCP Connection"}
              </button>
            </div>
          </Card>

          <Card title="Connection status" icon="🛡️">
            <div className="statusBox">
              <div>
                <strong>Claude local</strong>
                <p>Connected through the local backend bridge.</p>
              </div>
              <LightPill>Local</LightPill>
            </div>

            <div className="statusBox">
              <div>
                <strong>Celonis MCP</strong>
                <p>Status comes from Claude MCP list.</p>
              </div>
              <LightPill variant="cyan">Read-only</LightPill>
            </div>
          </Card>
        </section>

        <section className="grid twoGrid">
          <Card title="Configuration" icon="🔐">
            <label>
              <span>Celonis MCP URL</span>
              <input
                value={celonisUrl}
                onChange={(event) => setCelonisUrl(event.target.value)}
              />
            </label>

            <label>
              <span>Application Key</span>
              <input
                type="password"
                value={appKey}
                onChange={(event) => setAppKey(event.target.value)}
                placeholder="Keep this server-side in production"
              />
            </label>

            <p className="hint">Preview: {maskedKey}</p>
          </Card>

          <Card title="Available MCP tools" icon="🧰">
            <div className="tableWrap">
              <table>
                <thead>
                  <tr>
                    <th>Tool</th>
                    <th>Type</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {mockTools.map((tool) => (
                    <tr key={tool.name}>
                      <td>{tool.name}</td>
                      <td>{tool.type}</td>
                      <td>
                        <LightPill variant="green">{tool.status}</LightPill>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </section>

        <section className="grid twoGrid">
          <Card title="Celonis assets" icon="🔎">
            <div className="assetList">
              {mockAssets.map((asset) => (
                <div className="asset" key={asset.name}>
                  <div>
                    <strong>{asset.name}</strong>
                    <p>{asset.type}</p>
                  </div>
                  <LightPill>{asset.updated}</LightPill>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Activity log" icon="🖥️">
            <div className="logList">
              {logs.map((log, index) => (
                <div className="log" key={`${log.title}-${index}`}>
                  <strong>{log.title}</strong>
                  <p>{log.description}</p>
                </div>
              ))}
            </div>
          </Card>
        </section>
      </div>
    </main>
  );
}

const css = `
  :root {
    --navy: #071D49;
    --blue: #0072CE;
    --cyan: #00B3E6;
    --light: #F5F9FC;
    --soft: #E8F7FF;
    --text: #071D49;
    --muted: #617089;
    --border: #DDE8F0;
  }

  * {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    display: block;
    place-items: initial;
    min-width: 0;
    font-family: Inter, ui-sans-serif, system-ui, -apple-system,
      BlinkMacSystemFont, "Segoe UI", sans-serif;
    background: var(--light);
    color: var(--text);
  }

  main {
    min-height: 100vh;
  }

  .container {
    width: min(1180px, calc(100% - 40px));
    margin: 0 auto;
  }

  .hero {
    position: relative;
    overflow: hidden;
    background: var(--navy);
    color: white;
  }

  .glow {
    position: absolute;
    border-radius: 999px;
    filter: blur(70px);
    opacity: 0.33;
  }

  .glowOne {
    width: 360px;
    height: 360px;
    background: var(--cyan);
    top: -120px;
    right: -120px;
  }

  .glowTwo {
    width: 320px;
    height: 320px;
    background: var(--blue);
    bottom: -140px;
    left: 30%;
  }

  .heroInner {
    position: relative;
    padding: 28px 0 74px;
  }

  nav {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    margin-bottom: 58px;
  }

  .logoWrap {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .logoMark {
    display: grid;
    place-items: center;
    width: 48px;
    height: 48px;
    border-radius: 18px;
    background: var(--cyan);
    box-shadow: 0 16px 40px rgba(0, 179, 230, 0.25);
  }

  .logoRing {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    border: 6px solid white;
  }

  .logoText {
    font-size: 22px;
    font-weight: 900;
    letter-spacing: -0.04em;
  }

  .logoSub {
    margin-top: 2px;
    color: #A7E9FF;
    font-size: 11px;
    letter-spacing: 0.24em;
    text-transform: uppercase;
    font-weight: 700;
  }

  .pillGroup {
    display: flex;
    flex-wrap: wrap;
    gap: 9px;
  }

  .darkPill {
    border: 1px solid rgba(167, 233, 255, 0.38);
    background: rgba(255, 255, 255, 0.09);
    color: #DFF8FF;
    padding: 8px 12px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
    backdrop-filter: blur(12px);
  }

  .heroGrid {
    display: grid;
    grid-template-columns: 1.25fr 0.75fr;
    gap: 34px;
    align-items: center;
  }

  .eyebrow {
    display: inline-flex;
    padding: 9px 14px;
    border-radius: 999px;
    border: 1px solid rgba(167, 233, 255, 0.38);
    background: rgba(255, 255, 255, 0.09);
    color: #C8F3FF;
    font-size: 13px;
    font-weight: 700;
  }

  h1 {
    margin: 22px 0 0;
    font-size: clamp(38px, 6vw, 68px);
    line-height: 0.95;
    letter-spacing: -0.06em;
    max-width: 820px;
  }

  .heroCopy {
    max-width: 680px;
    color: #D7EAFF;
    font-size: 17px;
    line-height: 1.8;
  }

  .terminalCard {
    padding: 24px;
    border-radius: 30px;
    border: 1px solid rgba(255, 255, 255, 0.18);
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(14px);
    box-shadow: 0 20px 80px rgba(0, 0, 0, 0.25);
  }

  .terminalCard h3 {
    margin: 0 0 14px;
    font-size: 18px;
  }

  pre {
    margin: 0;
    white-space: pre-wrap;
    border-radius: 18px;
    background: #03122F;
    color: #BDF2FF;
    padding: 16px;
    font-family: "SFMono-Regular", Consolas, monospace;
  }

  .terminalCard p {
    color: #D7EAFF;
    line-height: 1.6;
  }

  .content {
    margin-top: -36px;
    position: relative;
    padding-bottom: 42px;
  }

  .grid {
    display: grid;
    gap: 24px;
    margin-bottom: 24px;
  }

  .topGrid {
    grid-template-columns: 2fr 1fr;
  }

  .twoGrid {
    grid-template-columns: 1fr 1fr;
  }

  .card {
    background: white;
    border: 1px solid var(--border);
    border-radius: 30px;
    padding: 24px;
    box-shadow: 0 22px 60px rgba(7, 29, 73, 0.08);
  }

  .card h2 {
    margin: 0 0 18px;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 20px;
    letter-spacing: -0.02em;
  }

  textarea {
    width: 100%;
    min-height: 164px;
    resize: vertical;
    border: 1px solid var(--border);
    border-radius: 24px;
    padding: 16px;
    background: #F8FBFD;
    color: var(--text);
    font: inherit;
    outline: none;
  }

  textarea:focus,
  input:focus {
    border-color: var(--cyan);
    box-shadow: 0 0 0 4px rgba(0, 179, 230, 0.12);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 14px;
  }

  button {
    border: 0;
    border-radius: 18px;
    padding: 12px 18px;
    font-weight: 800;
    cursor: pointer;
    font: inherit;
  }

  .primary {
    background: var(--blue);
    color: white;
  }

  .primary:hover {
    background: #005DA8;
  }

  .secondary {
    background: white;
    color: var(--blue);
    border: 1px solid var(--cyan);
  }

  .secondary:hover {
    background: var(--soft);
  }

  .statusBox {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
    padding: 18px;
    border: 1px solid var(--border);
    border-radius: 24px;
    background: linear-gradient(135deg, #fff, #F0FAFF);
    margin-bottom: 14px;
  }

  .statusBox p,
  .asset p,
  .log p,
  .hint {
    margin: 7px 0 0;
    color: var(--muted);
    font-size: 13px;
    line-height: 1.5;
  }

  label {
    display: block;
    margin-bottom: 16px;
  }

  label span {
    display: block;
    font-weight: 800;
    margin-bottom: 8px;
  }

  input {
    width: 100%;
    border: 1px solid var(--border);
    border-radius: 18px;
    padding: 12px 14px;
    background: #F8FBFD;
    color: var(--text);
    outline: none;
    font: inherit;
  }

  .tableWrap {
    overflow: auto;
    border: 1px solid var(--border);
    border-radius: 24px;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 14px;
  }

  th {
    text-align: left;
    padding: 13px 16px;
    background: var(--soft);
    color: #005DA8;
    text-transform: uppercase;
    font-size: 12px;
    letter-spacing: 0.05em;
  }

  td {
    padding: 14px 16px;
    border-top: 1px solid #EEF3F7;
  }

  td:first-child {
    font-weight: 800;
  }

  .lightPill {
    display: inline-flex;
    white-space: nowrap;
    border-radius: 999px;
    border: 1px solid #B8DCF8;
    background: #E8F7FF;
    color: var(--blue);
    padding: 6px 10px;
    font-size: 12px;
    font-weight: 800;
  }

  .lightPill.cyan {
    border-color: #A7E9FF;
    color: #008CB3;
    background: #E9FBFF;
  }

  .lightPill.green {
    border-color: #BBF7D0;
    color: #047857;
    background: #ECFDF5;
  }

  .assetList,
  .logList {
    display: grid;
    gap: 12px;
  }

  .asset,
  .log {
    border: 1px solid var(--border);
    border-radius: 24px;
    padding: 16px;
    background: linear-gradient(135deg, white, #F8FBFD);
  }

  .asset {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  .log strong,
  .asset strong {
    display: block;
  }

  @media (max-width: 900px) {
    nav,
    .heroGrid,
    .topGrid,
    .twoGrid {
      grid-template-columns: 1fr;
    }

    nav {
      align-items: flex-start;
      flex-direction: column;
    }

    .content {
      margin-top: -22px;
    }
  }
`;