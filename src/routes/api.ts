import { jsonResponse, methodNotAllowed, notFound } from "@utils/responses";
import type { Env } from "@app-types/env";

export async function handleApiRequest(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/api/, "") || "/";

  switch (path) {
    case "/health":
      if (request.method !== "GET") {
        return methodNotAllowed(["GET"]);
      }

      return jsonResponse({
        status: "ok",
        apiVersion: env.API_VERSION,
        timestamp: new Date().toISOString(),
      });

    default:
      return notFound();
  }
}
