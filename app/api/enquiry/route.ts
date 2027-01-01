import { apiRoute } from "../../lib/api-route";
import { randomUUID } from "node:crypto";
import { database } from "../../lib/db";
import { isAdmin, unauthorized } from "../../lib/admin";
import { processAlerts, emailEnabled } from "../../lib/alerts";
import { sources } from "../../lib/crm";

async function getHandler() {
  if (!(await isAdmin())) return unauthorized();
  try {
    const db = database();
    const [enquiries, portalRequests] = await Promise.all([
      db.enquiry.findMany({ orderBy: { createdAt: "desc" }, include: { alert: true } }),
      db.portalRequest.findMany({ orderBy: { createdAt: "asc" } }),
    ]);
    processAlerts();
    return Response.json(
      { enquiries, portalRequests, emailEnabled: emailEnabled() },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return Response.json({ error: "Failed to fetch enquiries" }, { status: 503 });
  }
}

async function postHandler(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return new Response(null, { status: 415 });
  }
  if (Number(request.headers.get("content-length")) > 32768) {
    return new Response(null, { status: 413 });
  }

  const body = await request.json().catch(() => null);
  const field = (value: unknown) => (typeof value === "string" ? value.trim() : "");
  const name = field(body?.name);
  const email = field(body?.email).toLowerCase();
  const message = field(body?.message);
  const phone = field(body?.phone);
  const businessName = field(body?.businessName);
  const serviceRequested = field(body?.serviceRequested ?? body?.service);
  const budget = field(body?.budget);
  const source = field(body?.source) || "website";
  const manual = source !== "website";
  if (manual && !(await isAdmin())) return unauthorized();
  if (
    (manual && !sources.includes(source)) ||
    !name ||
    !message ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    name.length > 191 ||
    email.length > 254 ||
    message.length > 5000 ||
    phone.length > 20 ||
    businessName.length > 191 ||
    serviceRequested.length > 100 ||
    budget.length > 50
  ) {
    return Response.json({ error: "Check the enquiry fields" }, { status: 400 });
  }

  try {
    const prisma = database();
    const duplicate = await prisma.enquiry.findFirst({
      where: { email, name, message, serviceRequested, createdAt: { gte: new Date(Date.now() - 60000) } },
      select: { id: true },
    });
    if (duplicate) {
      return Response.json({ error: "Enquiry already received" }, { status: 409 });
    }

    const reference = "FXL" + randomUUID().replaceAll("-", "").toUpperCase();
    const notify = !manual && emailEnabled();
    const enquiry = await prisma.enquiry.create({
      data: {
        name,
        email,
        message,
        phone,
        businessName,
        serviceRequested,
        budget,
        reference,
        source,
        followUpAt: new Date(Date.now() + 86400000),
        ...(notify ? { alert: { create: {} } } : {}),
      },
      include: { alert: true },
    });
    if (notify) processAlerts();
    return Response.json({ success: true, reference, ...(manual ? { enquiry } : {}) }, { status: 201 });
  } catch {
    return Response.json({ error: "Failed to submit enquiry. Please try again." }, { status: 503 });
  }
}

export const GET = apiRoute("/api/enquiry", getHandler);
export const POST = apiRoute("/api/enquiry", postHandler);
