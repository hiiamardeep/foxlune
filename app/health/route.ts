// Render probes frequently. Keep the check independent of Neon's idle compute.
export function GET() {
  const ready = !!process.env.DATABASE_URL && (process.env.ADMIN_PASSWORD?.length ?? 0) >= 32;
  return Response.json({ ready }, { status: ready ? 200 : 503 });
}
