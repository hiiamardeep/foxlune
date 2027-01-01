import { apiRoute } from "../../lib/api-route";
import { isAdmin, unauthorized } from "../../lib/admin";
import { database } from "../../lib/db";
import { ist } from "../../lib/crm";
import { publicPages } from "../../lib/seo";

const dayInIndia = () => new Date(ist(Date.now()).slice(0, 10) + "T00:00:00Z");

async function getHandler() {
  if (!(await isAdmin())) return unauthorized();
  const today = dayInIndia();
  const start = new Date(today.getTime() - 29 * 86400000);
  const rows = await database().dailyTraffic.findMany({ where: { day: { gte: start, lte: today } } });
  return Response.json(
    {
      today: today.toISOString().slice(0, 10),
      rows: rows.map((r) => ({ ...r, day: r.day.toISOString().slice(0, 10) })),
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}

// Limit database writes per instance without keeping visitor identifiers.
let period = 0,
  writes = 0;
async function postHandler(request: Request) {
  const h = request.headers;
  if (h.has("sec-fetch-site") && h.get("sec-fetch-site") !== "same-origin")
    return new Response(null, { status: 403 });
  if (!h.get("content-type")?.startsWith("application/json")) return new Response(null, { status: 415 });
  const size = Number(h.get("content-length"));
  if (!size || size > 512) return new Response(null, { status: 413 });
  if (
    h.get("dnt") === "1" ||
    h.get("sec-gpc") === "1" ||
    /bot\b|crawler|spider|lighthouse|headlesschrome|preview/i.test(h.get("user-agent") || "")
  )
    return new Response(null, { status: 204 });
  const body = await request.json().catch(() => null);
  const { path, event } = body ?? {};
  if (
    !(await publicPages()).some((p) => p.path === path) ||
    !["view", "quote"].includes(event) ||
    Object.keys(body).length !== 2
  )
    return new Response(null, { status: 400 });
  const minute = Math.floor(Date.now() / 60000);
  if (period !== minute) {
    period = minute;
    writes = 0;
  }
  if (++writes > 600) return new Response(null, { status: 429 });
  const day = dayInIndia();
  const field = event === "view" ? "views" : "quoteClicks";
  try {
    await database().dailyTraffic.upsert({
      where: { day_path: { day, path } },
      create: { day, path, [field]: 1 },
      update: { [field]: { increment: 1 } },
    });
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 503 });
  }
}

export const GET = apiRoute("/api/traffic", getHandler);
export const POST = apiRoute("/api/traffic", postHandler);
