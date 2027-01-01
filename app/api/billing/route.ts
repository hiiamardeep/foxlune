import { apiRoute } from "../../lib/api-route";
import { isAdmin, unauthorized } from "../../lib/admin";
import { database } from "../../lib/db";
import { billNumber, day } from "../../lib/billing";
import {
  conflict,
  draftData,
  json,
  log,
  missing,
  problem,
  readInput,
  toBill,
} from "../../lib/billing-server";
import type { Prisma } from "@prisma/client";

async function getHandler() {
  if (!(await isAdmin())) return unauthorized();
  const db = database();
  const [docs, access] = await Promise.all([
    db.billingDocument.findMany({ orderBy: { number: "desc" } }),
    db.clientAccess.findMany({
      where: { expiresAt: { gt: new Date() } },
      select: { enquiryId: true, expiresAt: true },
    }),
  ]);
  return json({
    documents: docs.map((doc) => ({ ...toBill(doc), enquiryId: doc.enquiryId, quoteId: doc.quoteId })),
    access,
  });
}
async function postHandler(request: Request) {
  if (!(await isAdmin())) return unauthorized();
  const input = await readInput(request);
  if (!input) return problem("Invalid request.");
  const { action, id, kind, enquiryId, version } = input;
  const db = database();
  try {
    return await db.$transaction(async (tx) => {
      if (action === "create") {
        const data = draftData(input);
        if (!data || !["Quote", "Invoice"].includes(kind) || typeof enquiryId !== "string")
          return invalidDraft();
        const d = await tx.billingDocument.create({ data: { ...data, enquiryId, kind } });
        await log(tx, enquiryId, billNumber(d) + " drafted");
        return json({ document: toBill(d) }, 201);
      }
      if (typeof id !== "string" || !Number.isInteger(version)) return problem("Choose a document.");
      const d = await tx.billingDocument.findUnique({ where: { id } });
      if (!d) return missing();
      if (version !== d.version) return conflict();
      const name = billNumber(d);
      const invoice = d.kind === "Invoice";
      const now = new Date();
      if (action === "convert" && !invoice && d.status === "Accepted") {
        const next = await tx.billingDocument.create({
          data: {
            enquiryId: d.enquiryId,
            kind: "Invoice",
            title: d.title,
            items: d.items as Prisma.InputJsonValue,
            notes: "",
            dueDate: new Date(day(14)),
            quoteId: d.id,
          },
        });
        await log(tx, d.enquiryId, billNumber(next) + " drafted from " + name);
        return json({ document: toBill(next) }, 201);
      }
      let update: Prisma.BillingDocumentUpdateInput;
      if (action === "edit" && d.status === "Draft") {
        const data = draftData(input);
        if (!data) return invalidDraft();
        update = data;
      } else if (action === "issue" && d.status === "Draft") {
        if (d.dueDate.toISOString().slice(0, 10) < day())
          return problem("Update the date before publishing.");
        update = { status: "Issued", issuedAt: now };
      } else if (action === "paid" && invoice && d.status === "Issued") {
        update = { status: "Paid", paidAt: now };
      } else if (action === "unpaid" && invoice && d.status === "Paid") {
        update = { status: "Issued", paidAt: null };
      } else if (action === "void" && ["Draft", "Issued"].includes(d.status)) {
        update = { status: "Void" };
      } else return problem("That action is unavailable for this document.", 409);
      const next = await tx.billingDocument.update({
        where: { id, version },
        data: { ...update, version: { increment: 1 } },
      });
      await log(
        tx,
        d.enquiryId,
        name +
          " · " +
          (action === "edit" ? "Draft updated" : action === "unpaid" ? "Payment reversed" : next.status),
      );
      return json({ document: toBill(next) });
    });
  } catch (error) {
    const code = error instanceof Error && "code" in error ? error.code : "";
    if (code === "P2025" || code === "P2002") return conflict();
    if (code === "P2003") return problem("Enquiry not found.", 404);
    return problem("Unable to save this document.", 503);
  }
}
function invalidDraft() {
  return problem(
    "Check the title, date and line items. Use positive quantities and rates with up to two decimal places.",
  );
}

export const GET = apiRoute("/api/billing", getHandler);
export const POST = apiRoute("/api/billing", postHandler);
