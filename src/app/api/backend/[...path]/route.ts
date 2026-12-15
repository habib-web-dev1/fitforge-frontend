import { backendRequest } from "@/services/backend.server";
import { NextRequest, NextResponse } from "next/server";

async function handler(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  try {
    const { path } = await context.params;
    const pathname = path.map(encodeURIComponent).join("/");
    const { search } = new URL(req.url);


    // Build clean headers — only forward what the backend needs
    const forwardHeaders: Record<string, string> = {
      "content-type": req.headers.get("content-type") || "application/json",
    };

    // Forward auth token if present
    const authorization = req.headers.get("authorization");
    if (authorization) {
      forwardHeaders["authorization"] = authorization;
    }

    const init: RequestInit = {
      method: req.method,
      headers: forwardHeaders,
    };

    // Forward body for non-GET/HEAD requests
    if (req.method !== "GET" && req.method !== "HEAD") {
      const bodyText = await req.text();
      if (bodyText) {
        init.body = bodyText;
      }
    }

    const backendRes = await backendRequest(pathname + search, init);
    if (!backendRes.headers.get("content-type")?.includes("application/json")) {
      throw new Error("Expected a JSON backend response");
    }
    return NextResponse.json(await backendRes.json(), {
      status: backendRes.status,
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (err) {
    console.error("[Proxy] Error:", err instanceof Error ? err.message : "Request failed");
    return NextResponse.json(
      {
        success: false,
        message: "Cannot reach backend. Please try again.",
      },
      { status: 502 },
    );
  }
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;
export const OPTIONS = handler;
