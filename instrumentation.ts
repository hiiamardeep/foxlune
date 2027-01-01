import type { Instrumentation } from "next";
import { report } from "./app/lib/diagnostics";

export const onRequestError: Instrumentation.onRequestError = (error, request, context) => {
  report("request.error", error, {
    route: context.routePath,
    method: request.method,
    requestId: request.headers["rndr-id"],
  });
};
