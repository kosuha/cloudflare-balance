const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

export function jsonResponse<T>(data: T, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: {
      ...JSON_HEADERS,
      ...(init.headers ?? {}),
    },
  });
}

export function notFound(message = "Not Found"): Response {
  return jsonResponse({ message }, { status: 404 });
}

export function methodNotAllowed(allowed: string[]): Response {
  return jsonResponse(
    {
      message: "Method Not Allowed",
      allowed,
    },
    { status: 405, headers: { Allow: allowed.join(", ") } },
  );
}

export function textResponse(body: string, init: ResponseInit = {}): Response {
  return new Response(body, {
    ...init,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      ...((init.headers as Record<string, string>) ?? {}),
    },
  });
}
