import { z } from "zod";
import { apiRoute } from "../../../lib/api-route";
import { json, problem, readInput } from "../../../lib/billing-server";
import { database } from "../../../lib/db";

const fields = z.object({
  name: z.string().trim().min(1).max(191),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  project: z.string().trim().max(160).default(""),
});
const attempts = new Map<string, { count: number; until: number }>();

async function submit(request: Request) {
  const client = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "local";
  let entry = attempts.get(client);
  if (!entry || entry.until <= Date.now()) {
    if (attempts.size >= 1000) attempts.delete(attempts.keys().next().value!);
    entry = { count: 0, until: Date.now() + 60000 };
    attempts.set(client, entry);
  }
  if (++entry.count > 8) return problem("Please wait a minute before trying again.", 429);
  const input = fields.safeParse(await readInput(request));
  if (!input.success) return problem("Check your name, email address and project details.");
  // Do not reveal whether an enquiry or a pending request exists, or overwrite a pending request.
  await database().portalRequest.createMany({ data: [input.data], skipDuplicates: true });
  return json({ received: true }, 202);
}

export const POST = apiRoute("/api/portal/requests", submit);
