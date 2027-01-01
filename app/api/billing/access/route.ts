import { apiRoute } from "../../../lib/api-route";
import { randomBytes } from "node:crypto";
import { database } from "../../../lib/db";
import { digest, isAdmin, unauthorized } from "../../../lib/admin";
import { json, log, problem, readInput } from "../../../lib/billing-server";
import { absolute } from "../../../lib/origin";

async function postHandler(request: Request) {
  if (!(await isAdmin())) return unauthorized();
  const { action, enquiryId } = (await readInput(request)) ?? {};
  if (!["invite", "revoke"].includes(action) || typeof enquiryId !== "string")
    return problem("Choose a client.");
  return database().$transaction(async (tx) => {
    if (!(await tx.enquiry.findUnique({ where: { id: enquiryId }, select: { id: true } })))
      return problem("Enquiry not found.", 404);
    if (action === "revoke") {
      await tx.clientAccess.deleteMany({ where: { enquiryId } });
      await log(tx, enquiryId, "Client portal access revoked");
      return json({ revoked: true });
    }
    const token = randomBytes(32).toString("base64url");
    const data = {
      tokenHash: digest(token).toString("hex"),
      expiresAt: new Date(Date.now() + 30 * 86400000),
    };
    await tx.clientAccess.upsert({ where: { enquiryId }, create: { enquiryId, ...data }, update: data });
    await log(tx, enquiryId, "Client portal link created for 30 days");
    return json({ link: absolute("/portal") + "#" + token, expiresAt: data.expiresAt });
  });
}

export const POST = apiRoute("/api/billing/access", postHandler);
