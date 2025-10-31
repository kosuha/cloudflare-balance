import { createSingleEventStream } from "@utils/eventStream";

export function handleSseRequest(): Response {
  const stream = createSingleEventStream("heartbeat", {
    status: "ok",
    message: "SSE stub ready",
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-store",
      connection: "keep-alive",
    },
  });
}
