import { adminSession, unauthorized, validPassword } from "../../lib/admin";

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return new Response(null, { status: 415 });
  }

  const credentials = await request.json().catch(() => null);
  if (!validPassword(credentials?.password)) return unauthorized();
  const session = await adminSession();
  if (!session) return unauthorized();
  session.admin = true;
  await session.save();
  return new Response(null, { status: 204 });
}

export async function DELETE() {
  (await adminSession())?.destroy();
  return new Response(null, { status: 204 });
}
