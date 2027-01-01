import { apiRoute } from "../../lib/api-route";
import { z } from "zod";
import { database } from "../../lib/db";
import { isAdmin, unauthorized } from "../../lib/admin";
import { json, problem, readInput } from "../../lib/billing-server";

const fields = z.object({
  title: z.string().trim().min(1).max(160),
  startsAt: z.iso.datetime({ precision: 3 }).transform((s) => new Date(s)),
  minutes: z.number().int().min(1).max(1440),
  location: z.string().trim().max(400).default(""),
  enquiryId: z.uuid().nullable().default(null),
});
const revision = z.object({
  id: z.uuid(),
  updatedAt: z.iso.datetime({ precision: 3 }).transform((s) => new Date(s)),
});
const conflict = () => problem("This meeting changed. Close it and refresh the calendar.", 409);
async function getHandler() {
  if (!(await isAdmin())) return unauthorized();
  return json(await database().meeting.findMany({ orderBy: { startsAt: "asc" } }));
}
async function change(request: Request) {
  if (!(await isAdmin())) return unauthorized();
  const db = database();
  const input = await readInput(request);
  const where = revision.safeParse(input);
  if (request.method !== "POST" && !where.success) return problem("Invalid meeting revision.");
  if (request.method === "DELETE" && where.success) {
    const result = await db.meeting.deleteMany({ where: where.data });
    return result.count ? new Response(null, { status: 204 }) : conflict();
  }
  const result = fields.safeParse(input);
  if (!result.success) return problem("Check the title, date, duration and meeting details.");
  const data = result.data;
  if (
    data.enquiryId &&
    !(await db.enquiry.findUnique({ where: { id: data.enquiryId }, select: { id: true } }))
  )
    return problem("Choose an existing client.");
  if (request.method === "PATCH" && where.success) {
    const [saved] = await db.meeting.updateManyAndReturn({ where: where.data, data });
    return saved ? json(saved) : conflict();
  }
  return json(await db.meeting.create({ data }), 201);
}

export const GET = apiRoute("/api/meetings", getHandler);
export const POST = apiRoute("/api/meetings", change);
export const PATCH = apiRoute("/api/meetings", change);
export const DELETE = apiRoute("/api/meetings", change);
