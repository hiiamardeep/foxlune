import { report, temporarilyUnavailable } from "./diagnostics";

// Use a static route name, never a URL containing a client ID or query parameters.
export function apiRoute<Args extends unknown[]>(
  route: string,
  handle: (...args: Args) => Promise<Response>,
) {
  return async (...args: Args) => {
    const request = args[0] as Request;
    const started = Date.now();
    let response: Response;
    let reason: unknown;
    try {
      response = await handle(...args);
    } catch (error) {
      // Next's onRequestError handles unexpected errors and framework control flow.
      if (!temporarilyUnavailable(error)) throw error;
      reason = error;
      response = Response.json(
        { error: "Service temporarily unavailable. Please try again shortly." },
        {
          status: 503,
          headers: { "Cache-Control": "private, no-store", "Retry-After": "5" },
        },
      );
    }
    if (response.status >= 500) {
      report("api.error", reason, {
        route,
        method: request.method,
        status: response.status,
        elapsedMs: Date.now() - started,
        requestId: request.headers.get("rndr-id"),
      });
    }
    return response;
  };
}
