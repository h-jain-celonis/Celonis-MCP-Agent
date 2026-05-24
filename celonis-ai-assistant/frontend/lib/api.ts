import type { ChatRequest, StreamEnvelope } from "@/lib/types";

function parseSseBlock(block: string): StreamEnvelope | null {
  const normalizedBlock = block.replace(/\r\n/g, "\n").trim();
  if (!normalizedBlock || normalizedBlock.startsWith(":")) {
    return null;
  }

  const eventLine = normalizedBlock
    .split("\n")
    .find((line) => line.startsWith("event:"));
  const dataLines = normalizedBlock
    .split("\n")
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).trim());

  if (!eventLine || dataLines.length === 0) {
    return null;
  }

  return {
    type: eventLine.slice(6).trim() as StreamEnvelope["type"],
    data: JSON.parse(dataLines.join("\n"))
  };
}

function parseSseBuffer(buffer: string): { events: StreamEnvelope[]; remainder: string } {
  const normalized = buffer.replace(/\r\n/g, "\n");
  const blocks = normalized.split("\n\n");
  const remainder = blocks.pop() ?? "";
  const events = blocks
    .map(parseSseBlock)
    .filter((event): event is StreamEnvelope => event !== null);

  return { events, remainder };
}

export async function streamAssistantResponse(
  payload: ChatRequest,
  onEvent: (event: StreamEnvelope) => void
) {
  const response = await fetch("/api/chat/stream", {
    method: "POST",
    headers: {
      "content-type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok || !response.body) {
    const body = await response.text();
    throw new Error(body || "Assistant backend failed");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }

    buffer += decoder.decode(value, { stream: true });
    const parsed = parseSseBuffer(buffer);
    buffer = parsed.remainder;

    for (const event of parsed.events) {
      onEvent(event);
    }
  }

  const finalEvent = parseSseBlock(buffer);
  if (finalEvent) {
    onEvent(finalEvent);
  }
}
