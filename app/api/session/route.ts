import { adminConfigured, adminSession, unauthorized, validPassword } from "../../lib/admin";

// Per-instance limit for the single Render web service.
const failures = new Map<string, { count: number; expires: number }>();
const windowMs = 60_000;

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return new Response(null, { status: 415 });
  }

  if (!adminConfigured()) return new Response(null, { status: 503 });
  const credentials = await request.json().catch(() => null);
  const client = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "local";
  const now = Date.now();
  const recent = failures.get(client);
  if (recent && recent.expires > now && recent.count >= 5) {
    return new Response(null, {
      status: 429,
      headers: { "Retry-After": String(Math.ceil((recent.expires - now) / 1000)) },
    });
  }
  if (!validPassword(credentials?.password)) {
    if (recent && recent.expires > now) {
      recent.count++;
    } else {
      if (failures.size >= 1000) failures.delete(failures.keys().next().value!);
      failures.set(client, { count: 1, expires: now + windowMs });
    }
    return unauthorized();
  }
  failures.delete(client);
  const session = await adminSession();
  if (!session) return new Response(null, { status: 503 });
  session.admin = true;
  await session.save();
  return new Response(null, { status: 204 });
}

export async function DELETE() {
  (await adminSession())?.destroy();
  return new Response(null, { status: 204 });
}
