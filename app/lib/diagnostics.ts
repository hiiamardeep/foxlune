// Keep exceptions, SQL, headers, URLs, query parameters and form data out of app logs.
export function errorCode(error: unknown): string | undefined {
  if (!(error instanceof Error)) return;
  if ("code" in error && typeof error.code === "string" && /^(?:[0-9A-Z]{5}|E[A-Z_]{2,32})$/.test(error.code))
    return error.code;
  if (
    /^(?:Connection terminated due to connection timeout|timeout exceeded when trying to connect|Query read timeout)$/i.test(
      error.message,
    )
  )
    return "ETIMEDOUT";
  if (/^Connection (?:terminated unexpectedly|ended unexpectedly|terminated)$/i.test(error.message))
    return "ECONNRESET";
}

const transientCodes = new Set([
  "ECONNRESET",
  "ECONNREFUSED",
  "ECONNABORTED",
  "EHOSTUNREACH",
  "ENETUNREACH",
  "EAI_AGAIN",
  "ETIMEDOUT",
  "EPIPE",
  "08000",
  "08001",
  "08003",
  "08006",
  "57P01",
  "57P02",
  "57P03",
  "53300",
  "P1001",
  "P1002",
  "P1008",
  "P1017",
  "P2024",
  "P2037",
]);

export const temporarilyUnavailable = (error: unknown) => transientCodes.has(errorCode(error) ?? "");

type Details = {
  route?: string;
  method?: string;
  status?: number;
  attempt?: number;
  elapsedMs?: number;
  fallback?: "published" | "bundled";
  requestId?: string | string[] | null;
};
export function report(event: string, error: unknown, { requestId, ...details }: Details = {}) {
  console.error(
    JSON.stringify({
      app: "foxlune",
      time: new Date().toISOString(),
      event,
      code: errorCode(error),
      ...details,
      requestId:
        typeof requestId === "string" && /^[a-f0-9-]{16,40}$/i.test(requestId) ? requestId : undefined,
    }),
  );
}
