import { randomUUID } from "node:crypto";
import { database } from "../../lib/db";
import { isAdmin, unauthorized } from "../../lib/admin";

export async function GET() {
  if (!(await isAdmin())) return unauthorized();
  try {
    const enquiries = await database().enquiry.findMany({ orderBy: { createdAt: "desc" } });
    return Response.json({ enquiries }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return Response.json({ error: "Failed to fetch enquiries" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return new Response(null, { status: 415 });
  }
  if (Number(request.headers.get("content-length")) > 32768) {
    return new Response(null, { status: 413 });
  }

  const body = await request.json().catch(() => null);
  const field = (value: unknown) => typeof value === "string" ? value.trim() : "";
  const name = field(body?.name);
  const email = field(body?.email).toLowerCase();
  const message = field(body?.message);
  const phone = field(body?.phone);
  const businessName = field(body?.businessName);
  const serviceRequested = field(body?.serviceRequested ?? body?.service);
  const budget = field(body?.budget);

  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      name.length > 191 || email.length > 254 || message.length > 5000 ||
      phone.length > 20 || businessName.length > 191 || serviceRequested.length > 100 ||
      budget.length > 50) {
    return Response.json({ error: "Check the enquiry fields" }, { status: 400 });
  }

  try {
    const prisma = database();
    const duplicate = await prisma.enquiry.findFirst({
      where: { email, name, message, createdAt: { gte: new Date(Date.now() - 60000) } },
      select: { id: true },
    });
    if (duplicate) {
      return Response.json({ error: "Enquiry already received" }, { status: 409 });
    }

    const reference = "FXL" + randomUUID().replaceAll("-", "").toUpperCase();
    await prisma.enquiry.create({
      data: { name, email, message, phone, businessName, serviceRequested, budget, reference },
    });
    return Response.json({ success: true, reference }, { status: 201 });
  } catch {
    return Response.json({ error: "Failed to submit enquiry. Please try again." }, { status: 503 });
  }
}
