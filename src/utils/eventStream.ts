const encoder = new TextEncoder();

export function sseMessage(event: string, data: unknown): Uint8Array {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  return encoder.encode(payload);
}

export function createSingleEventStream(event: string, data: unknown): ReadableStream {
  return new ReadableStream({
    start(controller) {
      controller.enqueue(sseMessage(event, data));
      controller.close();
    },
  });
}
