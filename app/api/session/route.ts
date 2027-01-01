import { apiRoute } from "../../lib/api-route";
import { randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { adminSession, credential, digest, passwordHash, unauthorized, validPassword } from "../../lib/admin";
import { database } from "../../lib/db";

// Share the limit between login, password changes and single-use recovery.
const failures = new Map<string, { count: number; expires: number }>();
function problem(error: string, status: number) {
  return Response.json({ error }, { status });
}

async function authenticate(request: Request, login: boolean) {
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return new Response(null, { status: 415 });
  if (Number(request.headers.get("content-length")) > 16384) return new Response(null, { status: 413 });
  const body = await request.json().catch(() => null);
  const action = login ? "login" : body?.action;
  if (!["login", "change", "generate", "recover"].includes(action))
    return problem("Invalid account action.", 400);
  const session = await adminSession();
  if (!session) return problem("Sign-in unavailable.", 503);
  const needsSession = action === "change" || action === "generate";
  if (needsSession && !session.admin) return unauthorized();
  const client = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "local";
  const now = Date.now();
  let entry = failures.get(client);
  if (!entry || entry.expires <= now) {
    if (failures.size >= 1000) failures.delete(failures.keys().next().value!);
    entry = { count: 0, expires: now + 60000 };
    failures.set(client, entry);
  }
  if (entry.count >= 5)
    return new Response(null, {
      status: 429,
      headers: { "Retry-After": String(Math.ceil((entry.expires - now) / 1000)) },
    });
  entry.count++;
  try {
    const current = await credential();
    if (needsSession && session.version !== current?.version) return unauthorized();
    if (action === "recover") {
      const code = typeof body.code === "string" ? body.code.trim() : "";
      if (
        !current?.recoveryHash ||
        !timingSafeEqual(digest(code), Buffer.from(current.recoveryHash, "hex"))
      ) {
        return problem("Invalid or already used recovery code.", 400);
      }
    } else if (!(await validPassword(body?.password, current?.passwordHash))) {
      return login ? unauthorized() : problem("Current password is incorrect.", 400);
    }
    failures.delete(client);
    if (login) {
      session.admin = true;
      session.version = current?.version;
      await session.save();
      return new Response(null, { status: 204 });
    }

    const version = randomUUID();
    const generate = action === "generate";
    const code = generate ? randomBytes(24).toString("base64url") : null;
    if (
      !generate &&
      (typeof body.nextPassword !== "string" ||
        body.nextPassword.trim().length < 12 ||
        body.nextPassword.length > 256)
    ) {
      return problem("Use 12 to 256 characters for the new password.", 400);
    }
    if (action === "change" && body.nextPassword === body.password)
      return problem("Choose a different password.", 400);
    const changes = code
      ? { version, recoveryHash: digest(code).toString("hex") }
      : {
          version,
          passwordHash: await passwordHash(body.nextPassword),
          ...(action === "recover" ? { recoveryHash: null } : {}),
        };
    const store = database().adminCredential;
    // Compare and swap so concurrent requests cannot redeem the same code twice.
    if (current) {
      const saved = await store.updateMany({
        where: { id: "primary", version: current.version },
        data: changes,
      });
      if (!saved.count) return problem("Account changed. Please sign in again.", 409);
    } else {
      await store.create({ data: { id: "primary", ...changes } });
    }
    if (action === "recover") session.destroy();
    else {
      session.version = version;
      await session.save();
    }
    return Response.json({ code }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return problem("Account temporarily unavailable. Please retry.", 503);
  }
}

function postHandler(request: Request) {
  return authenticate(request, true);
}
function patchHandler(request: Request) {
  return authenticate(request, false);
}

async function deleteHandler() {
  (await adminSession())?.destroy();
  return new Response(null, { status: 204 });
}

export const POST = apiRoute("/api/session", postHandler);
export const PATCH = apiRoute("/api/session", patchHandler);
export const DELETE = apiRoute("/api/session", deleteHandler);
