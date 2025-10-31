import { handleApiRequest } from "@routes/api";
import { handleSseRequest } from "@routes/sse";
import { handleWebSocketRequest } from "@routes/ws";
import type { Env } from "@app-types/env";
import { methodNotAllowed, notFound } from "@utils/responses";
import { handleScheduledEvent } from "@workflows/cron";

export { PortfolioHubDurableObject } from "@durable/portfolioHub";

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }

  return pathname;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const pathname = normalizePath(url.pathname);

    if (pathname === "/sse") {
      if (request.method !== "GET") {
        return methodNotAllowed(["GET"]);
      }

      return handleSseRequest();
    }

    if (pathname === "/ws") {
      if (request.headers.get("upgrade")?.toLowerCase() !== "websocket") {
        return new Response("Expected WebSocket upgrade", { status: 426 });
      }

      return handleWebSocketRequest(env);
    }

    if (pathname === "/api" || pathname.startsWith("/api/")) {
      return handleApiRequest(request, env);
    }

    return notFound();
  },
  async scheduled(event: ScheduledEvent, env: Env, ctx: ExecutionContext): Promise<void> {
    await handleScheduledEvent(event, env);
  },
};
