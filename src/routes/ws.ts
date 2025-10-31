import type { Env } from "@app-types/env";

export function handleWebSocketRequest(env: Env): Response {
  const pair = new WebSocketPair();
  const client = pair[0];
  const server = pair[1];

  server.accept();
  server.send(
    JSON.stringify({
      type: "welcome",
      message: "WebSocket stub connected",
      apiVersion: env.API_VERSION,
    }),
  );

  return new Response(null, {
    status: 101,
    webSocket: client,
  });
}
