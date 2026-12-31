import { adminConfigured } from "../lib/admin";

// Render probes frequently. Keep the check independent of Neon's idle compute.
export function GET() {
  const ready = !!process.env.DATABASE_URL && adminConfigured();
  return Response.json({ ready }, { status: ready ? 200 : 503 });
}
