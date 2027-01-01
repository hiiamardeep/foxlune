import { apiRoute } from "../../../lib/api-route";
import { randomBytes } from "node:crypto";
import { database } from "../../../lib/db";
import { digest, isAdmin, unauthorized } from "../../../lib/admin";
import { json, log, problem, readInput } from "../../../lib/billing-server";
import { absolute } from "../../../lib/origin";

async function postHandler(request: Request) {
  if (!(await isAdmin())) return unauthorized();
  const { action, enquiryId, requestId } = (await readInput(request)) ?? {};
  const stale = () => problem("This request was already reviewed. Refresh the dashboard.", 409);
  if (action === "decline" || action === "approve") {
    if (typeof requestId !== "string" || !requestId) return problem("Choose an access request.");
    if (action === "decline") {
      const result = await database().portalRequest.deleteMany({ where: { id: requestId } });
      return result.count ? json({ declined: true }) : stale();
    }
  }
  if (!["invite", "revoke", "approve"].includes(action) || typeof enquiryId !== "string")
    return problem("Choose a client.");
  return database().$transaction(async (tx) => {
    const lead = await tx.enquiry.findUnique({ where: { id: enquiryId }, select: { email: true } });
    if (!lead) return problem("Enquiry not found.", 404);
    if (action === "approve") {
      const pending = await tx.portalRequest.findUnique({ where: { id: requestId } });
      if (!pending) return stale();
      if (pending.email !== lead.email.trim().toLowerCase())
        return problem("Choose an enquiry with the same email.");
      // Claim once, in the same transaction as the grant. A failed grant leaves the request pending.
      const claimed = await tx.portalRequest.deleteMany({ where: { id: requestId } });
      if (!claimed.count) return stale();
    }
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
    await log(
      tx,
      enquiryId,
      action === "approve"
        ? "Portal request approved · private link created for 30 days"
        : "Client portal link created for 30 days",
    );
    return json({ link: absolute("/portal") + "#" + token, expiresAt: data.expiresAt });
  });
}

export const POST = apiRoute("/api/billing/access", postHandler);
