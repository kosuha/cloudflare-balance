import type { Env } from "@app-types/env";

interface PortfolioEvent {
  type: string;
  payload?: unknown;
}

export class PortfolioHubDurableObject {
  constructor(private readonly state: DurableObjectState, private readonly env: Env) {
    // TODO: hydrate state from KV or D1 if needed.
  }

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get("upgrade") === "websocket") {
      return this.handleWebSocket(request);
    }

    return new Response(
      JSON.stringify({
        message: "PortfolioHubDurableObject ready",
      }),
      { status: 200, headers: { "content-type": "application/json" } },
    );
  }

  private handleWebSocket(request: Request): Response {
    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];

    server.accept();

    // TODO: wire the connection into a broadcast list per portfolio.
    server.send(JSON.stringify({ type: "ready", ts: Date.now() }));

    this.state.waitUntil(this.trackConnection(server));

    return new Response(null, { status: 101, webSocket: client });
  }

  private async trackConnection(socket: WebSocket): Promise<void> {
    socket.addEventListener("message", (event) => {
      // TODO: apply routing logic once protocol is defined.
      const message = this.safeParse(event.data);
      if (!message) {
        socket.send(JSON.stringify({ type: "error", message: "Invalid payload" }));
        return;
      }

      this.broadcast(message);
    });

    socket.addEventListener("close", () => {
      // TODO: cleanup connection tracking metadata
    });
  }

  private broadcast(event: PortfolioEvent): void {
    // TODO: leverage state.storage to enumerate active sockets after implementing connection registry.
    console.log("Broadcast stub", event);
  }

  private safeParse(raw: unknown): PortfolioEvent | null {
    try {
      if (typeof raw === "string") {
        return JSON.parse(raw) as PortfolioEvent;
      }

      return null;
    } catch (error) {
      console.error("Failed to parse DO payload", error);
      return null;
    }
  }
}
