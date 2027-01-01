import { apiRoute } from "../../lib/api-route";
import { database } from "../../lib/db";
import { billNumber, day, type PortalData } from "../../lib/billing";
import { serviceName } from "../../lib/crm";
import {
  conflict,
  json,
  log,
  missing,
  portalGrant,
  problem,
  readInput,
  sharedDocs,
  toBill,
} from "../../lib/billing-server";

const expired = () => problem("Open your private link to access this portal.", 401);
async function getHandler() {
  const grant = await portalGrant();
  if (!grant) return expired();
  const lead = await database().enquiry.findUnique({
    where: { id: grant.enquiryId },
    select: {
      name: true,
      businessName: true,
      projectName: true,
      serviceRequested: true,
      status: true,
      projectStage: true,
      targetDate: true,
      documents: { where: sharedDocs, orderBy: { number: "desc" } },
    },
  });
  if (!lead) return expired();
  return json({
    name: lead.name,
    businessName: lead.businessName,
    project:
      lead.status === "Won"
        ? {
            name: lead.projectName || serviceName(lead.serviceRequested),
            stage: lead.projectStage || "Planned",
            target: lead.targetDate?.toISOString().slice(0, 10) ?? null,
          }
        : null,
    documents: lead.documents.map(toBill),
  } satisfies PortalData);
}

async function postHandler(request: Request) {
  const grant = await portalGrant();
  if (!grant) return expired();
  const { id, version, decision } = (await readInput(request)) ?? {};
  if (typeof id !== "string" || !Number.isInteger(version) || !["Accepted", "Declined"].includes(decision))
    return problem("Choose a quotation and a response.");
  const enquiryId = grant.enquiryId;
  return database().$transaction(async (tx) => {
    const quote = await tx.billingDocument.findFirst({
      where: { id, enquiryId, kind: "Quote", ...sharedDocs },
    });
    if (!quote) return missing();
    const changed = await tx.billingDocument.updateMany({
      where: { id, enquiryId, status: "Issued", version, dueDate: { gte: new Date(day()) } },
      data: { status: decision, decidedAt: new Date(), version: { increment: 1 } },
    });
    if (!changed.count) return conflict();
    await log(tx, enquiryId, billNumber(quote) + " · " + decision + " in the client portal");
    return json({ ok: true });
  });
}

export const GET = apiRoute("/api/portal", getHandler);
export const POST = apiRoute("/api/portal", postHandler);
