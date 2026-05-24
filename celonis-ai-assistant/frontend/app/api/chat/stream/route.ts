import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

function buildSseErrorResponse(message: string, detail?: string) {
  const encoder = new TextEncoder();
  const payload = JSON.stringify({
    message,
    ...(detail ? { detail } : {})
  });

  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(`event: error\ndata: ${payload}\n\n`));
      controller.close();
    }
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      connection: "keep-alive"
    }
  });
}

export async function POST(request: NextRequest) {
  const backendUrl = process.env.BACKEND_URL ?? process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";
  const requestBody = await request.text();
  let response: Response;

  try {
    response = await fetch(`${backendUrl}/api/v1/chat/stream`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: request.headers.get("authorization") ?? ""
      },
      body: requestBody
    });
  } catch (error) {
    return buildSseErrorResponse(
      "The assistant backend is unavailable right now. Please retry in a few seconds.",
      error instanceof Error ? error.message : undefined
    );
  }

  if (!response.ok || !response.body) {
    const body = await response.text();
    return buildSseErrorResponse(
      "The assistant backend returned an error before the response could stream.",
      body || `HTTP ${response.status}`
    );
  }

  return new Response(response.body, {
    status: response.status,
    headers: {
      "content-type": response.headers.get("content-type") ?? "text/event-stream",
      "cache-control": "no-cache, no-transform",
      connection: "keep-alive"
    }
  });
}
