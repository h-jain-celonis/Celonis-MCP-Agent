import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:5174"],
  })
);

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "celonis-mcp-backend",
  });
});

function extractTextFromMcpResult(result) {
  if (!result) return "No MCP response.";

  if (result.structuredContent) {
    return JSON.stringify(result.structuredContent, null, 2);
  }

  if (Array.isArray(result.content)) {
    return result.content
      .map((item) => {
        if (item.type === "text") return item.text;
        return JSON.stringify(item, null, 2);
      })
      .join("\n\n");
  }

  return JSON.stringify(result, null, 2);
}

function isEmptyValue(value) {
  if (value == null) return true;
  if (typeof value === "string") return value.trim() === "";
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === "object") return Object.keys(value).length === 0;
  return false;
}

function tryParseJson(value) {
  if (typeof value !== "string") return value;

  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function extractStructuredMcpPayload(result) {
  if (!result) return null;
  if (result.structuredContent) return result.structuredContent;

  if (Array.isArray(result.content)) {
    const textItem = result.content.find((item) => item.type === "text");
    if (textItem?.text) return tryParseJson(textItem.text);
  }

  return result;
}

function formatMcpReply({ toolName, toolArguments, result }) {
  const payload = extractStructuredMcpPayload(result);

  if (
    payload &&
    typeof payload === "object" &&
    !Array.isArray(payload) &&
    Object.prototype.hasOwnProperty.call(payload, "search_result") &&
    isEmptyValue(payload.search_result)
  ) {
    const keywords =
      toolArguments.keywords ||
      toolArguments.keyword ||
      toolArguments.query ||
      toolArguments.search ||
      toolArguments.question;

    return [
      `I searched Celonis using ${toolName}.`,
      keywords ? `Keywords used: ${keywords}.` : "",
      "I did not find matching data for that search.",
      "Try using a more specific process term, KPI name, object name, table name, or business phrase that exists in your Celonis workspace.",
    ]
      .filter(Boolean)
      .join("\n\n");
  }

  if (isEmptyValue(payload)) {
    return [
      `I ran the Celonis tool ${toolName}, but it returned no data.`,
      "Try rephrasing the question or using more specific keywords from your process, KPI, object, or data model.",
    ].join("\n\n");
  }

  if (Array.isArray(payload)) {
    return `I found ${payload.length} result${payload.length === 1 ? "" : "s"} using ${toolName}.\n\n${JSON.stringify(
      payload,
      null,
      2
    )}`;
  }

  if (payload && typeof payload === "object") {
    return `Here is what I found using ${toolName}:\n\n${JSON.stringify(
      payload,
      null,
      2
    )}`;
  }

  return `Here is what I found using ${toolName}:\n\n${extractTextFromMcpResult(
    result
  )}`;
}

const TOOL_STOP_WORDS = new Set([
  "about",
  "again",
  "also",
  "and",
  "are",
  "can",
  "case",
  "cases",
  "for",
  "from",
  "how",
  "into",
  "last",
  "like",
  "list",
  "most",
  "our",
  "show",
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
  "natural",
  "description",
];

function normalizeTokens(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter((token) => token.length > 2 && !TOOL_STOP_WORDS.has(token));
}

function isPromptLikeField(name) {
  const lowerName = String(name || "").toLowerCase();
  const normalizedName = lowerName.replace(/[^a-z0-9]+/g, "_");

  if (
    normalizedName.includes("result") ||
    normalizedName.includes("output") ||
    normalizedName.includes("response")
  ) {
    return false;
  }

  return PROMPT_FIELD_HINTS.some((hint) => {
    return (
      normalizedName === hint ||
      normalizedName.endsWith(`_${hint}`) ||
      normalizedName.startsWith(`${hint}_`)
    );
  });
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
    return userMessage;
  }

  return null;
}

function buildToolArguments(tool, userMessage) {
  const args = buildArgumentValue("", tool?.inputSchema || {}, userMessage);
  const draftedArgs =
    !args || Array.isArray(args) || typeof args !== "object" ? {} : args;

  if (
    tool?.name === "search_data" &&
    !draftedArgs.keywords &&
    !draftedArgs.keyword &&
    !draftedArgs.query &&
    !draftedArgs.search &&
    !draftedArgs.question
  ) {
    return {
      keywords: userMessage,
    };
  }

  return draftedArgs;
}

function inferToolFromMessage(userMessage, tools) {
  if (!tools.length) return null;

  const messageTokens = normalizeTokens(userMessage);
  const normalizedMessage = messageTokens.join(" ");

  const rankedTools = tools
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

  if (rankedTools[0].score > 0 || tools.length === 1) {
    return rankedTools[0].tool;
  }

  return null;
}

function buildCopilotConversationUrl(copilotApiUrl) {
  const url = new URL(copilotApiUrl);
  const cleanPath = url.pathname.replace(/\/+$/, "");

  if (cleanPath.includes("/conversations")) {
    url.pathname = cleanPath.slice(
      0,
      cleanPath.indexOf("/conversations") + "/conversations".length
    );
  } else {
    url.pathname = `${cleanPath}/conversations`;
  }

  return url;
}

function extractErrorDetails(data, fallback) {
  if (!data) return fallback;
  if (typeof data === "string") return data;
  if (typeof data.message === "string") return data.message;
  if (typeof data.error === "string") return data.error;
  if (typeof data.detail === "string") return data.detail;
  if (typeof data.text === "string") {
    return data.text.replace(/\s+/g, " ").trim().slice(0, 500);
  }

  return JSON.stringify(data);
}

function normalizeErrorMessage(error) {
  if (!error) return "Unknown error";
  if (error.message) return error.message;
  if (error.cause?.message) return error.cause.message;
  return String(error);
}

function explainCopilotFailure({ status, details, authScheme }) {
  if (status === 403) {
    return [
      "Celonis returned HTTP 403, which means the request reached Celonis but this key is not authorized to use this Process Copilot.",
      "Check that External Use / Enable API access is turned on for this Copilot.",
      "Check that the key has access to the Celonis Platform Studio package that contains this Copilot.",
      `Check that this key type is correct: ${authScheme || "AppKey"}. Use AppKey for application keys and Bearer for user API keys.`,
      "If this is an application key, confirm it has been granted the required permissions in Admin & Settings > Applications.",
      "If the key was restricted to Celonis-internal use only, create or use a key that can be called from this local app.",
    ].join(" ");
  }

  if (status === 401) {
    return [
      "Celonis returned HTTP 401, which means the key was not accepted.",
      `Check the key value and key type: ${authScheme || "AppKey"}.`,
    ].join(" ");
  }

  if (status === 404) {
    return [
      "Celonis returned HTTP 404, which usually means the Process Copilot API URL or agent id is wrong.",
      "Copy the URL from the Copilot External Use section again.",
    ].join(" ");
  }

  return details;
}

function getCelonisAuthorizationHeader(appKey) {
  return appKey.authScheme === "Bearer"
    ? `Bearer ${appKey.realKey}`
    : `AppKey ${appKey.realKey}`;
}

function getMcpAuthorizationHeader(appKey) {
  return `Bearer ${appKey.realKey}`;
}

async function connectToMcpServer({ mcpUrl, appKey }) {
  const client = new Client({
    name: "celonis-mcp-ui-client",
    version: "1.0.0",
  });

  const transport = new StreamableHTTPClientTransport(new URL(mcpUrl), {
    requestInit: {
      headers: {
        Authorization: getMcpAuthorizationHeader(appKey),
      },
    },
  });

  await client.connect(transport);

  return { client, transport };
}

app.post("/api/mcp/tools", async (req, res) => {
  let client;
  let transport;

  try {
    const { appKey, bot } = req.body;

    if (!appKey?.realKey) {
      return res.status(400).json({
        error: "Celonis Application Key is missing.",
      });
    }

    if (!bot?.mcpUrl) {
      return res.status(400).json({
        error: "MCP URL is missing.",
      });
    }

    const connection = await connectToMcpServer({
      mcpUrl: bot.mcpUrl,
      appKey,
    });

    client = connection.client;
    transport = connection.transport;

    const toolsResult = await client.listTools();

    res.json({
      tools: toolsResult.tools || [],
    });
  } catch (error) {
    console.error("MCP tools error:", error);

    res.status(500).json({
      error: "Failed to list MCP tools",
      details: error.message,
    });
  } finally {
    try {
      if (transport?.terminateSession) {
        await transport.terminateSession();
      }
      if (client) {
        await client.close();
      }
    } catch {
      // ignore close errors
    }
  }
});

app.post("/api/mcp/chat", async (req, res) => {
  let client;
  let transport;

  try {
    const { message, project, appKey, bot } = req.body;

    if (!message) {
      return res.status(400).json({
        error: "Message is required.",
      });
    }

    if (!project?.regionUrl) {
      return res.status(400).json({
        error: "Celonis Base URL is missing from project.",
      });
    }

    if (!appKey?.realKey) {
      return res.status(400).json({
        error: "Celonis Application Key is missing.",
      });
    }

    if (!bot?.mcpUrl) {
      return res.status(400).json({
        error: "MCP Bot URL is missing.",
      });
    }

    const connection = await connectToMcpServer({
      mcpUrl: bot.mcpUrl,
      appKey,
    });

    client = connection.client;
    transport = connection.transport;

    const toolsResult = await client.listTools();
    const tools = toolsResult.tools || [];

    if (!tools.length) {
      return res.json({
        reply:
          "Connected to MCP server, but no tools were returned by the server.",
      });
    }

    const selectedTool = inferToolFromMessage(message, tools);

    if (!selectedTool) {
      const toolList = tools
        .map((tool, index) => {
          return `${index + 1}. ${tool.name} - ${
            tool.description || "No description"
          }`;
        })
        .join("\n");

      return res.json({
        reply: `I found the available Celonis tools, but I could not confidently choose one for that question yet.

${toolList}

Try asking with a process term, KPI, data object, or tool name such as search_data.`,
        tools,
      });
    }

    const toolArguments = buildToolArguments(selectedTool, message);
    const result = await client.callTool({
      name: selectedTool.name,
      arguments: toolArguments,
    });

    res.json({
      reply: formatMcpReply({
        toolName: selectedTool.name,
        toolArguments,
        result,
      }),
      tools,
      calledTool: selectedTool.name,
      toolArguments,
      raw: result,
    });
  } catch (error) {
    console.error("MCP backend error:", error);

    res.status(500).json({
      error: "Backend MCP call failed",
      details: error.message,
    });
  } finally {
    try {
      if (transport?.terminateSession) {
        await transport.terminateSession();
      }
      if (client) {
        await client.close();
      }
    } catch {
      // ignore close errors
    }
  }
});

app.post("/api/copilot/chat", async (req, res) => {
  try {
    const { message, conversationId, appKey, bot } = req.body;

    if (!message) {
      return res.status(400).json({
        error: "Message is required.",
      });
    }

    if (!appKey?.realKey) {
      return res.status(400).json({
        error: "Celonis Application Key is missing.",
      });
    }

    if (!bot?.copilotApiUrl) {
      return res.status(400).json({
        error: "Process Copilot API URL is missing.",
      });
    }

    const requestBody = {
      message,
    };

    if (conversationId) {
      requestBody.conversationId = conversationId;
    }

    const copilotUrl = buildCopilotConversationUrl(bot.copilotApiUrl);
    const response = await fetch(copilotUrl, {
      method: "POST",
      headers: {
        Authorization: getCelonisAuthorizationHeader(appKey),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    const contentType = response.headers.get("content-type") || "";
    const data = contentType.includes("application/json")
      ? await response.json()
      : {
          text: (await response.text())
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 1000),
        };

    if (!response.ok) {
      const details = extractErrorDetails(data, response.statusText);

      return res.status(response.status).json({
        error: "Process Copilot API call failed",
        details: explainCopilotFailure({
          status: response.status,
          details: `Celonis returned HTTP ${response.status}. ${details}`,
          authScheme: appKey.authScheme || "AppKey",
        }),
        status: response.status,
        contentType,
        url: copilotUrl.toString(),
        raw: data,
      });
    }

    res.json({
      reply: data.text || "No response from Process Copilot.",
      conversationId: data.conversationId || conversationId || null,
      structuredOutput: data.structuredOutput ?? null,
      raw: data,
    });
  } catch (error) {
    console.error("Process Copilot API error:", error);

    res.status(500).json({
      error: "Process Copilot API call failed",
      details: normalizeErrorMessage(error),
      cause: error.cause ? normalizeErrorMessage(error.cause) : null,
    });
  }
});

app.post("/api/mcp/call-tool", async (req, res) => {
  let client;
  let transport;

  try {
    const { appKey, bot, toolName, toolArguments } = req.body;

    if (!appKey?.realKey) {
      return res.status(400).json({
        error: "Celonis Application Key is missing.",
      });
    }

    if (!bot?.mcpUrl) {
      return res.status(400).json({
        error: "MCP URL is missing.",
      });
    }

    if (!toolName) {
      return res.status(400).json({
        error: "Tool name is required.",
      });
    }

    const connection = await connectToMcpServer({
      mcpUrl: bot.mcpUrl,
      appKey,
    });

    client = connection.client;
    transport = connection.transport;

    const result = await client.callTool({
      name: toolName,
      arguments: toolArguments || {},
    });

    res.json({
      reply: extractTextFromMcpResult(result),
      raw: result,
    });
  } catch (error) {
    console.error("MCP call tool error:", error);

    res.status(500).json({
      error: "MCP tool call failed",
      details: error.message,
    });
  } finally {
    try {
      if (transport?.terminateSession) {
        await transport.terminateSession();
      }
      if (client) {
        await client.close();
      }
    } catch {
      // ignore close errors
    }
  }
});

app.listen(process.env.PORT || 3001, () => {
  console.log(`Backend running on http://localhost:${process.env.PORT || 3001}`);
});
